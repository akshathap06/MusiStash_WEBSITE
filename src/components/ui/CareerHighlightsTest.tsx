import React, { useState, useEffect } from 'react';
import { CareerHighlightsService } from '@/services/careerHighlightsService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface CareerHighlightsTestProps {
  artistProfileId: string;
}

const CareerHighlightsTest: React.FC<CareerHighlightsTestProps> = ({ artistProfileId }) => {
  const [highlights, setHighlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [newHighlight, setNewHighlight] = useState({
    year: '',
    title: '',
    description: ''
  });

  const loadHighlights = async () => {
    setLoading(true);
    try {
      const service = new CareerHighlightsService();
      const data = await service.getCareerHighlights(artistProfileId);
      setHighlights(data);
      console.log('Loaded highlights:', data);
    } catch (error) {
      console.error('Error loading highlights:', error);
    } finally {
      setLoading(false);
    }
  };

  const addHighlight = async () => {
    if (!newHighlight.year || !newHighlight.title) {
      alert('Please fill in year and title');
      return;
    }

    try {
      const service = new CareerHighlightsService();
      await service.addCareerHighlight(artistProfileId, newHighlight);
      setNewHighlight({ year: '', title: '', description: '' });
      await loadHighlights(); // Reload the list
    } catch (error) {
      console.error('Error adding highlight:', error);
    }
  };

  useEffect(() => {
    if (artistProfileId) {
      loadHighlights();
    }
  }, [artistProfileId]);

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Career Highlights Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Input
            placeholder="Year"
            value={newHighlight.year}
            onChange={(e) => setNewHighlight(prev => ({ ...prev, year: e.target.value }))}
            className="bg-gray-700 border-gray-600 text-white"
          />
          <Input
            placeholder="Title"
            value={newHighlight.title}
            onChange={(e) => setNewHighlight(prev => ({ ...prev, title: e.target.value }))}
            className="bg-gray-700 border-gray-600 text-white"
          />
          <Textarea
            placeholder="Description"
            value={newHighlight.description}
            onChange={(e) => setNewHighlight(prev => ({ ...prev, description: e.target.value }))}
            className="bg-gray-700 border-gray-600 text-white"
          />
          <Button onClick={addHighlight} className="w-full">
            Add Highlight
          </Button>
        </div>

        <div className="space-y-2">
          <h3 className="text-white font-semibold">Current Highlights:</h3>
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : highlights.length === 0 ? (
            <p className="text-gray-400">No highlights found</p>
          ) : (
            <div className="space-y-2">
              {highlights.map((highlight, index) => (
                <div key={index} className="p-2 bg-gray-700 rounded border border-gray-600">
                  <div className="text-white font-medium">{highlight.year} - {highlight.title}</div>
                  <div className="text-gray-300 text-sm">{highlight.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CareerHighlightsTest; 