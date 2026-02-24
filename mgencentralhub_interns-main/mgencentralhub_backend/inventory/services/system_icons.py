import os
import uuid
import mimetypes
from django.conf import settings

from mgencentralhub_backend.services.supabase_base import upload_object, delete_object, get_public_url



def _build_system_icon_path(file_obj, system) -> str:
    filename = getattr(file_obj, "name", "") or "icon"
    ext = os.path.splitext(filename)[1]
    if not ext:
        ext = mimetypes.guess_extension(
            getattr(file_obj, "content_type", "")
        ) or ".png"

    if not system.id:
        raise ValueError("System must be saved before uploading an icon")

    return f"systems/{system.id}/{uuid.uuid4().hex}{ext}"


def upload_system_icon(file_obj, system):
    bucket = settings.SUPABASE_SYSTEM_ICON_BUCKET
    object_path = _build_system_icon_path(file_obj, system)

    upload_object(bucket, object_path, file_obj)

    return get_public_url(bucket, object_path), object_path


def delete_system_icon(object_path: str) -> bool:
    return delete_object(settings.SUPABASE_SYSTEM_ICON_BUCKET, object_path)
