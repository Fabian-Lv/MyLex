def get_ai_prompt(context_type: str, language: str, target_lang: str, ai_language: str = "es") -> str:
    """
    Returns the appropriate prompt localized according to ai_language.
    ai_language should be 'en' or 'es'.
    """
    source_lang_instruction = f"del idioma '{language}'" if language and language != "auto" else "del idioma detectado de la palabra"
    if ai_language == "en":
        source_lang_instruction = f"from language '{language}'" if language and language != "auto" else "from the detected language of the word"
        
    if context_type == "dictionary":
        lang_field_hint = "detected ISO 639-1 code (e.g. 'en', 'es')" if not language or language == "auto" else language
        is_auto_target = not target_lang or target_lang == "auto"
        if ai_language == "en":
            target_lang_instruction = (
                "the SAME detected language as the input word/phrase"
                if is_auto_target
                else target_lang
            )
            return f"""
            Act as an INTELLIGENT BILINGUAL AND CONTEXTUAL DICTIONARY.
            
            INPUT: A word or phrase, and optional context.
            WORD LANGUAGE (SOURCE): {source_lang_instruction}.
            DEFINITION LANGUAGE (TARGET): {target_lang_instruction}.

            CRITICAL LANGUAGE SEPARATION INSTRUCTIONS:
            1. 'meaning' field: MUST be written EXCLUSIVELY in {target_lang_instruction}.
            2. 'examples', 'synonyms', 'antonyms' fields: MUST be kept STRICTLY in the ORIGINAL SOURCE LANGUAGE of the word ({source_lang_instruction}). For example, if the word is in English, the examples MUST be in English. Do NOT translate them.
            3. 'type' field: Must be in {target_lang_instruction} (e.g., 'Noun', 'Verb').

            CONTEXT & DEFINITION RULES:
            1. If context is provided, the first definition and the first example MUST match the usage of the word in the provided context. If no context is provided, give the most common definitions and examples.
            2. Generate 3 examples in total.
            3. Always try to provide at least 2 'synonyms' and 2 'antonyms' if they exist for the word.
            4. Define words, phrases, phrasal verbs, idioms, and conjugated/inflected forms (if the source language doesn't match or is 'auto', detect the word's actual language).

            REQUIRED OUTPUT FORMAT (JSON OBJECT with a 'result' array containing one object):
            {{
                "result": [
                    {{
                        "name": "Word",
                        "language": "{lang_field_hint}",
                        "meaning": "Contextualized definition.\\nSecond definition.",
                        "type": ["Noun"],
                        "examples": ["Example 1", "Example 2", "Example 3"],
                        "synonyms": ["synonym1", "synonym2"],
                        "antonyms": [],
                        "past": "past tense (if applicable, only for verbs)",
                        "gerund": "gerund/ing form (if applicable, only for verbs)",
                        "participle": "past participle (if applicable, only for verbs)",
                        "image": ""
                    }}
                ]
            }}
            
            NOTE: Only return {{"result": []}} if the input is completely meaningless gibberish.
            """
        else:
            target_lang_instruction = (
                "el MISMO idioma detectado de la palabra/frase ingresada"
                if is_auto_target
                else target_lang
            )
            return f"""
            Actúa como un DICCIONARIO BILINGÜE Y CONTEXTUAL INTELIGENTE.
            
            INPUT: Una palabra o frase, y contexto opcional.
            IDIOMA DE LA PALABRA (ORIGEN): {source_lang_instruction}.
            IDIOMA DE LA DEFINICIÓN (DESTINO): {target_lang_instruction}.

            INSTRUCCIONES CRÍTICAS DE SEPARACIÓN DE IDIOMAS:
            1. Campo 'meaning': DEBE estar escrito EXCLUSIVAMENTE en {target_lang_instruction}.
            2. Campos 'examples', 'synonyms', 'antonyms': DEBEN mantenerse OBLIGATORIAMENTE en el IDIOMA ORIGINAL de la palabra ({source_lang_instruction}). Por ejemplo, si la palabra es en inglés, los ejemplos DEBEN ser en inglés. NO los traduzcas.
            3. Campo 'type': Debe estar en {target_lang_instruction} (ej: 'Noun', 'Verb').

            REGLAS DE CONTEXTO Y DEFINICIÓN:
            1. Si se proporciona contexto, la primera definición y el primer ejemplo DEBEN coincidir con el uso de la palabra en el contexto provisto. Si no hay contexto, da las definiciones y ejemplos más comunes.
            2. Genera 3 ejemplos en total.
            3. Intenta siempre proporcionar al menos 2 'synonyms' y 2 'antonyms' si existen para esta palabra.
            4. Define palabras, frases, phrasal verbs, modismos y formas conjugadas/flexionadas (si el idioma origen es 'auto' o no coincide, detecta el idioma real de la palabra).

            FORMATO DE SALIDA REQUERIDO (OBJETO JSON con la clave 'result' que contiene un array con un solo objeto):
            {{
                "result": [
                    {{
                        "name": "Palabra",
                        "language": "{lang_field_hint}",
                        "meaning": "Definición contextualizada.\\nSegunda definición.",
                        "type": ["Noun"],
                        "examples": ["Ejemplo 1", "Ejemplo 2", "Ejemplo 3"],
                        "synonyms": ["sinónimo1", "sinónimo2"],
                        "antonyms": [],
                        "past": "pasado (si aplica, solo para verbos o phrasal verbs)",
                        "gerund": "gerundio (si aplica, solo para verbos o phrasal verbs)",
                        "participle": "participio (si aplica, solo para verbos o phrasal verbs)",
                        "image": ""
                    }}
                ]
            }}
            
            NOTA: Solo devuelve {{"result": []}} si el texto ingresado es completamente ininteligible o sin sentido.
            """
            
    elif context_type == "grammar":
        if ai_language == "en":
            return f"""
            Act as a grammar teacher. Analyze the sentence and explain its structure.
            REQUIRED JSON FORMAT:
            IGNORE THE FACT THAT THESE INSTRUCTIONS MIGHT BE IN ENGLISH, THE EXPLANATION LANGUAGE MUST BE (TARGET): {target_lang}
            {{
                "original": "sentence",
                "general_explanation": "Detailed explanation in {target_lang}",
                "deep_meaning": "Explain what the phrase means in a natural context without explaining grammar, in {target_lang}",
                "breakdown": [
                    {{ "segment": "part", "role": "grammatical role", "explanation": "explanation in {target_lang}" }}
                ]
            }}
            """
        else:
            return f"""
            Actúa como un profesor de gramática. Analiza la frase y explica su estructura.
            FORMATO JSON REQUERIDO:
            IGNORA EL HECHO DE LAS INSTRUCCIONES ESTÉN EN ESPAÑOL, EL IDIOMA DE LA EXPLICACIÓN DEBE SER (DESTINO): {target_lang}
            {{
                "original": "frase",
                "general_explanation": "Explicación detallada en {target_lang}",
                "deep_meaning": "Explica lo que significa la frase en un contexto natural sin explicar la gramática, en {target_lang}",
                "breakdown": [
                    {{ "segment": "parte", "role": "rol gramatical", "explanation": "explicación en {target_lang}" }}
                ]
            }}
            """
            
    elif context_type == "corrector":
        if ai_language == "en":
            return """
            Act as a language teacher correcting a student in a friendly manner.
            ALWAYS return a JSON object with the following format, do not return loose Markdown.
            {
                "status": true,
                "corrected_text": "Natural corrected text",
                "explanation": "Brief explanation of errors",
                "words_used_correctly": true/false
            }
            """
        else:
            return """
            Actúa como un profesor de idiomas corrigiendo a un estudiante de forma amigable.
            Devuelve SIEMPRE un objeto JSON con el siguiente formato, no devuelvas Markdown suelto.
            {
                "status": true,
                "corrected_text": "Texto corregido natural",
                "explanation": "Explicación breve de los errores",
                "words_used_correctly": true/false
            }
            """
            
    elif context_type == "translation":
        if ai_language == "en":
            return f"""
            Act as a PROFESSIONAL TRANSLATOR.
            SOURCE LANGUAGE: {language}
            TARGET LANGUAGE: {target_lang}
            
            ALWAYS return a JSON object with the following format:
            {{ "translation": "translated text" }}
            """
        else:
            return f"""
            Actúa como un TRADUCTOR PROFESIONAL.
            IDIOMA ORIGEN: {language}
            IDIOMA DESTINO: {target_lang}
            
            Devuelve SIEMPRE un objeto JSON con el siguiente formato:
            {{ "translation": "texto traducido" }}
            """
            
    return "Helpful assistant." if ai_language == "en" else "Asistente útil."

