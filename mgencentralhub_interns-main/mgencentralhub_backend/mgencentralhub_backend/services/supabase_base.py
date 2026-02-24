import requests
from django.conf import settings

DEFAULT_TIMEOUT = 30


def _get_base_url() -> str:
    base_url = getattr(settings, "SUPABASE_URL", "").rstrip("/")
    if not base_url:
        raise ValueError("SUPABASE_URL is not configured")
    return base_url


def _get_headers() -> dict:
    service_key = getattr(settings, "SUPABASE_SERVICE_KEY", "").strip()
    if not service_key:
        raise ValueError("SUPABASE_SERVICE_KEY is not configured")
    return {
        "Authorization": f"Bearer {service_key}",
        "apikey": service_key,
    }


def upload_object(bucket: str, object_path: str, file_obj) -> None:
    """
    Upload a file-like object to a Supabase storage bucket.
    """
    url = f"{_get_base_url()}/storage/v1/object/{bucket}/{object_path}"
    headers = _get_headers()
    headers.update({
        "Content-Type": getattr(file_obj, "content_type", "application/octet-stream"),
        "x-upsert": "true",
    })

    response = requests.post(
        url,
        headers=headers,
        data=file_obj.read(),
        timeout=DEFAULT_TIMEOUT,
    )

    if response.status_code not in (200, 201):
        raise RuntimeError(
            f"Supabase upload failed: {response.status_code} {response.text}"
        )


def delete_object(bucket: str, object_path: str) -> bool:
    """
    Delete an object from a Supabase storage bucket.
    """
    url = f"{_get_base_url()}/storage/v1/object/{bucket}/{object_path}"
    response = requests.delete(
        url,
        headers=_get_headers(),
        timeout=DEFAULT_TIMEOUT,
    )
    return response.status_code in (200, 204)


def get_public_url(bucket: str, object_path: str) -> str:
    """
    Build a public URL for an object in Supabase storage.
    """
    return f"{_get_base_url()}/storage/v1/object/public/{bucket}/{object_path}"
