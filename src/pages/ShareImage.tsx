import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { artistProfileService } from '@/services/artistProfileService';

interface ShareImageProps {
  artistId: string;
}

const ShareImage: React.FC<ShareImageProps> = ({ artistId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [artist, setArtist] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const loadArtist = async () => {
      try {
        const profile = await artistProfileService.getProfileById(artistId);
        setArtist(profile);
      } catch (error) {
        console.error('Error loading artist:', error);
      } finally {
        setLoading(false);
      }
    };

    loadArtist();
  }, [artistId]);

  useEffect(() => {
    if (!artist || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size for Instagram story (1080x1920)
    canvas.width = 1080;
    canvas.height = 1920;

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(0.5, '#16213e');
    gradient.addColorStop(1, '#0f3460');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add MusiStash logo
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MusiStash', canvas.width / 2, 100);

    // Add artist name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(artist.artist_name || 'Artist', canvas.width / 2, 300);

    // Add band info if it's a band
    if (artist.is_band && artist.band_type) {
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '36px Arial';
      ctx.fillText(artist.band_type, canvas.width / 2, 400);
    }

    // Add stats
    const stats = [
      { label: 'Followers', value: artist.monthly_listeners || '0' },
      { label: 'Streams', value: artist.total_streams || '0' },
      { label: 'Success Rate', value: `${artist.success_rate || 75}%` }
    ];

    stats.forEach((stat, index) => {
      const x = (canvas.width / 3) * (index + 1);
      const y = 600;

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(stat.value, x, y);

      ctx.fillStyle = '#9ca3af';
      ctx.font = '24px Arial';
      ctx.fillText(stat.label, x, y + 40);
    });

    // Add genres
    if (artist.genre && artist.genre.length > 0) {
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '32px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(artist.genre.slice(0, 3).join(' • '), canvas.width / 2, 800);
    }

    // Add call to action
    ctx.fillStyle = '#ffffff';
    ctx.font = '28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Discover on MusiStash', canvas.width / 2, 1000);

    // Add QR code or URL
    ctx.fillStyle = '#8b5cf6';
    ctx.font = '24px Arial';
    ctx.fillText('musistash.com', canvas.width / 2, 1100);

  }, [artist]);

  const downloadImage = () => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `${artist?.artist_name || 'artist'}-musistash.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const shareToInstagram = () => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'musistash-share.png', { type: 'image/png' });
        
        if (navigator.share) {
          navigator.share({
            title: `${artist?.artist_name || 'Artist'} on MusiStash`,
            text: `Check out ${artist?.artist_name || 'this artist'} on MusiStash!`,
            url: window.location.origin + `/artist/${artistId}`,
            files: [file]
          });
        } else {
          // Fallback for browsers that don't support Web Share API
          downloadImage();
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Share {artist?.artist_name}</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <canvas 
            ref={canvasRef}
            className="w-full max-w-md mx-auto border border-gray-600 rounded-lg"
            style={{ aspectRatio: '9/16' }}
          />
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={downloadImage}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Download Image
          </button>
          
          <button
            onClick={shareToInstagram}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Share to Instagram
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareImage; 