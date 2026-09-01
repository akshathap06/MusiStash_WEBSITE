"""
Deezer API Service for comprehensive artist data
API Documentation: https://developers.deezer.com/api
"""
import httpx
from typing import Optional, Dict, Any, List
import asyncio

class DeezerService:
    """Service to interact with Deezer's free API"""
    
    BASE_URL = "https://api.deezer.com"
    
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=10.0)
    
    async def search_artist(self, artist_name: str) -> Optional[Dict[str, Any]]:
        """Search for an artist by name"""
        try:
            url = f"{self.BASE_URL}/search/artist"
            response = await self.client.get(url, params={"q": artist_name, "limit": 1})
            response.raise_for_status()
            data = response.json()
            
            if data.get("data") and len(data["data"]) > 0:
                return data["data"][0]
            return None
        except Exception as e:
            print(f"Deezer search error: {e}")
            return None
    
    async def get_artist(self, artist_id: int) -> Optional[Dict[str, Any]]:
        """Get detailed artist info by ID"""
        try:
            url = f"{self.BASE_URL}/artist/{artist_id}"
            response = await self.client.get(url)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"Deezer artist error: {e}")
            return None
    
    async def get_artist_top_tracks(self, artist_id: int, limit: int = 10) -> List[Dict[str, Any]]:
        """Get artist's top tracks"""
        try:
            url = f"{self.BASE_URL}/artist/{artist_id}/top"
            response = await self.client.get(url, params={"limit": limit})
            response.raise_for_status()
            data = response.json()
            return data.get("data", [])
        except Exception as e:
            print(f"Deezer top tracks error: {e}")
            return []
    
    async def get_artist_albums(self, artist_id: int, limit: int = 50) -> List[Dict[str, Any]]:
        """Get artist's albums"""
        try:
            url = f"{self.BASE_URL}/artist/{artist_id}/albums"
            response = await self.client.get(url, params={"limit": limit})
            response.raise_for_status()
            data = response.json()
            return data.get("data", [])
        except Exception as e:
            print(f"Deezer albums error: {e}")
            return []
    
    async def get_artist_related(self, artist_id: int, limit: int = 10) -> List[Dict[str, Any]]:
        """Get related artists"""
        try:
            url = f"{self.BASE_URL}/artist/{artist_id}/related"
            response = await self.client.get(url, params={"limit": limit})
            response.raise_for_status()
            data = response.json()
            return data.get("data", [])
        except Exception as e:
            print(f"Deezer related error: {e}")
            return []
    
    async def get_comprehensive_artist_data(self, artist_name: str) -> Dict[str, Any]:
        """Get comprehensive data for an artist from Deezer"""
        try:
            # First search for the artist
            search_result = await self.search_artist(artist_name)
            
            if not search_result:
                return {"error": f"Artist '{artist_name}' not found on Deezer"}
            
            artist_id = search_result.get("id")
            
            # Fetch all data in parallel
            artist_info, top_tracks, albums, related = await asyncio.gather(
                self.get_artist(artist_id),
                self.get_artist_top_tracks(artist_id, 5),
                self.get_artist_albums(artist_id, 20),
                self.get_artist_related(artist_id, 5),
                return_exceptions=True
            )
            
            # Handle any exceptions
            if isinstance(artist_info, Exception):
                artist_info = search_result
            if isinstance(top_tracks, Exception):
                top_tracks = []
            if isinstance(albums, Exception):
                albums = []
            if isinstance(related, Exception):
                related = []
            
            return {
                "source": "deezer",
                "artist": {
                    "id": artist_id,
                    "name": artist_info.get("name", artist_name),
                    "fans": artist_info.get("nb_fan", 0),
                    "picture": artist_info.get("picture_xl") or artist_info.get("picture_big") or artist_info.get("picture_medium"),
                    "link": artist_info.get("link", ""),
                },
                "top_tracks": [
                    {
                        "title": track.get("title"),
                        "duration": track.get("duration"),
                        "rank": track.get("rank"),
                        "preview_url": track.get("preview"),
                    }
                    for track in top_tracks[:5]
                ],
                "albums": [
                    {
                        "title": album.get("title"),
                        "release_date": album.get("release_date"),
                        "cover": album.get("cover_medium"),
                        "record_type": album.get("record_type"),
                    }
                    for album in albums[:10]
                ],
                "related_artists": [
                    {
                        "name": artist.get("name"),
                        "fans": artist.get("nb_fan", 0),
                        "picture": artist.get("picture_medium"),
                    }
                    for artist in related[:5]
                ],
                "stats": {
                    "total_fans": artist_info.get("nb_fan", 0),
                    "total_albums": artist_info.get("nb_album", len(albums)),
                    "total_tracks": len(top_tracks),
                }
            }
            
        except Exception as e:
            print(f"Deezer comprehensive data error: {e}")
            return {"error": str(e)}


# Singleton instance
deezer_service = DeezerService()


async def get_deezer_artist_data(artist_name: str) -> Dict[str, Any]:
    """Convenience function to get artist data from Deezer"""
    return await deezer_service.get_comprehensive_artist_data(artist_name)
