def get_client_ip(request):
    """
    Get real client IP (Render / proxy safe)
    """
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")

    if x_forwarded_for:
        # First IP in list is real client
        return x_forwarded_for.split(",")[0].strip()

    return request.META.get("REMOTE_ADDR")

import requests

def get_ip_location(ip):
    try:
        response = requests.get(
            f"https://ipapi.co/{ip}/json/",
            timeout=3
        )
        data = response.json()

        return data.get("country_name"), data.get("city")
    except Exception:
        return None, None

