import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface GenreSelectorProps {
  selectedGenres: string[];
  onGenresChange: (genres: string[]) => void;
  maxSelections?: number;
  className?: string;
}

const GenreSelector: React.FC<GenreSelectorProps> = ({
  selectedGenres,
  onGenresChange,
  maxSelections = 4,
  className = ""
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Comprehensive genre bank
  const allGenres = [
    // Pop & Mainstream
    'Pop', 'Pop Rock', 'Pop Punk', 'Indie Pop', 'Synth Pop', 'Electropop', 'Dream Pop', 'Art Pop',
    
    // Rock & Alternative
    'Rock', 'Alternative Rock', 'Indie Rock', 'Hard Rock', 'Progressive Rock', 'Psychedelic Rock', 
    'Folk Rock', 'Blues Rock', 'Punk Rock', 'Post-Punk', 'Grunge', 'Emo', 'Screamo', 'Math Rock',
    
    // Hip-Hop & Rap
    'Hip-Hop', 'Rap', 'Trap', 'Drill', 'Boom Bap', 'Conscious Hip-Hop', 'Alternative Hip-Hop',
    'Experimental Hip-Hop', 'Lo-Fi Hip-Hop', 'Jazz Rap', 'Gangsta Rap', 'East Coast Hip-Hop',
    'West Coast Hip-Hop', 'Southern Hip-Hop', 'UK Drill', 'Grime',
    
    // Electronic & Dance
    'Electronic', 'EDM', 'House', 'Techno', 'Trance', 'Dubstep', 'Drum & Bass', 'Ambient',
    'IDM', 'Breakbeat', 'Garage', 'UK Garage', 'Future Garage', 'Dub', 'Reggae',
    
    // R&B & Soul
    'R&B', 'Soul', 'Neo-Soul', 'Contemporary R&B', 'Alternative R&B', 'Funk', 'Disco',
    'Motown', 'Gospel', 'Blues', 'Jazz', 'Smooth Jazz', 'Fusion',
    
    // Country & Folk
    'Country', 'Country Pop', 'Country Rock', 'Bluegrass', 'Folk', 'Indie Folk', 'Americana',
    'Singer-Songwriter', 'Acoustic', 'Roots', 'Americana',
    
    // Metal & Heavy
    'Metal', 'Heavy Metal', 'Death Metal', 'Black Metal', 'Thrash Metal', 'Power Metal',
    'Progressive Metal', 'Nu Metal', 'Metalcore', 'Deathcore', 'Doom Metal', 'Sludge Metal',
    
    // Latin & World
    'Latin', 'Reggaeton', 'Salsa', 'Bachata', 'Merengue', 'Cumbia', 'Flamenco', 'Bossa Nova',
    'Samba', 'Tango', 'Mariachi', 'Latin Pop', 'Latin Rock',
    
    // World & Traditional
    'World Music', 'African', 'Middle Eastern', 'Indian', 'Asian', 'Celtic', 'Flamenco',
    'Klezmer', 'Gypsy', 'Traditional', 'Folkloric',
    
    // Experimental & Avant-Garde
    'Experimental', 'Avant-Garde', 'Noise', 'Industrial', 'Dark Ambient', 'Drone',
    'Minimalism', 'Contemporary Classical', 'Sound Art', 'Field Recordings',
    
    // Soundtrack & Instrumental
    'Soundtrack', 'Film Score', 'Video Game Music', 'Instrumental', 'Post-Rock',
    'Classical', 'Orchestral', 'Chamber Music', 'Opera', 'Choral',
    
    // Other & Niche
    'Lo-Fi', 'Chillwave', 'Vaporwave', 'Synthwave', 'Retrowave', 'City Pop', 'J-Pop',
    'K-Pop', 'C-Pop', 'Tropical House', 'Future Bass', 'Trap Soul', 'Alternative',
    'Indie', 'Underground', 'DIY', 'Bedroom Pop', 'Hyperpop', 'PC Music'
  ];

  const filteredGenres = allGenres.filter(genre =>
    genre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGenreToggle = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      // Remove genre
      onGenresChange(selectedGenres.filter(g => g !== genre));
    } else {
      // Add genre if under max limit
      if (selectedGenres.length < maxSelections) {
        onGenresChange([...selectedGenres, genre]);
      }
    }
  };

  const removeGenre = (genre: string) => {
    onGenresChange(selectedGenres.filter(g => g !== genre));
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Selected Genres Display */}
      {selectedGenres.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Selected Genres ({selectedGenres.length}/{maxSelections})</label>
          <div className="flex flex-wrap gap-2">
            {selectedGenres.map((genre) => (
              <Badge
                key={genre}
                variant="default"
                className="bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                onClick={() => removeGenre(genre)}
              >
                {genre}
                <X className="ml-1 h-3 w-3" />
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Search Input */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">
          Select Genres (up to {maxSelections})
        </label>
        <input
          type="text"
          placeholder="Search genres..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Genre Grid */}
      <div className="max-h-64 overflow-y-auto border border-gray-600 rounded-md p-4 bg-gray-800/50">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {filteredGenres.map((genre) => {
            const isSelected = selectedGenres.includes(genre);
            const isDisabled = !isSelected && selectedGenres.length >= maxSelections;
            
            return (
              <Badge
                key={genre}
                variant={isSelected ? "default" : "outline"}
                className={`cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : isDisabled
                    ? 'border-gray-500 text-gray-500 cursor-not-allowed opacity-50'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
                }`}
                onClick={() => !isDisabled && handleGenreToggle(genre)}
              >
                {genre}
              </Badge>
            );
          })}
        </div>
        
        {filteredGenres.length === 0 && (
          <p className="text-gray-400 text-center py-4">No genres found matching "{searchTerm}"</p>
        )}
      </div>

      {/* Selection Limit Warning */}
      {selectedGenres.length >= maxSelections && (
        <p className="text-yellow-400 text-sm">
          Maximum of {maxSelections} genres selected. Remove some to add more.
        </p>
      )}
    </div>
  );
};

export default GenreSelector; 