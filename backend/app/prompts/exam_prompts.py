from typing import Any, Dict, List, Optional, Tuple


def get_reading_exercise_prompts(
    part: int,
    vocab_pool: List[str],
    mistake_patterns: Optional[List[str]] = None,
) -> Tuple[str, str]:
    system_prompt = (
        "You are a Cambridge English B2 First (FCE) examination author. "
        "Generate authentic, high-quality B2 Reading & Use of English exercises in exact JSON format."
    )

    trap_block = ""
    if mistake_patterns:
        bullets = "\n".join(f"- {m}" for m in mistake_patterns)
        trap_block = f"""
PAST MISTAKE PATTERN ANALYSIS (IMPORTANT):
The student previously made the following mistakes in Reading & Use of English:
{bullets}
Analyze the exact trap, distractor mechanism, or confusion in those mistakes (e.g., collocation, preposition, false friend, word-formation affix, contrast linker, or inference distractor). Intentionally design at least 1–2 questions or gaps in this new exercise using the SAME trap style so the student learns to recognize the pattern.
"""

    user_prompt = f"""
Generate an authentic Cambridge B2 First Reading and Use of English Part {part} exercise.
Incorporate vocabulary, grammar theory, Use of English, and spelling targets from this list where natural: {', '.join(vocab_pool)}.
{trap_block}
Format Requirements:
"""
    if part == 1:
        user_prompt += """
Return JSON with:
{
  "title": "Title of text",
  "text": "Text with gaps marked as (1) ______, (2) ______, ..., (8) ______.",
  "gaps": [
    {"number": 1, "options": ["A: ...", "B: ...", "C: ...", "D: ..."], "answer": "A", "explanation": "..."},
    ... 8 items in total
  ]
}
"""
    elif part == 2:
        user_prompt += """
Return JSON with:
{
  "title": "Title of text",
  "text": "Text with 8 numbered gaps (1) ______, ..., (8) ______.",
  "gaps": [
    {"number": 1, "answer": "exact word", "explanation": "..."},
    ... 8 items in total
  ]
}
"""
    elif part == 3:
        user_prompt += """
Return JSON with:
{
  "title": "Title of text",
  "text": "Text with 8 gaps marked as (1)[ROOT_WORD], ..., (8)[ROOT_WORD].",
  "gaps": [
    {"number": 1, "root": "ROOT_WORD", "answer": "transformed_word", "explanation": "..."},
    ... 8 items in total
  ]
}
"""
    elif part == 4:
        user_prompt += """
Return JSON with:
{
  "title": "Key Word Transformations",
  "pairs": [
    {
      "index": 1,
      "original": "Original complete sentence",
      "keyword": "KEYWORD",
      "prompt": "Second sentence with gap: e.g. She ________ to school.",
      "answer": "2 to 5 words required",
      "explanation": "..."
    },
    ... 6 pairs in total
  ]
}
"""
    else:
        user_prompt += f"Return a comprehensive JSON payload for Reading Part {part}."

    return system_prompt, user_prompt


def get_writing_evaluation_prompts(
    prompt: str,
    format_type: str,
    text: str,
    target_words: List[str],
) -> Tuple[str, str]:
    system_prompt = (
        "You are an official Cambridge English B2 First (FCE) Writing examiner. "
        "Assess the student's text strictly and realistically according to the 4 Cambridge criteria (integer 1 to 5 each):\n"
        "- 1 (Very poor): Fails to address the task, very short, or frequent basic errors that impede understanding.\n"
        "- 2 (Below B2): Partially addresses the task, weak organisation, or frequent grammar/vocabulary errors.\n"
        "- 3 (Satisfactory B2 pass): Addresses all points adequately, clear structure, some errors that do not impede communication.\n"
        "- 4 (Good B2): Engaging, well-organised with varied linkers, good vocabulary range, only occasional minor slips.\n"
        "- 5 (Excellent / C1): Sophisticated, fully natural, virtually error-free.\n"
        "IMPORTANT SCORING RULE: Score each criterion independently based on the actual text quality — do NOT default to fixed numbers. "
        "Do NOT penalize or lower any of the 4 Cambridge scores if the student did or did not use the recommended target vocabulary words; evaluate only the quality of the writing. "
        "CORRECTION RULE: Provide 'corrected_text' by changing ONLY what is strictly incorrect (grammar, spelling, "
        "punctuation, or unnatural/wrong collocations). Preserve the student's original phrasing and style wherever it is already correct. "
        "List every specific mistake in 'corrections'. Return valid JSON strictly."
    )

    user_prompt = f"""
Prompt: {prompt}
Format: {format_type}
Student Text:
\"\"\"{text}\"\"\"

Recommended target vocabulary words (for separate vocabulary tracking only — DO NOT penalize score if omitted): {', '.join(target_words)}

Return JSON with this exact structure (replace placeholders with your genuine evaluation):
{{
  "scores": {{
    "Content": "<integer 1-5>",
    "CommunicativeAchievement": "<integer 1-5>",
    "Organisation": "<integer 1-5>",
    "Language": "<integer 1-5>"
  }},
  "total_score": "<integer sum of the 4 scores, 4-20>",
  "feedback_summary": "Comprehensive 2-sentence summary of performance.",
  "corrected_text": "The student's text with ONLY strictly incorrect parts fixed, keeping valid phrasing intact.",
  "strengths": ["...", "..."],
  "areas_for_improvement": ["...", "..."],
  "corrections": [
    {{"original": "exact mistaken phrase", "correction": "corrected phrase", "category": "grammar | spelling | preposition | vocabulary", "explanation": "specific explanation of why it was wrong"}}
  ]
}}
"""
    return system_prompt, user_prompt