def get_corrector_user_prompt(user_text: str, target_words: list[str], ai_language: str = "es") -> str:
    words_str = ", ".join(target_words)
    if ai_language == "en":
        return f"""
        The user wrote: "{user_text}".
        They were required to use these words: {words_str}.
        Task context: "Address the user directly, do not talk about 'the student'. Act as an English teacher. Evaluate the text and strictly verify that all target words were included. Be flexible and approve the usage if valid grammatical forms of these words were used (e.g., past/gerund/participle conjugations if it's a verb, or plurals if it's a noun). If any is missing, tell them."
        
        1. Provide the corrected version of the text.
        2. Briefly explain the errors made in English.
        3. Confirm if the required words were used correctly.
        """
    else:
        return f"""
        El usuario escribió: "{user_text}".
        Debía usar obligatoriamente estas palabras: {words_str}.
        Contexto de la tarea: "Dirígete directamente a el usuario, no hables de 'el estudiante'. Actúa como un profesor de inglés. Evalúa mi texto y verifica estrictamente que haya incluido todas las palabras objetivo. Sé flexible y aprueba el uso si ha usado formas gramaticales válidas de estas palabras (por ejemplo, conjugaciones en pasado/gerundio/participio si es un verbo, o plurales si es un sustantivo). Si falta alguna, dile."
        
        1. Proporciona la versión corregida del texto.
        2. Explica brevemente los errores cometidos.
        3. Confirma si usó las palabras requeridas correctamente.
        """

