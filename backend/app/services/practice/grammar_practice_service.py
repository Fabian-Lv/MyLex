import json
import os
import re
import random
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.exam import PredefinedExercise
from app.models.vocabulary import VocabularyList, Word
from app.models.word_stats import ErrorLog
from app.repositories.word_stats_repository import WordStatsRepository
from app.schemas.grammar_practice_schema import ExerciseResponse, RecordGrammarResultRequest
from app.services.core.json_bank_service import (
    append_items_to_json_bank,
    save_predefined_exercises_to_db,
    USE_OF_ENGLISH_JSON_MAX,
)

class GrammarPracticeService:
    def __init__(self):
        from app.core.paths import APP_DIR
        base_dir = APP_DIR
        self.predefined_dir = os.path.join(base_dir, "data", "predefined_exercises")
        self.predefined_path = os.path.join(base_dir, "data", "predefined_exercises.json")
        self._load_predefined()

    def _load_predefined(self):
        self.predefined_data = {}
        if os.path.isdir(self.predefined_dir):
            for filename in sorted(os.listdir(self.predefined_dir)):
                if not filename.endswith(".json"):
                    continue
                topic_slug = filename[:-5]
                filepath = os.path.join(self.predefined_dir, filename)
                try:
                    with open(filepath, "r", encoding="utf-8") as f:
                        file_data = json.load(f)
                    if isinstance(file_data, dict):
                        for lang, exercises in file_data.items():
                            if isinstance(exercises, list):
                                self.predefined_data.setdefault(lang, {})[topic_slug] = exercises
                    elif isinstance(file_data, list):
                        self.predefined_data.setdefault("en", {})[topic_slug] = file_data
                except Exception:
                    continue
            return

        if os.path.exists(self.predefined_path):
            with open(self.predefined_path, "r", encoding="utf-8") as f:
                self.predefined_data = json.load(f)

    def _get_predefined_exercises(
        self,
        topic_id: str,
        language: str = "en",
        limit: int = 5,
        failed_ids: set | None = None,
        history_map: dict | None = None,
        stats_repo: WordStatsRepository | None = None,
        db: Session | None = None,
    ) -> list:
        if settings.ENVIRONMENT == "production" and db is not None:
            rows = (
                db.query(PredefinedExercise)
                .filter(
                    PredefinedExercise.topic_slug == topic_id,
                    PredefinedExercise.language == (language or "en"),
                )
                .all()
            )
            topic_exercises = [row.content for row in rows if isinstance(row.content, dict)]
        else:
            lang_data = self.predefined_data.get(language, {})
            topic_exercises = lang_data.get(topic_id, [])

        if len(topic_exercises) <= limit:
            return topic_exercises[:]

        if stats_repo is not None:
            return stats_repo.select_adaptive_items(
                items=topic_exercises,
                key_fn=lambda ex: str(ex.get("id")),
                history_map=history_map or {},
                limit=limit,
                extra_failed_keys=failed_ids,
            )

        return random.sample(topic_exercises, limit)

    async def generate_exercises(self, db: Session, user_id: str, list_ids: list[int], topic_ids: list[str], language: str = "en", mode: str = "no_ai") -> list[ExerciseResponse]:
        if mode == "ai":
            return await self._generate_ai_exercises(db, user_id, list_ids, topic_ids, language)

        stats_repo = WordStatsRepository(db)
        words = []
        if list_ids:
            prioritized_words, _ = stats_repo.get_prioritized_words(
                user_id=user_id,
                list_ids=list_ids,
                total_count=15,
            )
            p_ids = [w["word_id"] for w in prioritized_words]
            if p_ids:
                word_map = {
                    w.id: w for w in db.query(Word).filter(Word.id.in_(p_ids), Word.user_id == user_id).all()
                }
                words = [word_map[wid] for wid in p_ids if wid in word_map]

        # Retrieve exercise history and previously failed exercises in grammar_practice
        history_map = stats_repo.get_exercise_history_map(user_id, "grammar_practice")
        error_logs = db.query(ErrorLog).filter(
            ErrorLog.user_id == user_id,
            ErrorLog.source_exercise == "grammar_practice"
        ).all()
        failed_ids = set()
        for log in error_logs:
            if isinstance(log.exercise_data, dict) and log.exercise_data.get("exercise_id"):
                failed_ids.add(str(log.exercise_data.get("exercise_id")))

        exercises = []

        for topic_id in topic_ids:
            predefined = self._get_predefined_exercises(
                topic_id,
                language,
                limit=6,
                failed_ids=failed_ids,
                history_map=history_map,
                stats_repo=stats_repo,
                db=db,
            )
            topic_exercises = [ExerciseResponse(**ex) for ex in predefined]

            if not topic_exercises:
                if topic_id == "verb_tenses":
                    topic_exercises.extend(self._generate_verb_tenses(words))
                elif topic_id == "prepositions":
                    topic_exercises.extend(self._generate_prepositions(words))
                elif topic_id == "articles":
                    topic_exercises.extend(self._generate_articles(words))
                elif topic_id == "pronouns":
                    topic_exercises.extend(self._generate_pronouns(words))

            exercises.extend(topic_exercises)

        if len(exercises) > 15:
            random.shuffle(exercises)
            exercises = exercises[:15]

        return exercises

    def record_exercise_result(self, db: Session, user_id: str, payload: RecordGrammarResultRequest) -> dict:
        """
        Record Grammar Practice attempt history and log failed items into ErrorLog.
        """
        stats_repo = WordStatsRepository(db)
        stats_repo.record_exercise_attempt(
            user_id=user_id,
            exercise_type="grammar_practice",
            exercise_key=str(payload.exercise_id),
            is_correct=payload.is_correct,
            commit=True,
        )
        if not payload.is_correct:
            prompt_summary = payload.context_sentence
            if not prompt_summary and payload.sentence_parts:
                prompt_summary = " ___ ".join(payload.sentence_parts)
            err = ErrorLog(
                user_id=user_id,
                source_exercise="grammar_practice",
                error_category=payload.topic or "grammar",
                error_type="exercise",
                word_name=prompt_summary or payload.word_name or payload.expected_answer,
                user_input=payload.user_input,
                correct_answer=payload.expected_answer,
                explanation=None,
                exercise_data={
                    "exercise_id": payload.exercise_id,
                    "topic": payload.topic,
                    "dynamic": payload.dynamic,
                    "instruction": payload.instruction,
                    "context_sentence": payload.context_sentence,
                    "sentence_parts": payload.sentence_parts,
                    "options": payload.options,
                    "expected_answer": payload.expected_answer,
                },
            )
            db.add(err)
            db.commit()
            return {"status": True, "logged_error": True}
        return {"status": True, "logged_error": False}

    async def _generate_ai_exercises(self, db: Session, user_id: str, list_ids: list[int], topic_ids: list[str], language: str) -> list[ExerciseResponse]:
        from app.services.core.ai_service import AIService
        
        words = []
        if list_ids:
            vocab_lists = db.query(VocabularyList).filter(
                VocabularyList.id.in_(list_ids),
                VocabularyList.user_id == user_id
            ).all()
            for vl in vocab_lists:
                words.extend(vl.words)
        
        if len(words) > 15:
            words = random.sample(words, 15)
            
        word_info = [{"name": w.name, "meaning": w.meaning, "types": w.word_types} for w in words]
        
        from app.prompts.practice_prompts import get_grammar_practice_prompts
        system_prompt, user_prompt = get_grammar_practice_prompts(topic_ids, word_info)
        
        ai_service = AIService()
        try:
            response_text = await ai_service._call_llm(user_prompt, system_prompt, json_format=True)
            data = json.loads(response_text)
            
            if not isinstance(data, list) and "exercises" in data:
                data = data["exercises"]
                
            exercises = []
            import uuid
            for item in data:
                if "id" not in item:
                    item["id"] = f"ai_{uuid.uuid4().hex[:8]}"
                # Add word_id if word_name matches
                for w in words:
                    if item.get("word_name") and item["word_name"].lower() == w.name.lower():
                        item["word_id"] = w.id
                        break
                exercises.append(ExerciseResponse(**item))

            if exercises:
                if settings.ENVIRONMENT == "production":
                    save_predefined_exercises_to_db(
                        db=db,
                        items=[ex.model_dump() for ex in exercises],
                        language=language or "en",
                        default_topic=topic_ids[0] if topic_ids else "general",
                        max_items=USE_OF_ENGLISH_JSON_MAX,
                    )
                else:
                    by_topic: dict[str, list[dict]] = {}
                    for ex in exercises:
                        t_slug = re.sub(r"[^a-zA-Z0-9_-]", "_", ex.topic or (topic_ids[0] if topic_ids else "general"))
                        by_topic.setdefault(t_slug, []).append(ex.model_dump())
                    any_added = 0
                    for t_slug, items_to_save in by_topic.items():
                        filepath = os.path.join(self.predefined_dir, f"{t_slug}.json")
                        any_added += append_items_to_json_bank(
                            filepath,
                            items_to_save,
                            max_items=USE_OF_ENGLISH_JSON_MAX,
                            lang_key=language or "en",
                        )
                    if any_added > 0:
                        self._load_predefined()

            return exercises
        except Exception as e:
            print(f"AI Grammar Error: {e}")
            return []

    def _generate_verb_tenses(self, words: list[Word]) -> list[ExerciseResponse]:
        exercises = []
        for word in words:
            word_types = word.word_types or []
            if "verb" not in [wt.lower() for wt in word_types]:
                continue
                
            # If no past/participle, we skip for now, or we could add a "not available" exercise
            # The user said: "si no hay el tiempo verbal, hazle saber al usuario y dÃ©jale pasar al siguiente"
            # But creating an exercise just to skip it is complex on the frontend. We will only generate if we have it.
            # Wait, user explicitly requested: "si no hay el tiempo verbal, hazle saber al usuario y dejale pasar al siguiente"
            # We can create a "skip" exercise.
            if not word.past:
                exercises.append(ExerciseResponse(
                    id=f"vt_{word.id}",
                    topic="verb_tenses",
                    dynamic="transformation",
                    instruction=f"El verbo '{word.name}' no tiene registrado su tiempo pasado en tu lista. Presiona continuar.",
                    word_name=word.name,
                    expected_answer="SKIP",
                    validation_type="skip"
                ))
                continue

            example = word.examples[0] if word.examples else f"Write the past tense of {word.name}."
            exercises.append(ExerciseResponse(
                id=f"vt_{word.id}",
                topic="verb_tenses",
                dynamic="transformation",
                instruction="Reescribe la oraciÃ³n en pasado simple (o escribe directamente el verbo en pasado):",
                word_name=word.name,
                context_sentence=example,
                expected_answer=word.past,
                validation_type="keyword_inclusion"
            ))
        return exercises

    def _generate_prepositions(self, words: list[Word]) -> list[ExerciseResponse]:
        exercises = []
        target_prepositions = ["in", "on", "at", "for", "by", "with", "about"]
        
        for word in words:
            examples = word.examples or []
            for example in examples:
                # Find exactly one preposition to blank out
                words_in_sentence = re.findall(r'\b\w+\b', example.lower())
                found_preps = [p for p in target_prepositions if p in words_in_sentence]
                
                if found_preps:
                    prep = random.choice(found_preps)
                    # Create regex to replace the exact word (case-insensitive, preserving case in original is harder, but we can do a simple replacement)
                    pattern = re.compile(rf'\b({prep})\b', re.IGNORECASE)
                    
                    # Split the sentence at the preposition
                    match = pattern.search(example)
                    if match:
                        start, end = match.span()
                        part1 = example[:start]
                        part2 = example[end:]
                        
                        exercises.append(ExerciseResponse(
                            id=f"prep_{word.id}_{len(exercises)}",
                            topic="prepositions",
                            dynamic="fill_in_blank",
                            instruction="Escribe la preposiciÃ³n correcta:",
                            sentence_parts=[part1, part2],
                            expected_answer=prep,
                            validation_type="exact_match"
                        ))
                        break # One exercise per word max
        return exercises

    def _generate_articles(self, words: list[Word]) -> list[ExerciseResponse]:
        exercises = []
        target_articles = ["a", "an", "the"]
        
        for word in words:
            examples = word.examples or []
            for example in examples:
                words_in_sentence = re.findall(r'\b\w+\b', example.lower())
                found_arts = [a for a in target_articles if a in words_in_sentence]
                
                if found_arts:
                    art = random.choice(found_arts)
                    pattern = re.compile(rf'\b({art})\b', re.IGNORECASE)
                    match = pattern.search(example)
                    if match:
                        start, end = match.span()
                        part1 = example[:start]
                        part2 = example[end:]
                        
                        exercises.append(ExerciseResponse(
                            id=f"art_{word.id}_{len(exercises)}",
                            topic="articles",
                            dynamic="multiple_choice",
                            instruction="Selecciona el artÃ­culo correcto:",
                            sentence_parts=[part1, part2],
                            options=["a", "an", "the"],
                            expected_answer=art,
                            validation_type="exact_match"
                        ))
                        break
        return exercises

    def _generate_pronouns(self, words: list[Word]) -> list[ExerciseResponse]:
        exercises = []
        target_pronouns = ["he", "him", "his", "she", "her", "hers", "they", "them", "their", "it", "its", "we", "us", "our"]
        
        for word in words:
            examples = word.examples or []
            for example in examples:
                words_in_sentence = re.findall(r'\b\w+\b', example.lower())
                found_pros = [p for p in target_pronouns if p in words_in_sentence]
                
                if found_pros:
                    pro = random.choice(found_pros)
                    pattern = re.compile(rf'\b({pro})\b', re.IGNORECASE)
                    match = pattern.search(example)
                    if match:
                        start, end = match.span()
                        part1 = example[:start]
                        part2 = example[end:]
                        
                        exercises.append(ExerciseResponse(
                            id=f"pro_{word.id}_{len(exercises)}",
                            topic="pronouns",
                            dynamic="fill_in_blank",
                            instruction="Escribe el pronombre correcto:",
                            sentence_parts=[part1, part2],
                            expected_answer=pro,
                            validation_type="exact_match"
                        ))
                        break
        return exercises

grammar_practice_service = GrammarPracticeService()
