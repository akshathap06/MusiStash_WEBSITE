import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Users } from "lucide-react";

interface BandMembersInputProps {
  members: string[];
  onMembersChange: (members: string[]) => void;
  disabled?: boolean;
}

const BandMembersInput: React.FC<BandMembersInputProps> = ({
  members,
  onMembersChange,
  disabled = false
}) => {
  const [newMember, setNewMember] = useState('');

  const addMember = () => {
    if (newMember.trim() && !members.includes(newMember.trim())) {
      onMembersChange([...members, newMember.trim()]);
      setNewMember('');
    }
  };

  const removeMember = (index: number) => {
    const updatedMembers = members.filter((_, i) => i !== index);
    onMembersChange(updatedMembers);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addMember();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Users className="w-4 h-4 text-gray-400" />
        <Label className="text-gray-300">Band Members</Label>
      </div>
      
      {/* Add new member */}
      <div className="flex space-x-2">
        <Input
          value={newMember}
          onChange={(e) => setNewMember(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter band member name"
          className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
          disabled={disabled}
        />
        <Button
          type="button"
          onClick={addMember}
          disabled={!newMember.trim() || disabled}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Display existing members */}
      {members.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-gray-400">Current members ({members.length}):</p>
          <div className="flex flex-wrap gap-2">
            {members.map((member, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600"
              >
                {member}
                <Button
                  type="button"
                  onClick={() => removeMember(index)}
                  disabled={disabled}
                  size="sm"
                  variant="ghost"
                  className="h-auto p-0 ml-2 hover:bg-gray-600"
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {members.length === 0 && (
        <p className="text-sm text-gray-500 italic">No band members added yet</p>
      )}
    </div>
  );
};

export default BandMembersInput; 