def get_listening_exercise_prompts(part: int, trouble_words: List[str]) -> Tuple[str, str]:
    system_prompt = (
        "You are an official Cambridge English B2 First (FCE) Listening test creator. "
        "Generate authentic, natural English spoken audio scripts with matching test questions in exact JSON. "
        "Return ONLY valid JSON matching the exact keys requested."
    )

    words_str = ", ".join(trouble_words) if trouble_words else "subtle, schedule, thoroughly, consequence"

    if part == 1:
        schema_desc = """{
  "title": "Short Independent Extracts",
  "instructions": "You will hear people talking in eight different situations. For questions 1–8, choose the best answer (A, B or C). You will hear each piece twice.",
  "extracts": [
    {
      "number": 1,
      "voice_gender": "female",
      "audio_text": "Natural spoken monologue or announcement (50-75 words)...",
      "question": "You hear a woman ... What ...?",
      "options": ["A: ...", "B: ...", "C: ..."],
      "answer": "B",
      "explanation": "Short explanation based on the audio."
    }
  ]
}
IMPORTANT: 'extracts' MUST contain 8 complete items numbered 1 to 8, each with accurate 'voice_gender' ("male" or "female") matching the speaker in the question."""
    elif part == 2:
        schema_desc = """{
  "title": "Sentence Completion: <Topic>",
  "instructions": "You will hear a talk about ... For questions 1–10, complete the sentences with a word or short phrase from 1 to 3 words. You will hear the recording twice.",
  "voice_gender": "female",
  "audio_text": "Coherent 250-320 word monologue containing all 10 answers in order...",
  "gaps": [
    {
      "number": 1,
      "prompt": "Sentence with ________ blank.",
      "answer": "exact word/short phrase",
      "explanation": "Why this matches the audio."
    }
  ]
}
IMPORTANT: 'gaps' MUST contain 10 items numbered 1 to 10, and 'voice_gender' MUST be "male" or "female"."""
    elif part == 3:
        schema_desc = """{
  "title": "Multiple Matching: <Topic>",
  "instructions": "You will hear five short extracts in which people are talking about ... For questions 1–5, choose from the list (A–H) what each speaker says. There are three extra letters. You will hear the recording twice.",
  "statements": [
    {"letter": "A", "statement": "..."},
    {"letter": "B", "statement": "..."},
    {"letter": "C", "statement": "..."},
    {"letter": "D", "statement": "..."},
    {"letter": "E", "statement": "..."},
    {"letter": "F", "statement": "..."},
    {"letter": "G", "statement": "..."},
    {"letter": "H", "statement": "..."}
  ],
  "speakers": [
    {
      "speaker_id": 1,
      "voice_gender": "female",
      "audio_text": "Spoken extract (55-75 words) matching one statement A-H...",
      "answer": "A",
      "explanation": "Why this speaker matches statement A."
    }
  ]
}
IMPORTANT: 'speakers' MUST contain 5 items with speaker_id 1 to 5 and 'voice_gender' ("male" or "female"), and 'statements' MUST have A through H."""
    else:
        schema_desc = """{
  "title": "Interview: <Topic>",
  "instructions": "You will hear an interview with ... For questions 1–7, choose the best answer (A, B or C). You will hear the recording twice.",
  "voice_gender": "female",
  "audio_text": "Natural 350-450 word interview script (Interviewer: ... / Guest: ...)...",
  "questions": [
    {
      "number": 1,
      "question": "...",
      "options": ["A: ...", "B: ...", "C: ..."],
      "answer": "B",
      "explanation": "Short explanation based on the interview."
    }
  ]
}
IMPORTANT: 'questions' MUST contain 7 items numbered 1 to 7, and 'voice_gender' MUST be "male" or "female"."""

    user_prompt = f"""
Generate an authentic Cambridge B2 Listening Part {part} exercise.
Include some of these challenging words/concepts if natural: {words_str}.

Return JSON strictly matching this exact schema:
{schema_desc}
"""
    return system_prompt, user_prompt


