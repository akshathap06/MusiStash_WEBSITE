"""
TheAudioDB API Service for artist biographies and detailed info
API Documentation: https://www.theaudiodb.com/api_guide.php
"""
import httpx
from typing import Optional, Dict, Any, List
import asyncio

class AudioDBService:
    """Service to interact with TheAudioDB's free API"""
    
    # Free test API key - for production, register at theaudiodb.com
    API_KEY = "2"  # Free test key
    BASE_URL = "https://www.theaudiodb.com/api/v1/json"
    
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=10.0)
    
    async def search_artist(self, artist_name: str) -> Optional[Dict[str, Any]]:
        """Search for an artist and get detailed info including biography"""
        try:
            url = f"{self.BASE_URL}/{self.API_KEY}/search.php"
            response = await self.client.get(url, params={"s": artist_name})
            response.raise_for_status()
            data = response.json()
            
            artists = data.get("artists")
            if artists and len(artists) > 0:
                return artists[0]
            return None
        except Exception as e:
            print(f"AudioDB search error: {e}")
            return None
    
    async def get_discography(self, artist_name: str) -> List[Dict[str, Any]]:
        """Get artist's discography"""
        try:
            url = f"{self.BASE_URL}/{self.API_KEY}/discography.php"
            response = await self.client.get(url, params={"s": artist_name})
            response.raise_for_status()
            data = response.json()
            
            return data.get("album", []) or []
        except Exception as e:
            print(f"AudioDB discography error: {e}")
            return []
    
    async def get_mvids(self, artist_name: str) -> List[Dict[str, Any]]:
        """Get artist's music videos"""
        try:
            url = f"{self.BASE_URL}/{self.API_KEY}/mvid.php"
            response = await self.client.get(url, params={"s": artist_name})
            response.raise_for_status()
            data = response.json()
            
            return data.get("mvids", []) or []
        except Exception as e:
            print(f"AudioDB mvids error: {e}")
            return []
    
    async def get_comprehensive_artist_data(self, artist_name: str) -> Dict[str, Any]:
        """Get comprehensive data for an artist from TheAudioDB"""
        try:
            # Fetch all data in parallel
            artist_info, discography, mvids = await asyncio.gather(
                self.search_artist(artist_name),
                self.get_discography(artist_name),
                self.get_mvids(artist_name),
                return_exceptions=True
            )
            
            # Handle any exceptions
            if isinstance(artist_info, Exception) or artist_info is None:
                return {"error": f"Artist '{artist_name}' not found on TheAudioDB"}
            if isinstance(discography, Exception):
                discography = []
            if isinstance(mvids, Exception):
                mvids = []
            
            # Extract relevant info
            return {
                "source": "audiodb",
                "artist": {
                    "name": artist_info.get("strArtist", artist_name),
                    "formed_year": artist_info.get("intFormedYear"),
                    "born_year": artist_info.get("intBornYear"),
                    "died_year": artist_info.get("intDiedYear"),
                    "genre": artist_info.get("strGenre"),
                    "style": artist_info.get("strStyle"),
                    "mood": artist_info.get("strMood"),
                    "country": artist_info.get("strCountry"),
                    "gender": artist_info.get("strGender"),
                    "members": artist_info.get("intMembers"),
                },
                "biography": {
                    "en": artist_info.get("strBiographyEN", "")[:1000] if artist_info.get("strBiographyEN") else "",
                    "short": (artist_info.get("strBiographyEN", "")[:300] + "...") if artist_info.get("strBiographyEN") and len(artist_info.get("strBiographyEN", "")) > 300 else artist_info.get("strBiographyEN", ""),
                },
                "images": {
                    "thumb": artist_info.get("strArtistThumb"),
                    "logo": artist_info.get("strArtistLogo"),
                    "fanart": artist_info.get("strArtistFanart"),
                    "banner": artist_info.get("strArtistBanner"),
                },
                "social": {
                    "facebook": artist_info.get("strFacebook"),
                    "twitter": artist_info.get("strTwitter"),
                    "website": artist_info.get("strWebsite"),
                    "lastfm": artist_info.get("strLastFMChart"),
                },
                "discography": [
                    {
                        "album": album.get("strAlbum"),
                        "year": album.get("intYearReleased"),
                    }
                    for album in (discography or [])[:15]
                ],
                "music_videos": [
                    {
                        "track": vid.get("strTrack"),
                        "url": vid.get("strMusicVid"),
                    }
                    for vid in (mvids or [])[:5]
                ],
                "stats": {
                    "total_albums": len(discography or []),
                    "total_mvids": len(mvids or []),
                    "career_length": self._calculate_career_length(artist_info),
                }
            }
            
        except Exception as e:
            print(f"AudioDB comprehensive data error: {e}")
            return {"error": str(e)}
    
    def _calculate_career_length(self, artist_info: Dict) -> Optional[int]:
        """Calculate how long the artist has been active"""
        try:
            formed = artist_info.get("intFormedYear") or artist_info.get("intBornYear")
            if formed:
                from datetime import datetime
                current_year = datetime.now().year
                return current_year - int(formed)
        except:
            pass
        return None


# Singleton instance
audiodb_service = AudioDBService()


async def get_audiodb_artist_data(artist_name: str) -> Dict[str, Any]:
    """Convenience function to get artist data from TheAudioDB"""
    return await audiodb_service.get_comprehensive_artist_data(artist_name)
