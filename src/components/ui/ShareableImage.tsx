import React, { useEffect, useRef, useState } from 'react';
import { Share2, Download, Instagram } from 'lucide-react';

interface ShareableImageProps {
  artist: any;
  onShare?: () => void;
  onDownload?: () => void;
}

const ShareableImage: React.FC<ShareableImageProps> = ({ 
  artist, 
  onShare, 
  onDownload 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageData, setImageData] = useState<string>('');

  useEffect(() => {
    if (!artist || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Instagram story dimensions (9:16 aspect ratio)
    canvas.width = 1080;
    canvas.height = 1920;

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0f172a'); // slate-900
    gradient.addColorStop(0.3, '#1e293b'); // slate-800
    gradient.addColorStop(0.7, '#334155'); // slate-700
    gradient.addColorStop(1, '#475569'); // slate-600
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add subtle pattern overlay
    ctx.fillStyle = 'rgba(139, 92, 246, 0.1)'; // purple with opacity
    for (let i = 0; i < canvas.width; i += 100) {
      for (let j = 0; j < canvas.height; j += 100) {
        ctx.fillRect(i, j, 50, 50);
      }
    }

    // Add MusiStash branding
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MusiStash', canvas.width / 2, 80);

    // Add artist profile image placeholder
    const imageSize = 200;
    const imageX = (canvas.width - imageSize) / 2;
    const imageY = 120;
    
    // Create circular profile image background
    ctx.beginPath();
    ctx.arc(imageX + imageSize/2, imageY + imageSize/2, imageSize/2, 0, 2 * Math.PI);
    ctx.fillStyle = '#8b5cf6'; // purple
    ctx.fill();
    
    // Add artist initial or icon
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(
      (artist.artist_name || 'A').charAt(0).toUpperCase(), 
      imageX + imageSize/2, 
      imageY + imageSize/2 + 25
    );

    // Add artist name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(artist.artist_name || 'Artist', canvas.width / 2, imageY + imageSize + 100);

    // Add band info if it's a band
    if (artist.is_band && artist.band_type) {
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '32px Arial';
      ctx.fillText(artist.band_type, canvas.width / 2, imageY + imageSize + 150);
    }

    // Add stats in a grid
    const stats = [
      { 
        label: 'Followers', 
        value: artist.monthly_listeners ? formatLargeNumber(artist.monthly_listeners) : '0',
        color: '#3b82f6' // blue
      },
      { 
        label: 'Streams', 
        value: artist.total_streams ? formatLargeNumber(artist.total_streams) : '0',
        color: '#10b981' // emerald
      },
      { 
        label: 'Success', 
        value: `${artist.success_rate || 75}%`,
        color: '#f59e0b' // amber
      }
    ];

    const statWidth = canvas.width / 3;
    stats.forEach((stat, index) => {
      const x = statWidth * index + statWidth / 2;
      const y = imageY + imageSize + 250;

      // Draw stat background
      ctx.fillStyle = stat.color + '20'; // color with opacity
      ctx.fillRect(statWidth * index + 20, y - 60, statWidth - 40, 120);

      // Draw stat value
      ctx.fillStyle = stat.color;
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(stat.value, x, y);

      // Draw stat label
      ctx.fillStyle = '#9ca3af';
      ctx.font = '24px Arial';
      ctx.fillText(stat.label, x, y + 40);
    });

    // Add genres
    if (artist.genre && artist.genre.length > 0) {
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '28px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(artist.genre.slice(0, 3).join(' • '), canvas.width / 2, imageY + imageSize + 400);
    }

    // Add bio snippet
    if (artist.bio) {
      ctx.fillStyle = '#d1d5db';
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      
      const words = artist.bio.split(' ');
      let line = '';
      let y = imageY + imageSize + 500;
      
      for (let word of words) {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > canvas.width - 100) {
          ctx.fillText(line, canvas.width / 2, y);
          line = word + ' ';
          y += 30;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, canvas.width / 2, y);
    }

    // Add call to action
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Discover on MusiStash', canvas.width / 2, canvas.height - 200);

    // Add URL
    ctx.fillStyle = '#8b5cf6';
    ctx.font = '24px Arial';
    ctx.fillText('musistash.com', canvas.width / 2, canvas.height - 150);

    // Add QR code placeholder
    const qrSize = 120;
    const qrX = (canvas.width - qrSize) / 2;
    const qrY = canvas.height - 120;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    
    ctx.fillStyle = '#000000';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('QR Code', qrX + qrSize/2, qrY + qrSize/2 + 5);

    // Convert to data URL
    setImageData(canvas.toDataURL('image/png', 0.9));
  }, [artist]);

  const handleDownload = () => {
    if (!imageData) return;
    
    const link = document.createElement('a');
    link.download = `${artist?.artist_name || 'artist'}-musistash.png`;
    link.href = imageData;
    link.click();
    
    onDownload?.();
  };

  const handleShare = () => {
    if (!imageData) return;
    
    // Convert data URL to blob
    fetch(imageData)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], 'musistash-share.png', { type: 'image/png' });
        
        if (navigator.share) {
          navigator.share({
            title: `${artist?.artist_name || 'Artist'} on MusiStash`,
            text: `Check out ${artist?.artist_name || 'this artist'} on MusiStash!`,
            url: window.location.href,
            files: [file]
          });
        } else {
          // Fallback: copy to clipboard or download
          handleDownload();
        }
      });
    
    onShare?.();
  };

  // Helper function to format large numbers
  const formatLargeNumber = (num: number): string => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1) + 'B';
    } else if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className="bg-gray-900 p-6 rounded-lg">
      <div className="flex flex-col items-center space-y-4">
        {/* Preview */}
        <div className="relative">
          <canvas 
            ref={canvasRef}
            className="w-64 h-auto border border-gray-600 rounded-lg shadow-lg"
            style={{ aspectRatio: '9/16' }}
          />
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            disabled={!imageData}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          
          <button
            onClick={handleShare}
            disabled={!imageData}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-600 text-white px-4 py-2 rounded-lg font-medium"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareableImage; 