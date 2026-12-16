import pytest
from datetime import datetime, timezone, timedelta
from unittest.mock import MagicMock
from app.models.word_stats import WordStats, GrammarTrap, UserTrapStats, ErrorLog
from app.repositories.word_stats_repository import WordStatsRepository, BUCKET_UNUSED, BUCKET_NOT_RECENT, BUCKET_HIGH_ERROR


def test_bucket_ratios_total_100():
    """Ensure algorithm constants sum to 1.0 (100%)."""
    assert BUCKET_UNUSED + BUCKET_NOT_RECENT + BUCKET_HIGH_ERROR == pytest.approx(1.0)


def test_upsert_word_stats_new_word(db_session=None):
    """Test creating word stats on first test."""
    mock_db = MagicMock()
    mock_db.query().filter().first.return_value = None

    repo = WordStatsRepository(mock_db)
    stats = repo.upsert_word_stats(user_id="user_123", word_id=1, is_correct=False)

    assert stats.times_tested == 1
    assert stats.times_failed == 1
    assert stats.error_rate == 1.0
    assert stats.consecutive_correct == 0
    assert mock_db.add.called


def test_upsert_word_stats_consecutive_correct():
    """Test error rate and consecutive counter updates on success."""
    existing_stats = WordStats(
        id=1,
        user_id="user_123",
        word_id=1,
        times_tested=4,
        times_failed=2,
        error_rate=0.5,
        consecutive_correct=0,
    )
    mock_db = MagicMock()
    mock_db.query().filter().first.return_value = existing_stats

    repo = WordStatsRepository(mock_db)
    stats = repo.upsert_word_stats(user_id="user_123", word_id=1, is_correct=True)

    assert stats.times_tested == 5
    assert stats.times_failed == 2
    assert stats.error_rate == 0.4  # 2 / 5
    assert stats.consecutive_correct == 1

