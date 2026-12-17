"""Reusable exam payload fixtures for unit tests."""

import json
from pathlib import Path

LISTENING_PART1_SEED = [
    {
        "title": "Listening Part 1 Seed",
        "instructions": "Listen to the extracts.",
        "extracts": [
            {
                "number": i,
                "audio_text": f"Extract {i} audio text.",
                "question": f"Question {i}?",
                "options": ["A: Option A", "B: Option B", "C: Option C"],
                "answer": "B" if i in (1, 2) else "C",
                "explanation": f"Explanation {i}",
            }
            for i in range(1, 9)
        ],
    }
]

_PART2_ANSWERS = [
    "twelve",
    "snowshoes",
    "metre",
    "expected",
    "seven",
    "blue",
    "camera",
    "compensation",
    "retaliatory",
    "ecosystem",
]

LISTENING_PART2_SEED = [
    {
        "title": "Listening Part 2 Seed",
        "instructions": "Complete the sentences.",
        "audio_text": "Full monologue script for listening part 2.",
        "gaps": [
            {
                "number": idx,
                "prompt": f"Sentence {idx} with [GAP] here.",
                "answer": ans,
                "explanation": f"Explanation {idx}",
            }
            for idx, ans in enumerate(_PART2_ANSWERS, start=1)
        ],
    }
]

LISTENING_PART3_SEED = [
    {
        "title": "Listening Part 3 Seed",
        "instructions": "Match speakers to statements.",
        "speakers": [
            {
                "speaker_id": f"Speaker {i}",
                "audio_text": f"Speaker {i} monologue.",
                "answer": chr(64 + i),
                "explanation": f"Explanation {i}",
            }
            for i in range(1, 6)
        ],
        "statements": [{"letter": chr(65 + i), "text": f"Statement {i}"} for i in range(8)],
    }
]

LISTENING_PART4_SEED = [
    {
        "title": "Listening Part 4 Seed",
        "instructions": "Choose the best answer.",
        "audio_text": "Full interview script for listening part 4.",
        "questions": [
            {
                "number": i,
                "question": f"Interview question {i}?",
                "options": ["A: One", "B: Two", "C: Three"],
                "answer": "A",
                "explanation": f"Explanation {i}",
            }
            for i in range(1, 8)
        ],
    }
]

WRITING_PART1_SEED = {
    "id": "wp1_test_1",
    "format_type": "essay",
    "title": "Technology in Education",
    "topic_prompt": "Write an essay discussing whether technology improves learning.",
    "required_points": ["access to information", "distractions", "your own idea"],
}


def write_seed_listening_banks(exam_data_dir: Path) -> None:
    """Write temporary listening_part{1..4}.json files for isolated unit tests."""
    exam_data_dir.mkdir(parents=True, exist_ok=True)
    banks = (
        LISTENING_PART1_SEED,
        LISTENING_PART2_SEED,
        LISTENING_PART3_SEED,
        LISTENING_PART4_SEED,
    )
    for idx, payload in enumerate(banks, start=1):
        (exam_data_dir / f"listening_part{idx}.json").write_text(
            json.dumps(payload), encoding="utf-8"
        )
