import json
import os
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.core.paths import DATA_DIR
from app.repositories.exam_repository import ExamRepository
from app.repositories.roadmap_repository import RoadmapRepository


class AdminContentService:

    # 1. Grammar Roadmap Ingestion
    def get_roadmap_stats(self, db: Session) -> Dict[str, Any]:
        rows = RoadmapRepository(db).get_question_counts_by_topic_and_type()

        breakdown: Dict[str, Dict[str, int]] = {}
        total = 0
        for topic_slug, q_type, count in rows:
            breakdown.setdefault(topic_slug, {})[q_type] = count
            total += count

        return {
            "total_questions": total,
            "by_topic_and_type": breakdown,
        }

    def add_roadmap_questions(
        self, db: Session, questions: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        inserted = RoadmapRepository(db).bulk_insert_questions(questions)
        return {"status": "success", "inserted_count": inserted}

    def add_grammar_theory(
        self,
        topic_slug: str,
        title: str,
        order_index: Optional[int] = None,
        level_range: str = "B2",
        summary: str = "",
        concepts: Optional[List[Dict[str, Any]]] = None,
        common_mistakes: Optional[List[Dict[str, Any]]] = None,
        only_if_missing: bool = True,
    ) -> Dict[str, Any]:
        """
        Creates a `grammar_theory/<topic_slug>.json` file if it does not exist,
        or merges missing concepts and common_mistakes into an existing file.
        """
        theory_dir = os.path.join(DATA_DIR, "grammar_theory")
        os.makedirs(theory_dir, exist_ok=True)
        filepath = os.path.join(theory_dir, f"{topic_slug}.json")

        concepts = concepts or []
        common_mistakes = common_mistakes or []

        if os.path.exists(filepath):
            with open(filepath, "r", encoding="utf-8") as f:
                existing = json.load(f)

            if only_if_missing:
                existing_concepts = existing.get("concepts", [])
                existing_concept_names = {
                    (c.get("concept") or "").strip().lower()
                    for c in existing_concepts
                    if isinstance(c, dict)
                }
                added_concepts = [
                    c for c in concepts
                    if (c.get("concept") or "").strip().lower() not in existing_concept_names
                ]

                existing_mistakes = existing.get("common_mistakes", [])
                existing_mistake_keys = {
                    (m.get("mistake") or "").strip().lower()
                    for m in existing_mistakes
                    if isinstance(m, dict)
                }
                added_mistakes = [
                    m for m in common_mistakes
                    if (m.get("mistake") or "").strip().lower() not in existing_mistake_keys
                ]

                if not added_concepts and not added_mistakes:
                    return {
                        "status": "skipped",
                        "topic_slug": topic_slug,
                        "detail": "Grammar theory topic already exists with no missing concepts or common_mistakes to add.",
                    }

                existing["concepts"] = existing_concepts + added_concepts
                existing["common_mistakes"] = existing_mistakes + added_mistakes
                with open(filepath, "w", encoding="utf-8") as f:
                    json.dump(existing, f, indent=2, ensure_ascii=False)

                from app.services.practice.grammar_service import grammar_service
                grammar_service._load_data()

                return {
                    "status": "updated",
                    "topic_slug": topic_slug,
                    "added_concepts": len(added_concepts),
                    "added_common_mistakes": len(added_mistakes),
                }

        if order_index is None:
            max_order = 0
            for fname in os.listdir(theory_dir):
                if fname.endswith(".json"):
                    try:
                        with open(os.path.join(theory_dir, fname), "r", encoding="utf-8") as f:
                            max_order = max(max_order, int(json.load(f).get("order_index", 0)))
                    except Exception:
                        continue
            order_index = max_order + 1

        payload = {
            "topic_slug": topic_slug,
            "title": title,
            "order_index": order_index,
            "level_range": level_range,
            "summary": summary,
            "concepts": concepts,
            "common_mistakes": common_mistakes,
        }
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)

        from app.services.practice.grammar_service import grammar_service
        grammar_service._load_data()

        return {
            "status": "created",
            "topic_slug": topic_slug,
            "order_index": order_index,
            "concepts_count": len(concepts),
            "common_mistakes_count": len(common_mistakes),
        }

    # 2. Reading Ingestion (Parts 1-7)
    def get_reading_stats(self, db: Session) -> Dict[str, Any]:
        rows = ExamRepository(db).count_exercises_by_section_prefix("reading_part")
        return {"reading_sections": {sec: count for sec, count in rows}}

    def add_reading_exercise(
        self, db: Session, part: int, content: Dict[str, Any], level: str = "B2"
    ) -> Dict[str, Any]:
        sec = f"reading_part{part}"
        obj = ExamRepository(db).create_exam_exercise(
            section=sec, content=content, level=level
        )
        return {"status": "success", "id": obj.id, "section": sec}

    # 3. Writing Prompts Ingestion
    def get_writing_prompts(self, db: Session) -> List[Dict[str, Any]]:
        exercises = ExamRepository(db).get_exercises_by_section_prefix("writing")
        return [
            {
                "id": e.id,
                "section": e.section,
                "level": e.level,
                "content": e.content,
                "used_count": e.used_count,
            }
            for e in exercises
        ]

    def add_writing_prompt(
        self, db: Session, section: str, content: Dict[str, Any], level: str = "B2"
    ) -> Dict[str, Any]:
        obj = ExamRepository(db).create_exam_exercise(
            section=section, content=content, level=level
        )
        return {"status": "success", "id": obj.id, "section": section}

    # 4. Listening Ingestion (Parts 1-4)
    def get_listening_stats(self, db: Session) -> Dict[str, Any]:
        rows = ExamRepository(db).count_exercises_by_section_prefix("listening_part")
        return {"listening_sections": {sec: count for sec, count in rows}}

    def add_listening_exercise(
        self, db: Session, part: int, content: Dict[str, Any], level: str = "B2"
    ) -> Dict[str, Any]:
        sec = f"listening_part{part}"
        obj = ExamRepository(db).create_exam_exercise(
            section=sec, content=content, level=level
        )
        return {"status": "success", "id": obj.id, "section": sec}

    # 5. Speaking Ingestion & Interactive Pending Images
    def get_speaking_part2_pending_images(
        self, db: Session, limit: int = 4
    ) -> List[Dict[str, Any]]:
        """
        Gives up to `limit` (default 4) Speaking Part 2 exercises that have prompts/concepts
        but lack image1_url or image2_url.
        """
        pending = ExamRepository(db).get_speaking_part2_pending_images(limit=limit)
        return [
            {
                "exercise_id": e.id,
                "prompt": e.prompt,
                "image1_url": e.image1_url,
                "image2_url": e.image2_url,
                "created_at": e.created_at.isoformat() if e.created_at else None,
            }
            for e in pending
        ]

    def upload_speaking_part2_images(
        self, db: Session, exercise_id: int, image1_url: str, image2_url: str
    ) -> Dict[str, Any]:
        repo = ExamRepository(db)
        ex = repo.get_speaking_exercise(exercise_id=exercise_id, part=2)

        if not ex:
            return {
                "status": "error",
                "detail": f"Speaking Part 2 exercise #{exercise_id} not found.",
            }

        ex = repo.update_speaking_images(ex, image1_url, image2_url)
        remaining = repo.count_speaking_part2_pending_images()

        return {
            "status": "success",
            "exercise_id": ex.id,
            "image1_url": ex.image1_url,
            "image2_url": ex.image2_url,
            "remaining_pending_exercises": remaining,
        }

    def create_speaking_exercise(
        self,
        db: Session,
        part: int,
        prompt: str,
        image1_url: Optional[str] = None,
        image2_url: Optional[str] = None,
        options: Optional[List[str]] = None,
        discussion_q: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        obj = ExamRepository(db).create_speaking_exercise(
            part=part,
            prompt=prompt,
            image1_url=image1_url,
            image2_url=image2_url,
            options=options,
            discussion_q=discussion_q,
        )
        return {"status": "success", "id": obj.id, "part": part}


admin_content_service = AdminContentService()
