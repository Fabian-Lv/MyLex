import asyncio
import json
import logging
import os
import random
from typing import Dict, Any, List, Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.config import settings

from app.models.exam import ExamExercise, SpeakingExercise
from app.models.word_stats import ErrorLog
from app.models.vocabulary import Word, VocabularyList
from app.repositories.word_stats_repository import WordStatsRepository
from app.services.core.ai_service import AIService
from app.services.core.json_bank_service import append_items_to_json_bank, get_exam_part_max_limit
from app.prompts.exam_prompts import (
    get_reading_exercise_prompts,
    get_writing_evaluation_prompts,
    get_listening_exercise_prompts,
    get_listening_first_item_prompts,
    get_listening_remaining_items_prompts,
    get_speaking_analysis_prompts,
    get_speaking_partner_turn_prompts,
)
from app.schemas.exam_schema import (
    ReadingExerciseResponse, SubmitReadingRequest, SubmitReadingResponse, ReadingResultDetail,
    WritingFcePromptResponse, SubmitWritingFceRequest, WritingFceFeedbackResponse,
    ListeningExerciseResponse, SubmitListeningRequest, SubmitListeningResponse,
    SpeakingExerciseResponse, AnalyzeSpeakingRequest, SpeakingAnalysisResponse,
    PronunciationTip, PartnerTurnRequest, PartnerTurnResponse
)


logger = logging.getLogger(__name__)


