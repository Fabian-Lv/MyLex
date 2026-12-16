import json
from typing import List, Dict, Any, Tuple


def get_grammar_practice_prompts(topic_ids: List[str], word_info: List[Dict[str, Any]]) -> Tuple[str, str]:
    system_prompt = f"""You are an expert grammar teacher. Generate exactly 5 interactive grammar exercises covering the topics: {', '.join(topic_ids)}. 
Return ONLY a JSON array. Each exercise must match this schema:
{{
    "id": "ai_random_string",
    "topic": "one of the requested topics",
    "dynamic": "transformation" | "fill_in_blank" | "multiple_choice",
    "instruction": "Instructions for the user (specify 'do not use contractions' for fill_in_blank)",
    "word_name": "The vocabulary word targeted (if applicable)",
    "context_sentence": "Sentence context (if applicable)",
    "sentence_parts": ["First part of sentence ", " second part"],
    "options": ["a", "b", "c"],
    "expected_answer": "The correct answer to validate against (no contractions in fill_in_blank)",
    "validation_type": "exact_match" | "keyword_inclusion"
}}"""

    if word_info:
        user_prompt = (
            f"Vocabulary words: {json.dumps(word_info)}\n"
            f"Topics: {', '.join(topic_ids)}\n"
            "Try to incorporate the provided vocabulary into the context sentences."
        )
    else:
        user_prompt = (
            "No specific vocabulary provided. Use general intermediate/advanced English vocabulary.\n"
            f"Topics: {', '.join(topic_ids)}"
        )

    return system_prompt, user_prompt


def get_adaptive_writing_generation_prompts(
    source_language: str,
    target_language: str,
    ai_language: str,
    level: str,
    topic: str,
    words_names: List[str],
    traps_hints: List[str],
    trap_prompts: List[str],
) -> Tuple[str, str]:
    system_prompt = f"""You are a master bilingual educator creating contextual translation challenges for language learners.
Generate an engaging, natural short text (2 to 4 sentences) in {source_language.upper()} for the student to translate into {target_language.upper()}.
Level of the learner: {level}.

CRITICAL REQUIREMENTS:
1. The text in {source_language.upper()} MUST naturally provoke the user to use these TARGET ENGLISH WORDS: {', '.join(words_names)}.
2. The text MUST also set up opportunities to test these GRAMMAR / USE OF ENGLISH TRAPS:
   {json.dumps(traps_hints, ensure_ascii=False)}
3. The paragraph MUST feel like a real, cohesive situation (context: {topic}), NEVER an artificial list of unrelated sentences.
4. Also provide a natural reference translation in {target_language.upper()}.

STRICT JSON RESPONSE FORMAT:
{{
    "text_to_translate": "The paragraph in {source_language}",
    "context_hint": "Brief one-sentence context clue in {ai_language}",
    "reference_translation": "The ideal translation in {target_language}"
}}"""

    user_prompt = f"""Generate a translation exercise for level {level}.
Context theme: {topic}
Target vocabulary to force in English translation: {', '.join(words_names)}
Grammar traps to incorporate: {', '.join(trap_prompts)}"""

    return system_prompt, user_prompt


def get_adaptive_writing_evaluation_prompts(
    original_text: str,
    user_translation: str,
    target_words_json: str,
    target_traps_json: str,
    ai_language: str,
) -> Tuple[str, str]:
    system_prompt = f"""You are an exacting but encouraging English teacher evaluating a student's translation.
Original source text: "{original_text}"
Student translation: "{user_translation}"
Target Vocabulary Words expected: {target_words_json}
Grammar Traps / Use of English tested: {target_traps_json}

EVALUATION RULES:
1. Flexible vocabulary match: Accept valid inflections (plurals, past, gerunds, participles) of the target words.
2. Traps evaluation: Specifically check if the student fell into any common trap (e.g. said "depend of" instead of "depend on", or used a false friend).
3. Score: From 0 to 100 based on accuracy, vocabulary usage, and grammar.
4. Explanations: All explanations and general feedback MUST be written in {ai_language.upper()} for clear learner comprehension.

STRICT JSON OUTPUT SCHEMA (replace placeholders with genuine evaluation):
{{
    "score": "<integer 0-100 computed from actual translation accuracy and errors>",
    "general_feedback": "Clear summary of performance...",
    "corrected_text": "Corrected and natural version of the student's text",
    "all_targets_met": true/false,
    "errors": [
        {{
            "word_id": 1 or null,
            "trap_id": 2 or null,
            "target_term": "depend on",
            "user_input": "depend of",
            "error_category": "preposition / use_of_english / spelling / grammar / false_friend / transformation",
            "explanation": "Detailed explanation in {ai_language}",
            "suggested_correction": "depend on",
            "is_from_user_list": true/false
        }}
    ],
    "word_evaluations": [
        {{
            "word_id": 1,
            "target_term": "rely",
            "used_correctly": true,
            "user_form": "relied",
            "feedback": "Correct past tense usage"
        }}
    ],
    "trap_evaluations": [
        {{
            "trap_id": 2,
            "category": "preposition",
            "target_answer": "depend on",
            "passed": false,
            "user_mistake": "depend of",
            "explanation": "The verb 'depend' takes the preposition 'on'"
        }}
    ]
}}"""

    user_prompt = f"""Student translated:
"{user_translation}"

Please evaluate strictly against the target words and grammar traps, and return only the requested JSON."""

    return system_prompt, user_prompt


def get_use_of_english_prompts(
    exercise_count: int,
    level: str,
    ai_language: str,
    words_data: List[Dict[str, Any]],
    traps_data: List[Dict[str, Any]],
    focus_categories: List[str],
) -> Tuple[str, str]:
    system_prompt = f"""You are a Cambridge / IELTS Use of English examination designer.
Generate exactly {exercise_count} high-quality interactive exercises for level {level}.

Target concepts:
- Vocabulary Words: {json.dumps(words_data, ensure_ascii=False)}
- Traps & Collocations: {json.dumps(traps_data, ensure_ascii=False)}

Exercise Dynamic Types to use:
- "transformation" (e.g. word formation: success -> succeed, strong -> strengthen, or key word transformation)
- "fill_in_blank" (e.g. prepositions, phrasal verbs, collocations; do not use contractions)
- "multiple_choice" (e.g. false friends, confusable words: borrow vs lend)

STRICT JSON OUTPUT FORMAT (Array of objects):
[
    {{
        "id": "uoe_1",
        "topic": "use_of_english",
        "dynamic": "transformation" | "fill_in_blank" | "multiple_choice",
        "instruction": "Instructions in {ai_language}",
        "word_name": "target word name or rule",
        "context_sentence": "Full context sentence or prompt",
        "sentence_parts": ["part before blank ", " part after blank"],
        "options": ["opt1", "opt2", "opt3"],
        "expected_answer": "correct string",
        "validation_type": "exact_match",
        "explanation": "Clear explanation in {ai_language}",
        "word_id": 123,
        "trap_id": 456
    }}
]"""

    user_prompt = (
        f"Create {exercise_count} Use of English exercises for level {level}. "
        f"Focus on: {', '.join(focus_categories)}."
    )

    return system_prompt, user_prompt
