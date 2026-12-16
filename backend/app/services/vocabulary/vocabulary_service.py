from sqlalchemy.orm import Session
from app.repositories.list_repository import ListRepository
from app.repositories.profile_repository import ProfileRepository
from app.repositories.word_repository import WordRepository
from app.schemas.vocabulary import (
    VocabularyListCreate,
    VocabularyListUpdate,
    WordCreate,
    WordUpdate,
)


class ListService:
    """Business logic for user vocabulary lists and privacy checks."""

    def __init__(self, list_repo, profile_repo):
        self.repo = list_repo
        self.profile_repo = profile_repo

    @classmethod
    def from_db(cls, db: Session) -> "ListService":
        return cls(ListRepository(db), ProfileRepository(db))

    def create_list(self, user_id: str, list_in: VocabularyListCreate):
        return self.repo.create_list(user_id, list_in)

    def get_lists(self, user_id: str):
        return self.repo.get_lists_by_user(user_id)

    def get_user_lists_with_privacy(self, target_user_id: str, current_user_id: str):
        is_self = target_user_id == current_user_id
        is_friend = (
            False
            if is_self
            else self.profile_repo.are_friends(target_user_id, current_user_id)
        )
        return self.repo.get_user_lists_with_privacy(target_user_id, is_friend, is_self)

    def get_list(self, list_id: int, user_id: str):
        return self.repo.get_list_with_privacy_check(list_id, user_id)

    def update_list(self, list_id: int, user_id: str, list_in: VocabularyListUpdate):
        return self.repo.update_list(list_id, user_id, list_in)

    def delete_list(self, list_id: int, user_id: str):
        return self.repo.delete_list(list_id, user_id)

    def copy_list(self, list_id: int, user_id: str):
        return self.repo.copy_list(list_id, user_id)


class WordService:
    """Business logic for user vocabulary words."""

    def __init__(self, word_repo, list_repo):
        self.repo = word_repo
        self.list_repo = list_repo

    @classmethod
    def from_db(cls, db: Session) -> "WordService":
        return cls(WordRepository(db), ListRepository(db))

    def create_word(self, user_id: str, word_in: WordCreate):
        lists = None
        if word_in.list_ids:
            lists = self.list_repo.get_lists_by_ids(word_in.list_ids, user_id)
        return self.repo.create_word(user_id, word_in, lists)

    def get_words(self, user_id: str, search: str = None):
        return self.repo.get_words_by_user(user_id, search)

    def get_word(self, word_id: int, user_id: str):
        return self.repo.get_word(word_id, user_id)

    def update_word(self, word_id: int, user_id: str, word_in: WordUpdate):
        lists = None
        if word_in.list_ids is not None:
            lists = self.list_repo.get_lists_by_ids(word_in.list_ids, user_id)
        return self.repo.update_word(word_id, user_id, word_in, lists)

    def delete_word(self, word_id: int, user_id: str):
        return self.repo.delete_word(word_id, user_id)
