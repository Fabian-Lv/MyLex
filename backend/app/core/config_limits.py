from typing import Dict, Any

# "limit": -1 means unlimited
SUBSCRIPTION_LIMITS: Dict[str, Dict[str, Any]] = {
    "free": {
        "max_lists": 15,
        "max_words_per_list": 30,
        "daily_dict_words": 20,
        "weekly_dict_context_words": 30,
        "daily_grammar_analysis": 10,
        "daily_writing_corrections": 5,
        "daily_ai_pronunciation": 30,
        "daily_grammar_ai_exercises": 10,
        "daily_how_to_say": 15,
        "daily_ai_tts": 5
    },
    "pro": {
        "max_lists": 50,
        "max_words_per_list": 100,
        "daily_dict_words": 100,
        "weekly_dict_context_words": 150,
        "daily_grammar_analysis": 50,
        "daily_writing_corrections": 25,
        "daily_ai_pronunciation": 150,
        "daily_grammar_ai_exercises": 50,
        "daily_how_to_say": 75,
        "daily_ai_tts": 80
    },
    "premium": {
        "max_lists": -1,
        "max_words_per_list": 500,
        "daily_dict_words": -1, # Fair use handled separately or 500/1000 soft limit
        "weekly_dict_context_words": -1,
        "daily_grammar_analysis": -1,
        "daily_writing_corrections": -1,
        "daily_ai_pronunciation": -1,
        "daily_grammar_ai_exercises": -1,
        "daily_how_to_say": -1,
        "daily_ai_tts": -1
    }
}

# Soft Limits para el Fair Use del plan Premium
FAIR_USE_LIMITS = {
    "daily_dict_words": 1000,
    "daily_ai_pronunciation": 500,
    "daily_grammar_analysis": 500,
    "daily_writing_corrections": 500,
    "daily_grammar_ai_exercises": 500,
    "daily_how_to_say": 500,
    "daily_ai_tts": 400,
}

def get_user_limit(subscription_tier: str, limit_key: str) -> int:
    """Returns the limit for a given tier and key. Applies Fair Use limits for premium if unlimited."""
    tier_limits = SUBSCRIPTION_LIMITS.get(subscription_tier, SUBSCRIPTION_LIMITS["free"])
    limit = tier_limits.get(limit_key, 0)
 
    if limit == -1 and limit_key in FAIR_USE_LIMITS:
        return FAIR_USE_LIMITS[limit_key]
        
    return limit