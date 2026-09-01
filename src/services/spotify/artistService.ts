
import SpotifyBase from './spotifyBase';
import { SpotifyArtist, SpotifyTrack, SpotifyAlbum, SpotifyArtistData } from './spotifyTypes';

class SpotifyArtistService extends SpotifyBase {
  /**
   * Search for an artist by name
   */
  async searchArtist(name: string): Promise<SpotifyArtist | null> {
    try {
      const result = await this.makeSpotifyRequest('/api/spotify/search-artist', { artist_name: name });
      
      if (result.success && result.artist) {
        return result.artist;
      }
      
      return null;
    } catch (error) {
      console.error('Error searching Spotify artist:', error);
      return null;
    }
  }

  /**
   * Get an artist by Spotify ID
   */
  async getArtist(id: string): Promise<SpotifyArtist | null> {
    try {
      const result = await this.makeSpotifyRequest(`/api/spotify/artist/${id}`);
      
      if (result.success && result.artist) {
        return result.artist;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching Spotify artist:', error);
      return null;
    }
  }

  /**
   * Get top tracks for an artist
   */
  async getArtistTopTracks(id: string, market = 'US'): Promise<SpotifyTrack[] | null> {
    try {
      const result = await this.makeSpotifyRequest(`/api/spotify/artist/${id}/top-tracks`, { market });
      
      if (result.success && result.tracks) {
        return result.tracks;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching artist top tracks:', error);
      return null;
    }
  }

  /**
   * Get albums for an artist
   */
  async getArtistAlbums(id: string, limit = 10): Promise<SpotifyAlbum[] | null> {
    try {
      const result = await this.makeSpotifyRequest(`/api/spotify/artist/${id}/albums`, { limit });
      
      if (result.success && result.albums) {
        return result.albums;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching artist albums:', error);
      return null;
    }
  }
}

export default SpotifyArtistService;
