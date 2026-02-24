import os
import uuid
import mimetypes
import urllib.parse
from django.conf import settings

from mgencentralhub_backend.services.supabase_base import (
    upload_object,
    delete_object,
    get_public_url,
)


def _get_bucket() -> str:
    bucket = getattr(settings, "SUPABASE_STORAGE_BUCKET", "").strip()
    if not bucket:
        raise ValueError("SUPABASE_STORAGE_BUCKET is not configured")
    return bucket


def _build_object_path(file_obj, user) -> str:
    filename = getattr(file_obj, "name", "") or "profile"
    ext = os.path.splitext(filename)[1]
    if not ext:
        ext = mimetypes.guess_extension(
            getattr(file_obj, "content_type", "")
        ) or ""

    identifier = (
        getattr(user, "employee_id", None)
        or getattr(user, "client_id", None)
        or str(getattr(user, "id", "unknown"))
    )

    folder = "employees" if hasattr(user, "employee_id") else "clients"

    return f"profile_pictures/{folder}/{identifier}/{uuid.uuid4().hex}{ext}"


def upload_profile_picture(file_obj, user):
    bucket = _get_bucket()
    object_path = _build_object_path(file_obj, user)

    upload_object(bucket, object_path, file_obj)

    return get_public_url(bucket, object_path), object_path


def delete_file(object_path: str) -> bool:
    return delete_object(_get_bucket(), object_path)


def get_object_path_from_url(file_url: str) -> str | None:
    if not file_url:
        return None

    bucket = _get_bucket()
    public_prefix = f"/storage/v1/object/public/{bucket}/"

    parsed = urllib.parse.urlparse(file_url)

    if parsed.path.startswith(public_prefix):
        return parsed.path[len(public_prefix):]

    return None


def delete_file_by_url(file_url: str) -> bool:
    object_path = get_object_path_from_url(file_url)
    if not object_path:
        return False
    return delete_file(object_path)
