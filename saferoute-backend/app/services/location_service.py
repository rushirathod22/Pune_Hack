import httpx
from typing import Optional, Dict
from app.config import settings

# Memory cache for reverse geocoding to prevent excessive Nominatim calls
_GEOCODE_CACHE: Dict[str, str] = {}

class LocationService:
    @staticmethod
    async def reverse_geocode(lat: float, lng: float) -> str:
        """
        Queries Nominatim for human-readable reverse address with caching.
        Complies with Nominatim usage policy by providing User-Agent.
        """
        cache_key = f"{round(lat, 4)},{round(lng, 4)}"
        if cache_key in _GEOCODE_CACHE:
            return _GEOCODE_CACHE[cache_key]
            
        url = "https://nominatim.openstreetmap.org/reverse"
        headers = {
            "User-Agent": settings.NOMINATIM_USER_AGENT,
            "Accept": "application/json"
        }
        params = {
            "lat": lat,
            "lon": lng,
            "format": "jsonv2",
            "zoom": 18,
            "addressdetails": 1
        }
        
        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                res = await client.get(url, params=params, headers=headers)
                if res.status_code == 200:
                    data = res.json()
                    display_name = data.get("display_name", f"Location at {round(lat, 4)}, {round(lng, 4)}")
                    _GEOCODE_CACHE[cache_key] = display_name
                    return display_name
        except Exception:
            pass
            
        fallback = f"Coordinates: {round(lat, 4)}° N, {round(lng, 4)}° E"
        _GEOCODE_CACHE[cache_key] = fallback
        return fallback