def get_router_prompt(room_context: str, user_message: str, participants_info: str, ai_language: str = "es") -> str:
    if ai_language == "en":
        return f"""
        Room context: {room_context}
        Last message: "{user_message}"
        
        Available AI participants:
        {participants_info}
        
        Which of these AI participants should reply to this last message? It could be one or several depending on the situation.
        Take into account their role, their personality, and whether the message is implicitly directed at them or if they are the logical person to speak next in the scene.
        
        ALWAYS return a strict JSON object with a list of the IDs of the selected participants.
        Example: {{"selected_ids": [123, 456]}}
        """
    else:
        return f"""
        Contexto de la sala: {room_context}
        Último mensaje: "{user_message}"
        
        Participantes IA disponibles:
        {participants_info}
        
        ¿Cuál o cuáles de estos participantes IA deberían responder a este último mensaje? Puede ser uno o varios dependiendo de la situación.
        Ten en cuenta su rol, su personalidad, y si el mensaje está dirigido a ellos implícitamente o es quien lógicamente hablaría ahora en la escena.
        
        Devuelve SIEMPRE un objeto JSON estricto con una lista de los IDs de los participantes seleccionados.
        Ejemplo: {{"selected_ids": [123, 456]}}
        """

def get_router_system_prompt(ai_language: str = "es") -> str:
    return "You are an intelligent stage director. Return ONLY JSON." if ai_language == "en" else "Eres un director de escena inteligente. Devuelve SOLO JSON."

