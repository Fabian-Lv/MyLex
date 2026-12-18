from types import SimpleNamespace
from unittest.mock import MagicMock

from app.services.core.storage_service import StorageService


def test_storage_service_local_mode(tmp_path, monkeypatch):
    monkeypatch.setattr("app.services.core.storage_service.DATA_DIR", str(tmp_path))
    monkeypatch.setattr(
        "app.services.core.storage_service.settings",
        SimpleNamespace(
            ENVIRONMENT="local",
            ASSETS_CDN_URL=None,
            AWS_S3_BUCKET=None,
            AWS_REGION=None,
            AWS_ACCESS_KEY_ID=None,
            AWS_SECRET_ACCESS_KEY=None,
        ),
    )

    svc = StorageService()
    key = "exam_audio/en/listening_part1/ex_1/master.mp3"
    assert svc.exists(key) is False

    url = svc.upload_bytes(key, b"fake-mp3-bytes")
    assert url == f"/static/{key}"
    assert svc.exists(key) is True

    listed = svc.list_files("exam_audio/en/listening_part1/ex_1", suffix=".mp3")
    assert listed == [key]


def test_storage_service_production_mode(monkeypatch):
    monkeypatch.setattr(
        "app.services.core.storage_service.settings",
        SimpleNamespace(
            ENVIRONMENT="production",
            ASSETS_CDN_URL="https://d12345.cloudfront.net",
            AWS_S3_BUCKET="mylex-assets-prod",
            AWS_REGION="eu-west-1",
            AWS_ACCESS_KEY_ID="ak",
            AWS_SECRET_ACCESS_KEY="sk",
        ),
    )

    mock_s3 = MagicMock()
    mock_paginator = MagicMock()
    mock_paginator.paginate.return_value = [
        {
            "Contents": [
                {"Key": "theory_audio/en/verb_tenses/seg_2.mp3"},
                {"Key": "theory_audio/en/verb_tenses/seg_1.mp3"},
                {"Key": "theory_audio/en/verb_tenses/notes.txt"},
            ]
        }
    ]
    mock_s3.get_paginator.return_value = mock_paginator

    svc = StorageService()
    svc._s3_client = mock_s3

    key = "exam_audio/en/listening_part2/ex_9/master.mp3"
    url = svc.upload_bytes(key, b"mp3-data")
    assert url == f"https://d12345.cloudfront.net/{key}"
    mock_s3.put_object.assert_called_once_with(
        Bucket="mylex-assets-prod",
        Key=key,
        Body=b"mp3-data",
        ContentType="audio/mpeg",
    )

    assert svc.exists(key) is True
    mock_s3.head_object.assert_called_once_with(Bucket="mylex-assets-prod", Key=key)

    listed = svc.list_files("theory_audio/en/verb_tenses", suffix=".mp3", use_cache=True)
    assert listed == [
        "theory_audio/en/verb_tenses/seg_1.mp3",
        "theory_audio/en/verb_tenses/seg_2.mp3",
    ]
    # Second call uses in-memory cache
    listed_cached = svc.list_files("theory_audio/en/verb_tenses", suffix=".mp3", use_cache=True)
    assert listed_cached == listed
    assert mock_s3.get_paginator.call_count == 1
