"""
Last.fm API Service
Provides similar artist discovery and music intelligence using Last.fm's extensive database
"""

import os
import httpx
import asyncio
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class LastFmService:
    """
    Last.fm API integration for finding similar artists and music intelligence
    """
    
    def __init__(self):
        self.api_key = os.getenv("LASTFM_API_KEY", "daf2e5d3b997aff71a7f11bb4d0b6715")
        self.base_url = "https://ws.audioscrobbler.com/2.0/"
        self.available = bool(self.api_key)
        
        if self.available:
            print("✅ Last.fm Service initialized")
        else:
            print("⚠️ LASTFM_API_KEY not found")
    
    async def get_similar_artists(self, artist_name: str, limit: int = 10) -> Dict[str, Any]:
        """
        Get similar artists using Last.fm's artist.getSimilar endpoint
        Returns artists with match scores (0-1 scale)
        """
        if not self.available:
            return {"error": "Last.fm API not available", "similar_artists": []}
        
        try:
            params = {
                "method": "artist.getSimilar",
                "artist": artist_name,
                "api_key": self.api_key,
                "format": "json",
                "limit": limit
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(self.base_url, params=params, timeout=15.0)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if "similarartists" in data and "artist" in data["similarartists"]:
                        similar = []
                        for artist in data["similarartists"]["artist"]:
                            similar.append({
                                "name": artist.get("name", ""),
                                "match_score": float(artist.get("match", 0)),  # 0-1 scale
                                "url": artist.get("url", ""),
                                "mbid": artist.get("mbid", ""),
                                "image": self._get_best_image(artist.get("image", []))
                            })
                        
                        return {
                            "query_artist": artist_name,
                            "similar_artists": similar,
                            "count": len(similar),
                            "source": "lastfm"
                        }
                    elif "error" in data:
                        return {
                            "error": data.get("message", "Artist not found"),
                            "similar_artists": []
                        }
                    
                return {"error": f"API returned status {response.status_code}", "similar_artists": []}
                
        except Exception as e:
            print(f"❌ Last.fm getSimilar error: {e}")
            return {"error": str(e), "similar_artists": []}
    
    async def get_artist_info(self, artist_name: str) -> Dict[str, Any]:
        """
        Get detailed artist information from Last.fm
        """
        if not self.available:
            return {"error": "Last.fm API not available"}
        
        try:
            params = {
                "method": "artist.getInfo",
                "artist": artist_name,
                "api_key": self.api_key,
                "format": "json"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(self.base_url, params=params, timeout=15.0)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if "artist" in data:
                        artist = data["artist"]
                        return {
                            "name": artist.get("name", ""),
                            "mbid": artist.get("mbid", ""),
                            "url": artist.get("url", ""),
                            "listeners": int(artist.get("stats", {}).get("listeners", 0)),
                            "playcount": int(artist.get("stats", {}).get("playcount", 0)),
                            "tags": [tag["name"] for tag in artist.get("tags", {}).get("tag", [])],
                            "bio_summary": artist.get("bio", {}).get("summary", ""),
                            "similar": [s["name"] for s in artist.get("similar", {}).get("artist", [])],
                            "image": self._get_best_image(artist.get("image", []))
                        }
                    
                return {"error": "Artist not found"}
                
        except Exception as e:
            print(f"❌ Last.fm getInfo error: {e}")
            return {"error": str(e)}
    
    async def get_artist_top_tracks(self, artist_name: str, limit: int = 5) -> Dict[str, Any]:
        """
        Get an artist's top tracks from Last.fm
        """
        if not self.available:
            return {"error": "Last.fm API not available", "tracks": []}
        
        try:
            params = {
                "method": "artist.getTopTracks",
                "artist": artist_name,
                "api_key": self.api_key,
                "format": "json",
                "limit": limit
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(self.base_url, params=params, timeout=15.0)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if "toptracks" in data and "track" in data["toptracks"]:
                        tracks = []
                        for track in data["toptracks"]["track"]:
                            tracks.append({
                                "name": track.get("name", ""),
                                "playcount": int(track.get("playcount", 0)),
                                "listeners": int(track.get("listeners", 0)),
                                "url": track.get("url", "")
                            })
                        return {"tracks": tracks, "artist": artist_name}
                    
                return {"error": "No tracks found", "tracks": []}
                
        except Exception as e:
            print(f"❌ Last.fm getTopTracks error: {e}")
            return {"error": str(e), "tracks": []}
    
    async def get_artist_tags(self, artist_name: str) -> Dict[str, Any]:
        """
        Get tags/genres for an artist from Last.fm
        """
        if not self.available:
            return {"error": "Last.fm API not available", "tags": []}
        
        try:
            params = {
                "method": "artist.getTopTags",
                "artist": artist_name,
                "api_key": self.api_key,
                "format": "json"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(self.base_url, params=params, timeout=15.0)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if "toptags" in data and "tag" in data["toptags"]:
                        tags = []
                        for tag in data["toptags"]["tag"]:
                            tags.append({
                                "name": tag.get("name", ""),
                                "count": int(tag.get("count", 0)),
                                "url": tag.get("url", "")
                            })
                        return {"tags": tags, "artist": artist_name}
                    
                return {"error": "No tags found", "tags": []}
                
        except Exception as e:
            print(f"❌ Last.fm getTopTags error: {e}")
            return {"error": str(e), "tags": []}
    
    async def get_comprehensive_artist_data(self, artist_name: str) -> Dict[str, Any]:
        """
        Get comprehensive artist data including similar artists, info, tags, and top tracks
        """
        try:
            # Run all requests in parallel for speed
            results = await asyncio.gather(
                self.get_artist_info(artist_name),
                self.get_similar_artists(artist_name, limit=15),
                self.get_artist_tags(artist_name),
                self.get_artist_top_tracks(artist_name, limit=5),
                return_exceptions=True
            )
            
            artist_info = results[0] if not isinstance(results[0], Exception) else {}
            similar_artists = results[1] if not isinstance(results[1], Exception) else {"similar_artists": []}
            tags = results[2] if not isinstance(results[2], Exception) else {"tags": []}
            top_tracks = results[3] if not isinstance(results[3], Exception) else {"tracks": []}
            
            return {
                "artist_name": artist_name,
                "info": artist_info,
                "similar_artists": similar_artists.get("similar_artists", []),
                "tags": tags.get("tags", []),
                "top_tracks": top_tracks.get("tracks", []),
                "listeners": artist_info.get("listeners", 0),
                "playcount": artist_info.get("playcount", 0)
            }
            
        except Exception as e:
            print(f"❌ Last.fm comprehensive data error: {e}")
            return {"error": str(e), "artist_name": artist_name}
    
    def _get_best_image(self, images: List[Dict]) -> str:
        """Get the best quality image URL from Last.fm image array"""
        if not images:
            return ""
        
        # Prefer larger images (last in the list is usually largest)
        for size in ["extralarge", "large", "medium", "small"]:
            for img in images:
                if img.get("size") == size and img.get("#text"):
                    return img["#text"]
        
        # Fallback to any image
        for img in images:
            if img.get("#text"):
                return img["#text"]
        
        return ""


# Global instance
lastfm_service = LastFmService()


async def find_best_similar_artist(
    artist_name: str,
    spotify_genres: List[str] = None,
    spotify_popularity: int = 50
) -> Dict[str, Any]:
    """
    Find the most similar artist using Last.fm data and calculate resonance score
    
    This improved algorithm:
    1. Gets similar artists from Last.fm with match scores
    2. Cross-references with Spotify genres
    3. Calculates a resonance score predicting commercial success
    """
    try:
        # Get Last.fm similar artists
        lastfm_data = await lastfm_service.get_comprehensive_artist_data(artist_name)
        
        if "error" in lastfm_data and not lastfm_data.get("similar_artists"):
            return {
                "error": lastfm_data.get("error"),
                "best_match": None,
                "resonance_score": 0,
                "all_similar": []
            }
        
        similar_artists = lastfm_data.get("similar_artists", [])
        input_tags = [t["name"].lower() for t in lastfm_data.get("tags", [])]
        input_listeners = lastfm_data.get("listeners", 0)
        
        if not similar_artists:
            return {
                "error": "No similar artists found",
                "best_match": None,
                "resonance_score": 0,
                "all_similar": []
            }
        
        # Score and rank similar artists
        scored_artists = []
        for artist in similar_artists:
            match_score = artist.get("match_score", 0)
            
            # Get additional data for the similar artist
            similar_info = await lastfm_service.get_artist_info(artist["name"])
            similar_tags_data = await lastfm_service.get_artist_tags(artist["name"])
            
            similar_listeners = similar_info.get("listeners", 0) if isinstance(similar_info, dict) else 0
            similar_tags = [t["name"].lower() for t in similar_tags_data.get("tags", [])] if isinstance(similar_tags_data, dict) else []
            
            # Calculate tag overlap
            if input_tags and similar_tags:
                tag_overlap = len(set(input_tags[:10]) & set(similar_tags[:10])) / max(len(input_tags[:10]), 1)
            else:
                tag_overlap = 0.5  # Default if no tags
            
            # Calculate commercial success indicator based on similar artist's listeners
            if similar_listeners > 0:
                # Normalize listeners to a 0-1 scale (log scale for better distribution)
                import math
                listener_score = min(1.0, math.log10(similar_listeners + 1) / 8)  # 8 = log10(100M)
            else:
                listener_score = 0.3
            
            # Combined score
            combined_score = (
                match_score * 0.4 +  # Last.fm similarity
                tag_overlap * 0.3 +   # Genre/tag overlap
                listener_score * 0.3  # Commercial success of similar artist
            )
            
            scored_artists.append({
                "name": artist["name"],
                "match_score": match_score,
                "tag_overlap": tag_overlap,
                "listener_score": listener_score,
                "combined_score": combined_score,
                "listeners": similar_listeners,
                "tags": similar_tags[:5],
                "image": artist.get("image", ""),
                "url": artist.get("url", "")
            })
        
        # Sort by combined score
        scored_artists.sort(key=lambda x: x["combined_score"], reverse=True)
        
        best_match = scored_artists[0] if scored_artists else None
        
        # Calculate resonance score (0-100)
        # This predicts commercial success potential based on similarity to successful artists
        if best_match:
            resonance_score = calculate_resonance_from_similarity(
                best_match=best_match,
                input_listeners=input_listeners,
                input_tags=input_tags,
                all_similar=scored_artists[:5]
            )
        else:
            resonance_score = 50  # Default
        
        return {
            "best_match": best_match,
            "resonance_score": resonance_score,
            "all_similar": scored_artists[:10],
            "input_artist": {
                "name": artist_name,
                "listeners": input_listeners,
                "tags": input_tags[:10]
            }
        }
        
    except Exception as e:
        print(f"❌ Error finding similar artist: {e}")
        return {
            "error": str(e),
            "best_match": None,
            "resonance_score": 0,
            "all_similar": []
        }


def calculate_resonance_from_similarity(
    best_match: Dict[str, Any],
    input_listeners: int,
    input_tags: List[str],
    all_similar: List[Dict[str, Any]]
) -> float:
    """
    Calculate resonance score (0-100) predicting commercial success
    
    The resonance score answers: "How likely is this artist to achieve commercial success,
    based on their similarity to already successful artists?"
    
    Factors:
    1. Similarity strength to successful artists (40%)
    2. Market size of similar artist's genre (25%)
    3. Growth potential (comparing input vs similar artist listeners) (20%)
    4. Genre market saturation (15%)
    """
    import math
    
    # Factor 1: Similarity strength (0-40 points)
    match_score = best_match.get("match_score", 0)
    similarity_points = match_score * 40
    
    # Factor 2: Market size of similar artist's audience (0-25 points)
    similar_listeners = best_match.get("listeners", 0)
    if similar_listeners > 10_000_000:  # 10M+
        market_points = 25
    elif similar_listeners > 1_000_000:  # 1M+
        market_points = 20
    elif similar_listeners > 100_000:  # 100K+
        market_points = 15
    elif similar_listeners > 10_000:  # 10K+
        market_points = 10
    else:
        market_points = 5
    
    # Factor 3: Growth potential (0-20 points)
    # If input artist has fewer listeners than similar artist, there's room to grow
    if input_listeners > 0 and similar_listeners > 0:
        growth_ratio = similar_listeners / input_listeners
        if growth_ratio > 100:  # Huge growth potential
            growth_points = 20
        elif growth_ratio > 10:
            growth_points = 15
        elif growth_ratio > 2:
            growth_points = 10
        else:
            growth_points = 5  # Already close to similar artist
    else:
        growth_points = 10  # Default
    
    # Factor 4: Genre diversity/saturation (0-15 points)
    # More unique tag combinations = less competition
    tag_overlap = best_match.get("tag_overlap", 0.5)
    if tag_overlap > 0.7:  # Very similar genre = more competition
        genre_points = 10
    elif tag_overlap > 0.4:  # Moderate similarity = good balance
        genre_points = 15
    else:  # Very different = unique but risky
        genre_points = 8
    
    # Calculate total resonance score
    resonance_score = similarity_points + market_points + growth_points + genre_points
    
    # Apply confidence modifier based on number of similar artists found
    if len(all_similar) < 3:
        resonance_score *= 0.8  # Lower confidence with few data points
    
    return min(100, max(0, round(resonance_score, 1)))


def get_resonance_interpretation(score: float, best_match: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generate human-readable interpretation of the resonance score
    """
    if score >= 80:
        level = "Exceptional"
        description = f"Very high commercial success potential. Strong similarity to {best_match['name']} suggests significant market opportunity."
        recommendation = "Pursue aggressive marketing and playlist pitching strategies."
    elif score >= 65:
        level = "Strong"
        description = f"Good commercial potential based on similarity to {best_match['name']}. Market conditions are favorable."
        recommendation = "Focus on building audience in the established genre space."
    elif score >= 50:
        level = "Moderate"
        description = f"Moderate commercial potential. Some similarity to {best_match['name']} but room for differentiation."
        recommendation = "Consider developing a more unique sound while maintaining genre appeal."
    elif score >= 35:
        level = "Limited"
        description = f"Limited commercial indicators. Low similarity to established successful artists."
        recommendation = "Focus on niche audience building before mass market appeal."
    else:
        level = "Emerging"
        description = "Unique sound with limited commercial precedent. High risk, high potential reward."
        recommendation = "Build grassroots following and focus on live performance."
    
    return {
        "level": level,
        "score": score,
        "description": description,
        "recommendation": recommendation,
        "benchmark_artist": best_match.get("name", "Unknown"),
        "benchmark_listeners": best_match.get("listeners", 0),
        "match_strength": f"{best_match.get('match_score', 0) * 100:.1f}%"
    }