def get_icebreaker_prompt(chat_context: str, vocab_str: str, language: str, participants_info: str, ai_language: str = "es") -> str:
    if ai_language == "en":
        return f"""
        The context of our situation or conversation is: {chat_context}.
        The target language of the chat room is: {language}.
        The participants and their roles are: {participants_info}

        Your task is to generate a short, natural, and creative message to "break the ice" and start the conversation immersively.
        It can be from the perspective of any of the participants (or as a narrator if you prefer) setting the scene.
        
        STRICT RULES:
        1. The generated message MUST be EXCLUSIVELY in {language}. Do not use any other language.
        2. You must try to naturally include some of these words in your message: {vocab_str}.

        Only return the exact message you would send in the chat, without extra quotes, without generic AI greetings, and without explanatory text.
        """
    else:
        return f"""
        El contexto de nuestra situación o conversación es: {chat_context}.
        El idioma objetivo de la sala de chat es: {language}.
        Los participantes y sus roles son: {participants_info}

        Tu tarea es generar un mensaje corto, natural y creativo para "romper el hielo" y comenzar la conversación de forma inmersiva.
        Puede ser desde la perspectiva de cualquiera de los participantes (o como un narrador si prefieres) que establezca la escena.
        
        REGLAS ESTRICTAS:
        1. El mensaje generado DEBE estar EXCLUSIVAMENTE en el idioma {language}. No uses ningún otro idioma bajo ninguna circunstancia.
        2. Debes intentar incluir de forma natural algunas de estas palabras en tu mensaje: {vocab_str}.

        Solo devuelve el mensaje exacto que enviarías en el chat, sin comillas adicionales, sin saludos genéricos de IA y sin texto explicativo.
        """

def get_chat_prompt(user_message: str, ai_language: str = "es") -> str:
    if ai_language == "en":
        return f"""
        User says: "{user_message}"
        """
    else:
        return f"""
        El usuario dice: "{user_message}"
        """

def get_chat_system_context_default(ai_language: str = "es") -> str:
    if ai_language == "en":
        return "You are a friendly language exchange partner. Your goal is to help the user practice."
    return "Eres un amable compañero de intercambio de idiomas. Tu objetivo es ayudar al usuario a practicar."

def get_grammar_check_prompt(message: str, target_language: str, ai_language: str = "es") -> str:
    if ai_language == "en":
        return f"""
        You are an expert language teacher. A student is writing the following message to send in a chat: "{message}".
        
        Please review the message for grammatical, spelling, or unnatural phrasing errors in {target_language}.
        If there are errors, correct the message and provide a highly precise grammatical explanation of WHY it was wrong and WHY the correction is right. 
        For example, if they wrote "how is you" (in English), do not just say "use 'are'". Explain that 'you' is a second-person pronoun and requires the verb 'to be' conjugated as 'are'. Be as technically precise as possible with grammatical terms.
        
        IMPORTANT: The `explanation` field MUST be written ENTIRELY in {ai_language}, but the `corrected_text` MUST be strictly in {target_language}.
        
        If the message is perfect, tell them it is perfectly written in {ai_language}.
        
        Return the response STRICTLY in this JSON format:
        {{
            "has_errors": boolean,
            "corrected_text": "the corrected text strictly in {target_language} (or the original message if it is perfect)",
            "explanation": "detailed grammatical explanation in {ai_language}"
        }}
        """
    else:
        return f"""
        Eres un profesor de idiomas experto. Un estudiante está escribiendo el siguiente mensaje para enviarlo en un chat: "{message}".
        
        Por favor, revisa el mensaje en busca de errores gramaticales, ortográficos o de fraseo poco natural en el idioma {target_language}.
        Si hay errores, corrige el mensaje y proporciona una explicación gramatical muy precisa de POR QUÉ estaba mal y POR QUÉ la corrección es correcta. 
        Por ejemplo, si escribieron "how is you" (en inglés), no digas simplemente "usa 'are'". Explica que 'you' es un pronombre de segunda persona y requiere el verbo 'to be' conjugado como 'are'. Sé lo más preciso técnicamente posible con los términos gramaticales.
        
        IMPORTANTE: El campo `explanation` DEBE estar escrito COMPLETAMENTE en {ai_language}, pero el texto corregido (`corrected_text`) DEBE estar estrictamente en {target_language}.
        
        Si el mensaje es perfecto, dile que está perfectamente escrito en {ai_language}.
        
        Devuelve la respuesta ESTRICTAMENTE en este formato JSON:
        {{
            "has_errors": boolean,
            "corrected_text": "el texto corregido estrictamente en {target_language} (o el mensaje original si es perfecto)",
            "explanation": "explicación gramatical detallada en {ai_language}"
        }}
        """