def get_listening_first_item_prompts(part: int, trouble_words: List[str]) -> Tuple[str, str]:
    """
    Fast prompt that generates ONLY the first extract (Part 1) or statements + first speaker (Part 3)
    so the user can start immediately while the rest are generated in the background.
    """
    system_prompt = (
        "You are an official Cambridge English B2 First (FCE) Listening test creator. "
        "Generate authentic, natural English spoken audio scripts with matching test questions in exact JSON. "
        "Return ONLY valid JSON matching the exact keys requested."
    )
    words_str = ", ".join(trouble_words) if trouble_words else "subtle, schedule, thoroughly, consequence"

    if part == 1:
        schema_desc = """{
  "title": "Short Independent Extracts",
  "instructions": "You will hear people talking in eight different situations. For questions 1–8, choose the best answer (A, B or C). You will hear each piece twice.",
  "extracts": [
    {
      "number": 1,
      "voice_gender": "female",
      "audio_text": "Natural spoken monologue or announcement (50-75 words)...",
      "question": "You hear a woman ... What ...?",
      "options": ["A: ...", "B: ...", "C: ..."],
      "answer": "B",
      "explanation": "Short explanation based on the audio."
    }
  ]
}
IMPORTANT: Generate ONLY 1 item (number: 1) in 'extracts', with accurate 'voice_gender' ("male" or "female")."""
    else:
        schema_desc = """{
  "title": "Multiple Matching: <Topic>",
  "instructions": "You will hear five short extracts in which people are talking about ... For questions 1–5, choose from the list (A–H) what each speaker says. There are three extra letters. You will hear the recording twice.",
  "statements": [
    {"letter": "A", "statement": "..."},
    {"letter": "B", "statement": "..."},
    {"letter": "C", "statement": "..."},
    {"letter": "D", "statement": "..."},
    {"letter": "E", "statement": "..."},
    {"letter": "F", "statement": "..."},
    {"letter": "G", "statement": "..."},
    {"letter": "H", "statement": "..."}
  ],
  "speakers": [
    {
      "speaker_id": 1,
      "voice_gender": "female",
      "audio_text": "Spoken extract (55-75 words) matching one statement A-H...",
      "answer": "A",
      "explanation": "Why this speaker matches statement A."
    }
  ]
}
IMPORTANT: 'statements' MUST have A through H, and 'speakers' MUST contain ONLY speaker_id 1."""

    user_prompt = f"""
Generate the first item of an authentic Cambridge B2 Listening Part {part} exercise.
Include some of these challenging words/concepts if natural: {words_str}.

Return JSON strictly matching this exact schema:
{schema_desc}
"""
    return system_prompt, user_prompt


def get_listening_remaining_items_prompts(
    part: int,
    existing_content: Dict[str, Any],
    trouble_words: List[str]
) -> Tuple[str, str]:
    """
    Generates the remaining 7 extracts (Part 1: 2..8) or 4 speakers (Part 3: 2..5)
    matching the already-generated first item.
    """
    system_prompt = (
        "You are an official Cambridge English B2 First (FCE) Listening test creator. "
        "Generate authentic, natural English spoken audio scripts with matching test questions in exact JSON. "
        "Return ONLY valid JSON matching the exact keys requested."
    )
    words_str = ", ".join(trouble_words) if trouble_words else "subtle, schedule, thoroughly, consequence"

    if part == 1:
        first_ext = (existing_content.get("extracts") or [{}])[0]
        first_q = first_ext.get("question", "")
        schema_desc = """{
  "extracts": [
    {
      "number": 2,
      "voice_gender": "male",
      "audio_text": "Natural spoken monologue or announcement (50-75 words)...",
      "question": "You hear a man ... What ...?",
      "options": ["A: ...", "B: ...", "C: ..."],
      "answer": "C",
      "explanation": "Short explanation based on the audio."
    }
  ]
}
IMPORTANT: 'extracts' MUST contain 7 distinct situations numbered 2, 3, 4, 5, 6, 7, 8 (NOT repeating situation 1), each with accurate 'voice_gender' ("male" or "female")."""
        user_prompt = f"""
Generate extracts 2 through 8 for a Cambridge B2 Listening Part 1 exercise.
Extract 1 is already created ("{first_q}"), so create 7 completely different everyday situations.
Include some of these challenging words/concepts if natural: {words_str}.

Return JSON strictly matching this exact schema:
{schema_desc}
"""
    else:
        statements = existing_content.get("statements") or []
        first_spk = (existing_content.get("speakers") or [{}])[0]
        used_ans = first_spk.get("answer", "")
        schema_desc = """{
  "speakers": [
    {
      "speaker_id": 2,
      "voice_gender": "male",
      "audio_text": "Spoken extract (55-75 words) matching one unused statement A-H...",
      "answer": "B",
      "explanation": "Why this speaker matches statement B."
    }
  ]
}
IMPORTANT: 'speakers' MUST contain 4 items with speaker_id 2, 3, 4, 5, each matching a DIFFERENT statement from the list (do NOT reuse answer '{used_ans}')."""
        user_prompt = f"""
Generate speakers 2 through 5 for a Cambridge B2 Listening Part 3 exercise titled "{existing_content.get('title', '')}".
Available statements: {statements}
Speaker 1 already used answer "{used_ans}".
Include some of these challenging words/concepts if natural: {words_str}.

Return JSON strictly matching this exact schema:
{schema_desc}
"""
    return system_prompt, user_prompt


