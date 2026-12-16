"""
Unified idempotent production seed script for PostgreSQL.
Populates:
  - exam_exercises (from exam_exercises/*.json)
  - speaking_exercises (from speaking_part*.json)
  - grammar_topic_questions (from seed_roadmap_questions.SAMPLE_QUESTIONS)
  - predefined_exercises (from predefined_exercises/*.json)
  - grammar_traps (from initial_grammar_traps/*.json via WordStatsService)
"""
import json
import os
import sys
from typing import Any, Dict, List

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from sqlalchemy.orm import Session

from app.core.database import Base, SessionLocal, engine
from app.core.paths import DATA_DIR
from app.models.exam import ExamExercise, GrammarTopicQuestion, PredefinedExercise, SpeakingExercise
from app.services.core.json_bank_service import _default_fingerprint
from app.services.vocabulary.word_stats_service import WordStatsService
from app.data.seed_roadmap_questions import SAMPLE_QUESTIONS


def _load_json_list(filepath: str) -> List[Dict[str, Any]]:
    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, list):
        return [item for item in data if isinstance(item, dict)]
    if isinstance(data, dict):
        return [data]
    return []


def seed_exam_exercises(db: Session) -> int:
    exam_dir = os.path.join(DATA_DIR, "exam_exercises")
    existing_by_section: Dict[str, set] = {}
    for row in db.query(ExamExercise.section, ExamExercise.content).all():
        existing_by_section.setdefault(row.section, set()).add(_default_fingerprint(row.content))

    inserted = 0
    if os.path.isdir(exam_dir):
        for filename in sorted(os.listdir(exam_dir)):
            if not filename.endswith(".json"):
                continue
            section = filename[:-5]
            filepath = os.path.join(exam_dir, filename)
            try:
                items = _load_json_list(filepath)
            except Exception as exc:
                print(f"Skipping {filepath}: {exc}")
                continue
            seen = existing_by_section.setdefault(section, set())
            for item in items:
                fp = _default_fingerprint(item)
                if fp in seen:
                    continue
                seen.add(fp)
                db.add(ExamExercise(section=section, content=item, level=item.get("level", "B2")))
                inserted += 1

    db.commit()
    return inserted


def seed_speaking_exercises(db: Session) -> int:
    exam_dir = os.path.join(DATA_DIR, "exam_exercises")
    existing = {
        (row.part, row.prompt)
        for row in db.query(SpeakingExercise.part, SpeakingExercise.prompt).all()
    }
    inserted = 0
    for part in (1, 2, 3, 4):
        filepath = os.path.join(exam_dir, f"speaking_part{part}.json")
        if not os.path.exists(filepath):
            continue
        try:
            items = _load_json_list(filepath)
        except Exception:
            continue
        for item in items:
            prompt = str(item.get("prompt") or "").strip()
            if not prompt or (part, prompt) in existing:
                continue
            existing.add((part, prompt))
            db.add(
                SpeakingExercise(
                    part=part,
                    prompt=prompt,
                    image1_url=item.get("image1_url"),
                    image2_url=item.get("image2_url"),
                    options=item.get("options"),
                    discussion_q=item.get("discussion_q"),
                )
            )
            inserted += 1
    db.commit()
    return inserted


def seed_roadmap_questions(db: Session) -> int:
    existing = {
        (row.topic_slug, row.stem)
        for row in db.query(GrammarTopicQuestion.topic_slug, GrammarTopicQuestion.stem).all()
    }
    inserted = 0
    for q_data in SAMPLE_QUESTIONS:
        key = (q_data["topic_slug"], q_data["stem"])
        if key in existing:
            continue
        existing.add(key)
        db.add(GrammarTopicQuestion(**q_data))
        inserted += 1
    db.commit()
    return inserted


def seed_predefined_exercises(db: Session) -> int:
    predefined_dir = os.path.join(DATA_DIR, "predefined_exercises")
    if not os.path.isdir(predefined_dir):
        return 0

    existing_fps: Dict[tuple[str, str], set] = {}
    for row in db.query(
        PredefinedExercise.topic_slug, PredefinedExercise.language, PredefinedExercise.content
    ).all():
        existing_fps.setdefault((row.topic_slug, row.language), set()).add(
            _default_fingerprint(row.content)
        )

    inserted = 0
    for filename in sorted(os.listdir(predefined_dir)):
        if not filename.endswith(".json"):
            continue
        topic_slug = filename[:-5]
        filepath = os.path.join(predefined_dir, filename)
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                file_data = json.load(f)
        except Exception as exc:
            print(f"Skipping {filepath}: {exc}")
            continue

        lang_map: Dict[str, List[Dict[str, Any]]] = {}
        if isinstance(file_data, dict):
            for lang, items in file_data.items():
                if isinstance(items, list):
                    lang_map[lang] = [it for it in items if isinstance(it, dict)]
        elif isinstance(file_data, list):
            lang_map["en"] = [it for it in file_data if isinstance(it, dict)]

        for lang, items in lang_map.items():
            seen = existing_fps.setdefault((topic_slug, lang), set())
            for item in items:
                fp = _default_fingerprint(item)
                if fp in seen:
                    continue
                seen.add(fp)
                db.add(
                    PredefinedExercise(
                        topic_slug=topic_slug,
                        exercise_type=str(item.get("dynamic") or "fill_in_blank"),
                        language=lang,
                        content=item,
                        level=str(item.get("level") or "B2"),
                    )
                )
                inserted += 1

    db.commit()
    return inserted


def seed_grammar_traps(db: Session) -> int:
    return WordStatsService(db).seed_missing_traps()


def seed_all(db: Session) -> Dict[str, int]:
    return {
        "exam_exercises": seed_exam_exercises(db),
        "speaking_exercises": seed_speaking_exercises(db),
        "grammar_topic_questions": seed_roadmap_questions(db),
        "predefined_exercises": seed_predefined_exercises(db),
        "grammar_traps": seed_grammar_traps(db),
    }


def main() -> None:
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    try:
        counts = seed_all(db)
        print("Production seed completed:", counts)
    except Exception as exc:
        db.rollback()
        print(f"Production seed failed: {exc}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