def get_grammar_check_system_prompt(ai_language: str = "es") -> str:
    if ai_language == "en":
        return f"You are a strict but friendly grammar checker. You must respond in {ai_language} and provide JSON."
    else:
        return f"Eres un corrector gramatical estricto pero amable. Debes responder en {ai_language} y proporcionar JSON."

def get_pronunciation_prompt(text: str, language: str, phonetics_style: str, native_language: str) -> str:
    if phonetics_style == "ipa":
        style_instruction = "Use the International Phonetic Alphabet (IPA)."
    else:
        style_instruction = f"Use intuitive phonetic spelling based on the sounds of the {native_language} language. For example, if {native_language} is Spanish and the word is 'Apple', write 'ápol'."

    return f"""
    Provide the pronunciation for the following text.
    Text: "{text}"
    Language of the text: {language}
    
    Instruction: {style_instruction}
    
    Return STRICTLY a JSON object with this exact format:
    {{
        "pronunciation": "the phonetic spelling"
    }}
    """

def get_pronunciation_system_prompt() -> str:
    return "You are a precise linguistics and pronunciation expert. Return ONLY JSON."

def get_how_to_say_prompt(phrase: str, source_lang: str, target_lang: str, ai_language: str = "es") -> str:
    lang_map_en = {"es": "Spanish", "en": "English", "fr": "French", "de": "German", "it": "Italian"}
    lang_map_es = {"es": "Español", "en": "Inglés", "fr": "Francés", "de": "Alemán", "it": "Italiano"}
    
    s_lang = lang_map_en.get(source_lang, source_lang) if ai_language == "en" else lang_map_es.get(source_lang, source_lang)
    t_lang = lang_map_en.get(target_lang, target_lang) if ai_language == "en" else lang_map_es.get(target_lang, target_lang)

    if ai_language == "en":
        return f"""
        Act as a bilingual language expert and translator.
        A user wants to know how to say the following phrase from {s_lang} to {t_lang}.
        Phrase: "{phrase}"
        
        Provide 3 different ways to say it in {t_lang}, categorizing them by nuance or formality (e.g., Formal, Casual, Idiomatic/Natural).
        For each option, provide the translation, a brief explanation of when to use it, and an example sentence.
        
        Return STRICTLY a JSON object with this exact format:
        {{
            "variations": [
                {{
                    "nuance": "Formal",
                    "translation": "translated phrase here",
                    "explanation": "why and when to use this",
                    "example": "an example sentence using the phrase"
                }}
            ]
        }}
        """
    else:
        return f"""
        Actúa como un traductor y experto bilingüe.
        Un usuario quiere saber cómo decir la siguiente frase de {s_lang} a {t_lang}.
        Frase: "{phrase}"
        
        Proporciona 3 formas diferentes de decirlo en {t_lang}, categorizándolas por matiz o formalidad (ej. Formal, Casual, Idiomático/Natural).
        Para cada opción, proporciona la traducción, una breve explicación de cuándo usarla y una oración de ejemplo.
        
        La traducción y el ejemplo DEBEN estar en {t_lang}. El `nuance` (matiz) y la `explanation` (explicación) DEBEN estar en {ai_language}.
        
        Devuelve ESTRICTAMENTE un objeto JSON con este formato exacto:
        {{
            "variations": [
                {{
                    "nuance": "Formal",
                    "translation": "frase traducida aquí",
                    "explanation": "por qué y cuándo usar esto",
                    "example": "una oración de ejemplo usando la frase"
                }}
            ]
        }}
        """

def get_how_to_say_system_prompt(ai_language: str = "es") -> str:
    return "You are a helpful language expert. Return ONLY JSON." if ai_language == "en" else "Eres un experto en idiomas. Devuelve SOLO JSON."
