import json
import logging
import os
import re
import threading
from typing import Any, Callable, Dict, List, Optional

from app.core.config import settings

logger = logging.getLogger(__name__)

_FILE_LOCK = threading.Lock()

# Maximum items per JSON bank file
LISTENING_JSON_MAX = 100
READING_JSON_MAX = 25
USE_OF_ENGLISH_JSON_MAX = 150  # Use of English, Open Cloze, Transformation, Grammar Theory/Practice


def get_exam_part_max_limit(section: str) -> int:
    """
    Returns the max JSON bank capacity for a given exam section:
    - listening_part1..4 -> 100
    - reading_part1..4 (Use of English, Open Cloze, Word Formation, Transformation) -> 150
    - reading_part5..7 (Reading comprehension) -> 25
    """
    if section.startswith("listening_part"):
        return LISTENING_JSON_MAX
    if section in ("reading_part1", "reading_part2", "reading_part3", "reading_part4"):
        return USE_OF_ENGLISH_JSON_MAX
    if section.startswith("reading_part"):
        return READING_JSON_MAX
    return USE_OF_ENGLISH_JSON_MAX


def _default_fingerprint(item: Dict[str, Any]) -> str:
    """Stable fingerprint for deduplication across bank items."""
    if not isinstance(item, dict):
        return str(item)
    if item.get("context_sentence") or item.get("expected_answer"):
        return f"{item.get('topic', '')}|{item.get('dynamic', '')}|{item.get('context_sentence', '')}|{item.get('expected_answer', '')}".strip().lower()
    if item.get("title") and item.get("text"):
        return f"{item.get('title', '')}|{str(item.get('text', ''))[:120]}".strip().lower()
    if item.get("audio_text"):
        return f"{item.get('title', '')}|{str(item.get('audio_text', ''))[:120]}".strip().lower()
    if item.get("extracts"):
        first_q = (item["extracts"][0] or {}).get("question", "") if item["extracts"] else ""
        return f"{item.get('title', '')}|{first_q}".strip().lower()
    if item.get("speakers"):
        first_txt = (item["speakers"][0] or {}).get("audio_text", "") if item["speakers"] else ""
        return f"{item.get('title', '')}|{first_txt[:100]}".strip().lower()
    if item.get("pairs"):
        first_orig = (item["pairs"][0] or {}).get("original", "") if item["pairs"] else ""
        return f"{item.get('title', '')}|{first_orig}".strip().lower()
    return json.dumps(item, sort_keys=True, ensure_ascii=False)[:200]


def append_items_to_json_bank(
    filepath: str,
    new_items: List[Dict[str, Any]],
    max_items: int,
    lang_key: Optional[str] = None,
    fingerprint_fn: Optional[Callable[[Dict[str, Any]], str]] = None,
) -> int:
    """
    Appends `new_items` to the JSON bank at `filepath` up to `max_items` total items.
    If `lang_key` is provided (e.g. "en"), stores under `data[lang_key]` dict structure.
    Returns the number of newly added items.
    """
    if not new_items or max_items <= 0 or settings.ENVIRONMENT in ("production", "staging"):
        return 0

    fp_fn = fingerprint_fn or _default_fingerprint

    try:
        with _FILE_LOCK:
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            raw_data: Any = {} if lang_key else []

            if os.path.exists(filepath):
                try:
                    with open(filepath, "r", encoding="utf-8") as f:
                        loaded = json.load(f)
                    if lang_key:
                        if isinstance(loaded, dict):
                            raw_data = loaded
                        elif isinstance(loaded, list):
                            raw_data = {lang_key: loaded}
                    else:
                        if isinstance(loaded, list):
                            raw_data = loaded
                        elif isinstance(loaded, dict):
                            raw_data = [loaded]
                except Exception as e:
                    logger.warning(f"Could not read existing JSON bank {filepath}, starting fresh: {e}")

            target_list: List[Dict[str, Any]] = (
                raw_data.setdefault(lang_key, []) if lang_key else raw_data
            )

            if len(target_list) >= max_items:
                return 0

            existing_fps = {fp_fn(existing) for existing in target_list}
            added = 0

            for item in new_items:
                if len(target_list) >= max_items:
                    break
                if not isinstance(item, dict):
                    continue
                fp = fp_fn(item)
                if fp in existing_fps:
                    continue
                existing_fps.add(fp)
                target_list.append(item)
                added += 1

            if added > 0:
                tmp_path = f"{filepath}.tmp"
                with open(tmp_path, "w", encoding="utf-8") as f:
                    json.dump(raw_data, f, indent=2, ensure_ascii=False)
                os.replace(tmp_path, filepath)

            return added
    except Exception as e:
        logger.warning(f"Failed to append to JSON bank {filepath}: {e}")
        return 0


def save_predefined_exercises_to_db(
    db: Any,
    items: List[Dict[str, Any]],
    language: str = "en",
    default_topic: str = "use_of_english",
    max_items: int = USE_OF_ENGLISH_JSON_MAX,
) -> int:
    """
    Persists newly generated predefined exercises into PostgreSQL (`predefined_exercises`)
    with deduplication and per-topic capacity cap. Used in production instead of writing JSON files.
    """
    if not items or db is None:
        return 0

    from app.models.exam import PredefinedExercise

    by_topic: Dict[str, List[Dict[str, Any]]] = {}
    for item in items:
        if not isinstance(item, dict):
            continue
        raw_topic = item.get("topic") or default_topic
        t_slug = re.sub(r"[^a-zA-Z0-9_-]", "_", str(raw_topic))
        by_topic.setdefault(t_slug, []).append(item)

    added = 0
    try:
        for t_slug, topic_items in by_topic.items():
            existing_rows = (
                db.query(PredefinedExercise.content)
                .filter(
                    PredefinedExercise.topic_slug == t_slug,
                    PredefinedExercise.language == (language or "en"),
                )
                .all()
            )
            if len(existing_rows) >= max_items:
                continue
            existing_fps = {_default_fingerprint(row.content) for row in existing_rows}
            topic_added = 0
            for item in topic_items:
                if len(existing_rows) + topic_added >= max_items:
                    break
                fp = _default_fingerprint(item)
                if fp in existing_fps:
                    continue
                existing_fps.add(fp)
                db.add(
                    PredefinedExercise(
                        topic_slug=t_slug,
                        exercise_type=str(item.get("dynamic") or "fill_in_blank"),
                        language=language or "en",
                        content=item,
                        level=str(item.get("level") or "B2"),
                    )
                )
                topic_added += 1
                added += 1
        if added > 0:
            db.commit()
    except Exception as e:
        logger.warning(f"Failed to save predefined exercises to DB: {e}")
        try:
            db.rollback()
        except Exception:
            pass
        return 0
    return added
