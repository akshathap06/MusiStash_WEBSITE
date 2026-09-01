
import axios from 'axios';

// Base Spotify service class that uses backend endpoints
class SpotifyBase {
  private backendUrl: string;

  constructor() {
    this.backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
  }

  /**
   * Make a request to the backend Spotify API
   */
  protected async makeSpotifyRequest(endpoint: string, params: Record<string, any> = {}): Promise<any> {
    try {
      const response = await axios({
        method: 'get',
        url: `${this.backendUrl}${endpoint}`,
        params,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Spotify API request failed:', error);
      throw new Error('Failed to fetch data from Spotify');
    }
  }
}

export default SpotifyBase;
