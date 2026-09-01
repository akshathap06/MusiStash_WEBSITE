import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Music } from "lucide-react";

interface BandTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const BandTypeSelector: React.FC<BandTypeSelectorProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [isCustom, setIsCustom] = useState(false);
  const [customType, setCustomType] = useState('');

  const bandTypes = [
    'Rock Band',
    'Jazz Ensemble',
    'Electronic Duo',
    'Folk Group',
    'Pop Band',
    'Hip-Hop Collective',
    'Classical Ensemble',
    'Country Band',
    'R&B Group',
    'Indie Band',
    'Metal Band',
    'Punk Band',
    'Reggae Band',
    'Blues Band',
    'Funk Band',
    'Soul Group',
    'Alternative Band',
    'Experimental Group',
    'Acoustic Ensemble',
    'Symphony Orchestra',
    'Chamber Group',
    'Big Band',
    'Quartet',
    'Trio',
    'Duo',
    'Solo Artist with Band',
    'Supergroup',
    'Cover Band',
    'Tribute Band',
    'Other'
  ];

  const handleTypeChange = (newValue: string) => {
    if (newValue === 'Other') {
      setIsCustom(true);
      setCustomType(value);
    } else {
      setIsCustom(false);
      onChange(newValue);
    }
  };

  const handleCustomTypeChange = (newValue: string) => {
    setCustomType(newValue);
    onChange(newValue);
  };

  const handleCustomTypeKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setIsCustom(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Music className="w-4 h-4 text-gray-400" />
        <Label className="text-gray-300">Band Type</Label>
      </div>
      
      {!isCustom ? (
        <Select value={value} onValueChange={handleTypeChange} disabled={disabled}>
          <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
            <SelectValue placeholder="Select band type" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-600">
            {bandTypes.map((type) => (
              <SelectItem key={type} value={type} className="text-white hover:bg-gray-700">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <div className="space-y-2">
          <Input
            value={customType}
            onChange={(e) => handleCustomTypeChange(e.target.value)}
            onKeyPress={handleCustomTypeKeyPress}
            placeholder="Enter custom band type"
            className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
            disabled={disabled}
          />
          <div className="flex space-x-2">
            <Button
              type="button"
              onClick={() => setIsCustom(false)}
              size="sm"
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
              disabled={disabled}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => setIsCustom(false)}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={disabled}
            >
              Save
            </Button>
          </div>
        </div>
      )}

      {value && (
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="bg-blue-500/20 text-blue-300 border-blue-500/50">
            {value}
          </Badge>
        </div>
      )}
    </div>
  );
};

export default BandTypeSelector; 