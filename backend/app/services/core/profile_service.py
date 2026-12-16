from datetime import datetime, timezone
import os
import stripe
from app.core.exceptions import ResourceNotFoundError, PermissionDeniedError, ValidationError
from sqlalchemy.orm import Session
from app.repositories.profile_repository import ProfileRepository
from app.schemas.profile import (
    ProfileUpdate, ProfilePublic, FriendRequestOut, FriendOut, UserSearchResult
)
from app.models.vocabulary import VocabularyList, Word
from app.models.word_stats import WordStats, UserTrapStats, ErrorLog
from app.models.writing import WritingDocument
from app.models.exam import UserTopicProgress
from app.models.usage import UserUsage


class ProfileService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ProfileRepository(db)

    def get_my_profile(self, user_id: str) -> ProfilePublic:
        user = self.repo.get_user_by_id(user_id)
        if not user:
            raise ResourceNotFoundError("User not found")

        profile = self.repo.get_or_create_profile(user_id)
        return ProfilePublic(
            user_id=user.id,
            username=user.name,
            bio=profile.bio or "",
            avatar_url=profile.avatar_url or "",
            country=profile.country or "",
            native_language=profile.native_language or "",
            ai_language=profile.ai_language or "en",
            learning_languages=profile.learning_languages or [],
            level=profile.level or "Beginner",
            created_at=user.created_at,
            total_words=self.repo.get_user_word_count(user_id),
            total_lists=self.repo.get_user_list_count(user_id, user_id),
            friend_count=self.repo.get_friend_count(user_id),
            is_friend=False,
            request_status=None
        )

    def get_public_profile(self, target_user_id: str, current_user_id: str) -> ProfilePublic:
        user = self.repo.get_user_by_id(target_user_id)
        if not user:
            raise ResourceNotFoundError("User not found")

        profile = self.repo.get_or_create_profile(target_user_id)
        is_friend = self.repo.are_friends(current_user_id, target_user_id)
        request_status = self.repo.get_request_status(current_user_id, target_user_id)

        return ProfilePublic(
            user_id=user.id,
            username=user.name,
            bio=profile.bio or "",
            avatar_url=profile.avatar_url or "",
            country=profile.country or "",
            native_language=profile.native_language or "",
            ai_language=profile.ai_language or "en",
            learning_languages=profile.learning_languages or [],
            level=profile.level or "Beginner",
            created_at=user.created_at,
            total_words=self.repo.get_user_word_count(target_user_id),
            total_lists=self.repo.get_user_list_count(target_user_id, current_user_id),
            friend_count=self.repo.get_friend_count(target_user_id),
            is_friend=is_friend,
            request_status=request_status
        )

    def update_profile(self, user_id: str, data: ProfileUpdate) -> ProfilePublic:
        update_data = data.model_dump(exclude_none=True)
        username = update_data.pop("username", None)
        
        if username is not None:
            user = self.repo.get_user_by_id(user_id)
            if user:
                user.name = username
                self.db.commit()

        self.repo.update_profile(user_id, update_data)
        return self.get_my_profile(user_id)

    # --- Friend Requests ---

    def send_friend_request(self, sender_id: str, receiver_id: str):
        if sender_id == receiver_id:
            raise ValidationError("Cannot send request to yourself")

        receiver = self.repo.get_user_by_id(receiver_id)
        if not receiver:
            raise ResourceNotFoundError("User not found")

        existing = self.repo.get_existing_request(sender_id, receiver_id)
        if existing:
            if existing.status == "accepted":
                raise ValidationError("Already friends")
            elif existing.status == "pending":
                raise ValidationError("Request already pending")
            if existing.status == "rejected":
                existing.status = "pending"
                existing.sender_id = sender_id
                existing.receiver_id = receiver_id
                self.db.commit()
                return {"status": True, "detail": "Friend request sent"}

        self.repo.create_friend_request(sender_id, receiver_id)
        return {"status": True, "detail": "Friend request sent"}

    def respond_to_request(self, request_id: int, user_id: str, action: str):
        request = self.repo.get_friend_request_by_id(request_id)
        if not request:
            raise ResourceNotFoundError("Request not found")

        if request.receiver_id != user_id:
            raise PermissionDeniedError("Not your request")

        if request.status != "pending":
            raise ValidationError("Request already processed")

        if action not in ["accept", "reject"]:
            raise ValidationError("Invalid action")

        new_status = "accepted" if action == "accept" else "rejected"
        self.repo.update_request_status(request_id, new_status)
        return {"status": True, "detail": f"Request {new_status}"}

    def get_pending_requests(self, user_id: str) -> list[FriendRequestOut]:
        requests = self.repo.get_pending_requests_for_user(user_id)
        result = []
        for req in requests:
            sender_profile = self.repo.get_or_create_profile(req.sender_id)
            result.append(FriendRequestOut(
                id=req.id,
                sender_id=req.sender_id,
                sender_name=req.sender.name,
                sender_avatar=sender_profile.avatar_url or "",
                receiver_id=req.receiver_id,
                receiver_name=req.receiver.name,
                receiver_avatar="",
                status=req.status,
                created_at=req.created_at
            ))
        return result

    def get_friends_list(self, user_id: str) -> list[FriendOut]:
        friend_ids = self.repo.get_friends(user_id)
        friends = []
        for fid in friend_ids:
            user = self.repo.get_user_by_id(fid)
            profile = self.repo.get_or_create_profile(fid)
            if user:
                friends.append(FriendOut(
                    user_id=user.id,
                    username=user.name,
                    avatar_url=profile.avatar_url or "",
                    level=profile.level or "Beginner",
                    learning_languages=profile.learning_languages or []
                ))
        return friends

    def remove_friend(self, user_id: str, friend_id: str):
        deleted = self.repo.delete_friend(user_id, friend_id)
        if not deleted:
            raise ResourceNotFoundError("Friendship not found")
        return {"status": True, "detail": "Friend removed"}

    def export_user_data(self, user_id: str) -> dict:
        """
        Export user's personal account, profile, vocabulary, stats, errors, and writings (GDPR Portability).
        """
        user = self.repo.get_user_by_id(user_id)
        if not user:
            raise ResourceNotFoundError("User not found")

        profile = self.repo.get_or_create_profile(user_id)
        usage = self.db.query(UserUsage).filter(UserUsage.user_id == user_id).first()
        lists = self.db.query(VocabularyList).filter(VocabularyList.user_id == user_id).all()
        words = self.db.query(Word).filter(Word.user_id == user_id).all()
        word_stats = self.db.query(WordStats).filter(WordStats.user_id == user_id).all()
        trap_stats = self.db.query(UserTrapStats).filter(UserTrapStats.user_id == user_id).all()
        error_logs = self.db.query(ErrorLog).filter(ErrorLog.user_id == user_id).all()
        writings = self.db.query(WritingDocument).filter(WritingDocument.user_id == user_id).all()
        roadmap_prog = self.db.query(UserTopicProgress).filter(UserTopicProgress.user_id == user_id).all()

        return {
            "export_date": datetime.now(timezone.utc).isoformat(),
            "account": {
                "id": user.id,
                "email": user.email,
                "name": user.name,
                "age": user.age,
                "subscription_tier": user.subscription_tier,
                "is_verified": user.is_verified,
                "created_at": user.created_at.isoformat() if user.created_at else None,
            },
            "profile": {
                "bio": profile.bio,
                "avatar_url": profile.avatar_url,
                "country": profile.country,
                "native_language": profile.native_language,
                "ai_language": profile.ai_language,
                "learning_languages": profile.learning_languages or [],
                "level": profile.level,
                "current_streak": profile.current_streak,
                "longest_streak": profile.longest_streak,
            },
            "usage": {
                "daily_dictionary_queries": usage.daily_dictionary_queries if usage else 0,
                "weekly_contextual_queries": usage.weekly_contextual_queries if usage else 0,
                "daily_grammar_ai_exercises": usage.daily_grammar_ai_exercises if usage else 0,
                "daily_chat_messages": usage.daily_chat_messages if usage else 0,
            },
            "vocabulary_lists": [
                {
                    "id": vl.id,
                    "name": vl.name,
                    "language": vl.language,
                    "privacy": vl.privacy,
                }
                for vl in lists
            ],
            "words": [
                {
                    "id": w.id,
                    "name": w.name,
                    "meaning": w.meaning,
                    "examples": w.examples or [],
                    "word_types": w.word_types or [],
                    "synonyms": w.synonyms or [],
                    "antonyms": w.antonyms or [],
                }
                for w in words
            ],
            "word_statistics": [
                {
                    "word_id": ws.word_id,
                    "times_tested": ws.times_tested,
                    "times_failed": ws.times_failed,
                    "error_rate": ws.error_rate,
                    "consecutive_correct": ws.consecutive_correct,
                }
                for ws in word_stats
            ],
            "trap_statistics": [
                {
                    "trap_id": ts.trap_id,
                    "times_tested": ts.times_tested,
                    "times_failed": ts.times_failed,
                    "error_rate": ts.error_rate,
                    "consecutive_correct": ts.consecutive_correct,
                }
                for ts in trap_stats
            ],
            "error_logs": [
                {
                    "id": e.id,
                    "source_exercise": e.source_exercise,
                    "error_category": e.error_category,
                    "word_name": e.word_name,
                    "user_input": e.user_input,
                    "correct_answer": e.correct_answer,
                    "created_at": e.created_at.isoformat() if e.created_at else None,
                }
                for e in error_logs
            ],
            "writing_documents": [
                {
                    "id": d.id,
                    "title": d.title,
                    "content": d.content,
                    "target_language": d.target_language,
                    "created_at": d.created_at.isoformat() if d.created_at else None,
                }
                for d in writings
            ],
            "roadmap_progress": [
                {
                    "topic_slug": rp.topic_slug,
                    "status": rp.status,
                    "mastery_score": rp.mastery_score,
                    "exercises_done": rp.exercises_done,
                    "practice_done": rp.practice_done,
                }
                for rp in roadmap_prog
            ],
        }

    def delete_user_account(self, user_id: str) -> dict:
        """
        Permanently delete user account and cascade remove all related data.
        Also cancels any active Stripe subscription if configured.
        """
        user = self.repo.get_user_by_id(user_id)
        if not user:
            raise ResourceNotFoundError("User not found")

        if user.stripe_subscription_id and settings.STRIPE_SECRET_KEY:
            try:
                stripe.api_key = settings.STRIPE_SECRET_KEY
                stripe.Subscription.cancel(user.stripe_subscription_id)
            except Exception:
                pass

        self.db.delete(user)
        self.db.commit()
        return {"status": True, "detail": "Account permanently deleted"}

    # --- Search ---

    def search_users(self, query: str, current_user_id: str) -> list[UserSearchResult]:
        users = self.repo.search_users(query, current_user_id)
        results = []
        for u in users:
            profile = self.repo.get_or_create_profile(u.id)
            is_friend = self.repo.are_friends(current_user_id, u.id)
            request_status = self.repo.get_request_status(current_user_id, u.id)
            results.append(UserSearchResult(
                user_id=u.id,
                username=u.name,
                avatar_url=profile.avatar_url or "",
                level=profile.level or "Beginner",
                learning_languages=profile.learning_languages or [],
                is_friend=is_friend,
                request_status=request_status
            ))
        return results

    def update_user_streak(self, user_id: str):
        return self.repo.update_streak(user_id)