# Flujo de LangGraph: Generación y Auto-Validación de Ejercicios

Este grafo implementa un bucle de **generación → validación determinista → autocorrección** para garantizar que los ejercicios generados por IA respeten el formato JSON y las palabras objetivo del usuario.

## Archivos involucrados

- **Grafo y Estado:** [`exercise_generation_graph.py`](exercise_generation_graph.py) (`build_exercise_generation_graph`, `ExerciseGenerationState`)
- **Consumidores:**
  - [`UseOfEnglishService.generate_personalized_exercises`](../services/use_of_english_service.py) (`mode="use_of_english"`)
  - [`AdaptiveWritingService.generate_text_for_translation`](../services/adaptive_writing_service.py) (`mode="adaptive_writing"`)

---

## Diagrama de Estados

```mermaid
flowchart TD
    START([START]) --> generate_draft[generate_draft]
    generate_draft --> validate_constraints[validate_constraints]

    validate_constraints -->|is_valid == True| END1([END])
    validate_constraints -->|is_valid == False y attempt < max_attempts| generate_draft
    validate_constraints -->|attempt >= max_attempts| END2([END])
```

---

## Ejecución Paso a Paso

### Paso 0: Preparación en el Servicio
El servicio selecciona primero las palabras prioritarias (algoritmo 40/30/30) y las trampas gramaticales, construye `system_prompt` y `user_prompt`, e inicializa `ExerciseGenerationState` con `attempt = 0`, `max_attempts = 2` y `target_word_names`.

---

### Paso 1: `generate_draft` (`generate_draft_node`)
- **Qué hace:**
  1. Incrementa `attempt` en `+1`.
  2. Si `attempt > 1` y existen `validation_errors` del intento anterior, inyecta esas correcciones al final del `user_prompt` para que el modelo sepa exactamente qué falló.
  3. Llama a `ai_service._call_llm(..., json_format=True)`.
  4. Guarda `raw_response` en el estado.
- **Transición:** Siempre pasa a `validate_constraints`.

---

### Paso 2: `validate_constraints` (`validate_constraints_node`)
- **Qué hace (validación determinista en Python, sin coste extra de LLM):**
  1. Parsea `raw_response` como JSON. Si falla, marca `is_valid = False` con el error de sintaxis.
  2. **Si `mode == "use_of_english"` (`_validate_uoe_payload`):**
     - Verifica que exista una lista no vacía (`exercises` o lista raíz) con al menos `expected_count` elementos.
     - Comprueba que ningún ejercicio tenga `expected_answer` vacío.
     - Verifica que las palabras de `target_word_names` aparezcan en los ejercicios generados.
  3. **Si `mode == "adaptive_writing"` (`_validate_adaptive_writing_payload`):**
     - Comprueba que `text_to_translate` no esté vacío.
     - Verifica que `reference_translation` (si existe) incluya las palabras de `target_word_names`.
- **Transición condicional (`route_after_validation`):**
  - Si `is_valid == True` → **`END`**.
  - Si `is_valid == False` y `attempt < max_attempts` (`2`) → vuelve a **`generate_draft`** con el feedback exacto de los errores.
  - Si alcanzó `max_attempts` → **`END`** (devuelve el último resultado parseado).