class ReadingExamMixin:
    async def get_reading_exercise(
        self, db: Session, user_id: str, part: int, mode: str = "bank"
    ) -> ReadingExerciseResponse:
        section_key = f"reading_part{part}"
        stats_repo = WordStatsRepository(db)

        # If user has previously failed exercises in this same menu, re-serve the full exercise!
        failed_exercises = stats_repo.get_failed_exercises_for_menu(user_id, section_key, limit=5)
        if mode == "errors":
            if not failed_exercises:
                raise HTTPException(status_code=404, detail="No recorded errors found for this section yet.")
            selected_fail = random.choice(failed_exercises)
            content = selected_fail.get("full_content") or selected_fail.get("content") or selected_fail
            sanitized_content = self._sanitize_reading_content(part, content)
            return ReadingExerciseResponse(
                id=None,
                section=section_key,
                part=part,
                mode="bank",
                title=f"[Error Review] {content.get('title', f'Reading Part {part}')}",
                text=content.get("text"),
                text_sections=content.get("text_sections"),
                gaps=sanitized_content.get("gaps"),
                pairs=sanitized_content.get("pairs"),
                questions=sanitized_content.get("questions"),
                sentences=sanitized_content.get("sentences"),
                statements=sanitized_content.get("statements")
            )

        if failed_exercises and mode == "bank" and random.random() < 0.35:
            content = failed_exercises[0].get("full_content") or failed_exercises[0].get("content") or failed_exercises[0]
            sanitized_content = self._sanitize_reading_content(part, content)
            return ReadingExerciseResponse(
                id=None,
                section=section_key,
                part=part,
                mode="bank",
                title=f"[Error Review] {content.get('title', f'Reading Part {part}')}",
                text=content.get("text"),
                text_sections=content.get("text_sections"),
                gaps=sanitized_content.get("gaps"),
                pairs=sanitized_content.get("pairs"),
                questions=sanitized_content.get("questions"),
                sentences=sanitized_content.get("sentences"),
                statements=sanitized_content.get("statements")
            )

        if mode == "bank":
            self._ensure_section_seeded(db, section_key)
            # Query from DB bank using adaptive history (unseen first, avoid recently passed)
            all_exercises = db.query(ExamExercise).filter(
                ExamExercise.section == section_key
            ).all()
            exercise = None
            if all_exercises:
                history_map = stats_repo.get_exercise_history_map(user_id, section_key)
                chosen = stats_repo.select_adaptive_items(
                    items=all_exercises,
                    key_fn=lambda ex: str(ex.id),
                    history_map=history_map,
                    limit=1,
                )
                exercise = chosen[0] if chosen else random.choice(all_exercises)

            if exercise:
                content = exercise.content
                # Hide answers for student view
                sanitized_content = self._sanitize_reading_content(part, content)
                return ReadingExerciseResponse(
                    id=exercise.id,
                    section=section_key,
                    part=part,
                    mode="bank",
                    title=content.get("title", f"Reading Part {part}"),
                    text=content.get("text"),
                    text_sections=content.get("text_sections"),
                    gaps=sanitized_content.get("gaps"),
                    pairs=sanitized_content.get("pairs"),
                    questions=sanitized_content.get("questions"),
                    sentences=sanitized_content.get("sentences"),
                    statements=sanitized_content.get("statements")
                )

            if settings.ENVIRONMENT != "production":
                json_items = self._load_exam_json(section_key)
                if json_items:
                    content = random.choice(json_items)
                    sanitized_content = self._sanitize_reading_content(part, content)
                    return ReadingExerciseResponse(
                        id=None,
                        section=section_key,
                        part=part,
                        mode="bank",
                        title=content.get("title", f"Reading Part {part}"),
                        text=content.get("text"),
                        text_sections=content.get("text_sections"),
                        gaps=sanitized_content.get("gaps"),
                        pairs=sanitized_content.get("pairs"),
                        questions=sanitized_content.get("questions"),
                        sentences=sanitized_content.get("sentences"),
                        statements=sanitized_content.get("statements")
                    )

        # Mode AI or fallback when bank is empty
        return await self._generate_ai_reading_exercise(db, user_id, part)

    def _sanitize_reading_content(self, part: int, content: Dict[str, Any]) -> Dict[str, Any]:
        """Strip correct answers from client payload during exercise generation."""
        sanitized = dict(content)
        if "gaps" in sanitized and sanitized["gaps"]:
            sanitized["gaps"] = [
                {k: v for k, v in g.items() if k not in ["answer", "explanation"]}
                for g in sanitized["gaps"]
            ]
        if "pairs" in sanitized and sanitized["pairs"]:
            sanitized["pairs"] = [
                {k: v for k, v in p.items() if k not in ["answer", "explanation"]}
                for p in sanitized["pairs"]
            ]
        if "questions" in sanitized and sanitized["questions"]:
            sanitized["questions"] = [
                {k: v for k, v in q.items() if k not in ["answer", "explanation"]}
                for q in sanitized["questions"]
            ]
        if "statements" in sanitized and sanitized["statements"]:
            sanitized["statements"] = [
                {k: v for k, v in s.items() if k not in ["section_answer", "explanation"]}
                for s in sanitized["statements"]
            ]
        if "gap_answers" in sanitized:
            del sanitized["gap_answers"]
        if "explanations" in sanitized:
            del sanitized["explanations"]
        return sanitized

    def _build_reading_mistake_patterns(
        self, db: Session, user_id: str, part: int, limit: int = 5
    ) -> List[str]:
        """
        Extract concise descriptions of past Reading & Use of English mistakes so the AI
        can analyze where the user got confused and replicate the same trap style.
        """
        logs = (
            db.query(ErrorLog)
            .filter(
                ErrorLog.user_id == user_id,
                ErrorLog.source_exercise == f"reading_part{part}",
                ErrorLog.is_resolved == False,
                ErrorLog.exercise_data.isnot(None),
            )
            .order_by(ErrorLog.created_at.desc())
            .limit(limit)
            .all()
        )
        if len(logs) < limit:
            other_logs = (
                db.query(ErrorLog)
                .filter(
                    ErrorLog.user_id == user_id,
                    ErrorLog.source_exercise.like("reading_part%"),
                    ErrorLog.source_exercise != f"reading_part{part}",
                    ErrorLog.is_resolved == False,
                    ErrorLog.exercise_data.isnot(None),
                )
                .order_by(ErrorLog.created_at.desc())
                .limit(limit - len(logs))
                .all()
            )
            logs.extend(other_logs)

        patterns: List[str] = []
        for log in logs:
            ex_data = log.exercise_data if isinstance(log.exercise_data, dict) else {}
            full = ex_data.get("full_content") or {}
            log_part = ex_data.get("part") or part
            user_ans = log.user_input or "(blank)"
            correct_ans = log.correct_answer or "?"
            detail = ""

            if log_part in (1, 2, 3):
                gap_id = str(ex_data.get("failed_gap") or "")
                gap = next((g for g in (full.get("gaps") or []) if str(g.get("number")) == gap_id), None)
                if gap:
                    extra = f" options={gap.get('options')}" if gap.get("options") else (
                        f" root={gap.get('root')}" if gap.get("root") else ""
                    )
                    detail = f"Gap {gap_id}{extra}"
            elif log_part == 4:
                item_id = str(ex_data.get("failed_item") or "")
                pair = next((p for p in (full.get("pairs") or []) if str(p.get("index")) == item_id), None)
                if pair:
                    detail = f"Original: '{pair.get('original', '')}' | Keyword: '{pair.get('keyword', '')}'"
            elif log_part == 5:
                q_id = str(ex_data.get("failed_question") or "")
                q = next((x for x in (full.get("questions") or []) if str(x.get("number")) == q_id), None)
                if q:
                    detail = f"Question: '{q.get('question', '')}'"
            elif log_part == 7:
                s_id = str(ex_data.get("failed_item") or "")
                st = next((s for s in (full.get("statements") or []) if str(s.get("number")) == s_id), None)
                if st:
                    detail = f"Statement: '{st.get('statement', '')}'"

            summary = (
                f"Part {log_part} ({log.error_category}): user answered '{user_ans}' "
                f"instead of '{correct_ans}'"
            )
            if detail:
                summary += f" [{detail}]"
            patterns.append(summary)
        return patterns

    async def _generate_ai_reading_exercise(
        self, db: Session, user_id: str, part: int
    ) -> ReadingExerciseResponse:
        # Use grammar theory, Use of English/traps, spelling errors, and user vocabulary;
        # exclude listening and pronunciation errors.
        stats_repo = WordStatsRepository(db)
        error_words = stats_repo.get_error_words_for_skill(user_id, skill="reading", limit=8)
        trap_words = stats_repo.get_trap_targets_for_user(user_id, level="B2", limit=4)
        user_vocab = stats_repo.get_user_vocab_words(user_id, limit=8)

        vocab_pool: List[str] = []
        seen = set()
        for w in error_words + trap_words + user_vocab:
            key = w.strip().lower()
            if key and key not in seen:
                seen.add(key)
                vocab_pool.append(w)
        if not vocab_pool:
            vocab_pool = ["challenge", "opportunity", "environment"]
        vocab_pool = vocab_pool[:14]

        mistake_patterns = self._build_reading_mistake_patterns(db, user_id, part, limit=5)

        system_prompt, user_prompt = get_reading_exercise_prompts(
            part, vocab_pool, mistake_patterns=mistake_patterns
        )

        raw_json = await self.ai._call_llm(user_prompt, system_prompt, json_format=True)
        content = json.loads(raw_json)

        self._save_ai_exercise_to_json(f"reading_part{part}", content)

        # Optionally store newly generated exercise in the DB bank for reuse
        try:
            new_ex = ExamExercise(
                section=f"reading_part{part}",
                content=content,
                level="B2"
            )
            db.add(new_ex)
            db.commit()
            db.refresh(new_ex)
            exercise_id = new_ex.id
        except Exception:
            exercise_id = None

        sanitized = self._sanitize_reading_content(part, content)
        return ReadingExerciseResponse(
            id=exercise_id,
            section=f"reading_part{part}",
            part=part,
            mode="ai",
            title=content.get("title", f"Reading Part {part}"),
            text=content.get("text"),
            gaps=sanitized.get("gaps"),
            pairs=sanitized.get("pairs"),
            questions=sanitized.get("questions"),
            sentences=sanitized.get("sentences"),
            statements=sanitized.get("statements")
        )

    def submit_reading_exercise(
        self, db: Session, user_id: str, request: SubmitReadingRequest
    ) -> SubmitReadingResponse:
        part = request.part
        content = None

        # Fetch answer key from DB, content_cache, or JSON seed
        if request.exercise_id:
            ex = db.query(ExamExercise).filter(ExamExercise.id == request.exercise_id).first()
            if ex:
                content = ex.content
        if not content and request.content_cache:
            content = request.content_cache
        if not content:
            json_items = self._load_exam_json(f"reading_part{part}")
            if json_items:
                content = json_items[0]

        if not content:
            return SubmitReadingResponse(score=0, total=0, percentage=0.0, results=[])

        results: List[ReadingResultDetail] = []
        score = 0

        if part in [1, 2, 3]:
            gaps = content.get("gaps", [])
            for g in gaps:
                num_str = str(g["number"])
                user_val = request.answers.get(num_str, "").strip()
                correct_val = g.get("answer", "").strip()

                is_correct = (
                    user_val.lower() == correct_val.lower() or
                    user_val.upper() == correct_val.upper().split(":")[0].strip() or
                    correct_val.upper().startswith(f"{user_val.upper()}:")
                )

                if is_correct:
                    score += 1
                else:
                    # Save error to DB with complete exercise payload and without description
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise=f"reading_part{part}",
                        error_category=f"use_of_english_part{part}",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": part,
                            "title": content.get("title"),
                            "text": content.get("text"),
                            "text_sections": content.get("text_sections"),
                            "failed_gap": num_str,
                            "full_content": content
                        }
                    ))

                results.append(ReadingResultDetail(
                    item_id=num_str,
                    user_answer=user_val,
                    correct_answer=correct_val,
                    is_correct=is_correct,
                    explanation=g.get("explanation")
                ))

        elif part == 4:
            pairs = content.get("pairs", [])
            for p in pairs:
                p_id = str(p.get("index", 1))
                user_val = request.answers.get(p_id, "").strip()
                correct_val = p.get("answer", "").strip()

                is_correct = user_val.lower() == correct_val.lower()

                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="reading_part4",
                        error_category="key_word_transformation",
                        error_type="exercise",
                        word_name=f"{p.get('original', '')} [{p.get('keyword', '')}]".strip(),
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 4,
                            "title": content.get("title"),
                            "failed_item": p_id,
                            "full_content": content
                        }
                    ))

                results.append(ReadingResultDetail(
                    item_id=p_id,
                    user_answer=user_val,
                    correct_answer=correct_val,
                    is_correct=is_correct,
                    explanation=p.get("explanation")
                ))

        elif part == 5:
            questions = content.get("questions", [])
            for q in questions:
                q_id = str(q.get("number", 1))
                user_val = request.answers.get(q_id, "").strip().upper()
                correct_val = q.get("answer", "").strip().upper()

                is_correct = (
                    user_val == correct_val or
                    correct_val.startswith(f"{user_val}:") or
                    correct_val.startswith(user_val)
                )
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="reading_part5",
                        error_category="reading_comprehension",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 5,
                            "title": content.get("title"),
                            "text": content.get("text"),
                            "failed_question": q_id,
                            "full_content": content
                        }
                    ))
                results.append(ReadingResultDetail(
                    item_id=q_id,
                    user_answer=user_val,
                    correct_answer=correct_val,
                    is_correct=is_correct,
                    explanation=q.get("explanation")
                ))

        elif part == 6:
            gap_answers = content.get("gap_answers", {})
            explanations = content.get("explanations", {})
            for gap_num in range(1, 7):
                g_str = str(gap_num)
                user_val = request.answers.get(g_str, "").strip().upper()
                correct_val = gap_answers.get(g_str, "").strip().upper()

                is_correct = user_val == correct_val
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="reading_part6",
                        error_category="reading_cohesion_gapped",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 6,
                            "title": content.get("title"),
                            "text": content.get("text"),
                            "failed_gap": g_str,
                            "full_content": content
                        }
                    ))
                results.append(ReadingResultDetail(
                    item_id=f"Gap {g_str}",
                    user_answer=user_val,
                    correct_answer=correct_val,
                    is_correct=is_correct,
                    explanation=explanations.get(g_str)
                ))

        elif part == 7:
            statements = content.get("statements", [])
            for s in statements:
                s_id = str(s.get("number", 1))
                user_val = request.answers.get(s_id, "").strip().upper()
                correct_val = s.get("section_answer", "").strip().upper()

                is_correct = user_val == correct_val
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="reading_part7",
                        error_category="reading_multiple_matching",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 7,
                            "title": content.get("title"),
                            "text_sections": content.get("text_sections"),
                            "failed_item": s_id,
                            "full_content": content
                        }
                    ))
                results.append(ReadingResultDetail(
                    item_id=f"Statement {s_id}",
                    user_answer=user_val,
                    correct_answer=correct_val,
                    is_correct=is_correct,
                    explanation=s.get("explanation")
                ))

        total = len(results)
        if request.exercise_id:
            WordStatsRepository(db).record_exercise_attempt(
                user_id=user_id,
                exercise_type=f"reading_part{part}",
                exercise_key=str(request.exercise_id),
                is_correct=(total > 0 and (score / total) >= 0.7),
                commit=False,
            )

        db.commit()
        pct = round((score / total) * 100, 1) if total > 0 else 0.0

        return SubmitReadingResponse(
            score=score,
            total=total,
            percentage=pct,
            results=results
        )