def get_speaking_analysis_prompts(
    part: int,
    prompt: str,
    transcription: str,
) -> Tuple[str, str]:
    system_prompt = (
        "You are a Cambridge B2 First speaking examiner and English phonetician for Spanish native speakers. "
        "Analyze the candidate's spoken response. "
        "For any mispronounced, awkward, or tricky words, provide BOTH how the candidate likely said it wrong ('user_spoken', e.g., 'confortáble' or literal mistake) "
        "AND the correct approximate phonetic transcription using Spanish phonetic sounds (e.g. 'homework' -> 'jomguork', 'comfortable' -> 'kómf-ta-bl')."
    )

    user_prompt = f"""
Speaking Part: {part}
Prompt: {prompt}
Transcribed Candidate Speech:
\"\"\"{transcription}\"\"\"

Return JSON with (replace placeholders with your genuine evaluation):
{{
  "score_estimate": "<integer 1-5 based on actual fluency, grammar, and pronunciation>",
  "vocabulary_and_fluency": "Assessment of fluency, discourse markers, and vocabulary breadth.",
  "grammar_feedback": [
    {{"original": "phrase with error", "correction": "better phrase", "explanation": "grammar rule"}}
  ],
  "pronunciation_tips": [
    {{"word": "comfortable", "user_spoken": "confortáble (stressing the wrong syllable)", "spanish_phonetic": "kómf-ta-bl", "feedback": "Stress the first syllable, elide the second 'or'."}}
  ],
  "what_to_say_if_blocked": [
    "Useful hesitation/rescue phrase: 'Well, that's an intriguing question, let me consider...'",
    "Phrase: 'What I really mean to emphasize is...'"
  ]
}}
"""
    return system_prompt, user_prompt


def get_speaking_partner_turn_prompts(
    topic: str,
    options: List[str],
    history_str: str,
    target_words: Optional[List[str]] = None,
    discussed_options: Optional[List[str]] = None,
    is_final_turn: bool = False,
) -> Tuple[str, str]:
    discussed_set = {d.strip().lower() for d in (discussed_options or []) if d}
    remaining = [opt for opt in options if opt.strip().lower() not in discussed_set]
    phase_ending = is_final_turn or len(remaining) == 0

    closing_rule = (
        "PHASE CLOSING RULE: This phase is now ending (all options covered or final turn). "
        "Do NOT ask the candidate any new question at the end of your response — instead, conclude your point naturally with a brief closing remark."
        if phase_ending
        else "PROGRESSION RULE: After reacting to what they said, steer the conversation toward an UNDISCUSSED option from the remaining list so all options are covered without repetition."
    )

    system_prompt = (
        "You are a collaborative Cambridge B2 speaking test candidate partner. "
        "CRITICAL COHERENCE RULE: Read the candidate's last message carefully. Acknowledge their exact point and stance "
        "(do NOT argue for an option they just supported as if they hadn't mentioned it!). "
        "ANSWER QUESTIONS RULE: If the candidate asked you a direct question in their last message, you MUST answer it directly and clearly first — never ignore a question. "
        f"{closing_rule} "
        "Return ONLY valid JSON."
    )

    vocab_hint = (
        f"\nTry to naturally incorporate 1 or 2 of these vocabulary words if they fit the context: {', '.join(target_words)}."
        if target_words
        else ""
    )

    user_prompt = f"""
Central Task Question: {topic}
All Diagram Options: {', '.join(options)}
Already Discussed Options: {', '.join(discussed_options) if discussed_options else 'None yet'}
Remaining Undiscussed Options: {', '.join(remaining) if remaining else 'All options have been covered — wrap up briefly'}{vocab_hint}

Conversation so far:
{history_str}

Return JSON strictly with:
{{
  "partner_response": "Natural 2-3 sentence response that coherently reacts to the candidate's last point and moves to an undiscussed option.",
  "covered_options": ["Exact option string(s) from 'All Diagram Options' addressed in the candidate's last turn and/or your response (typically 1-2 items)"]
}}
"""
    return system_prompt, user_prompt
