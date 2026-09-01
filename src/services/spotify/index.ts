
export * from './spotifyTypes';

// Create and export a new instance of SpotifyService
import SpotifyService from './spotifyService';
const spotifyService = new SpotifyService();
export { spotifyService };
export default spotifyService;
