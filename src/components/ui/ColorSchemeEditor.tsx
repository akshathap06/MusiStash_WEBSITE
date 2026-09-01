import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Palette, RotateCcw } from "lucide-react";

interface ColorScheme {
  cardGradientStart: string;
  cardGradientMiddle: string;
  cardGradientEnd: string;
  accentColor: string;
  textColor: string;
}

interface ColorSchemeEditorProps {
  colorScheme: ColorScheme;
  onColorSchemeChange: (colorScheme: ColorScheme) => void;
}

const ColorSchemeEditor: React.FC<ColorSchemeEditorProps> = ({ 
  colorScheme, 
  onColorSchemeChange 
}) => {
  const [localColorScheme, setLocalColorScheme] = useState<ColorScheme>(colorScheme);

  const handleColorChange = (field: keyof ColorScheme, value: string) => {
    const newColorScheme = { ...localColorScheme, [field]: value };
    setLocalColorScheme(newColorScheme);
    onColorSchemeChange(newColorScheme);
  };

  const resetToDefault = () => {
    const defaultColors: ColorScheme = {
      cardGradientStart: '#8b5cf6',
      cardGradientMiddle: '#ec4899',
      cardGradientEnd: '#ef4444',
      accentColor: '#8b5cf6',
      textColor: '#ffffff'
    };
    setLocalColorScheme(defaultColors);
    onColorSchemeChange(defaultColors);
  };

  const presetSchemes = [
    {
      name: "Purple Pink",
      colors: {
        cardGradientStart: '#8b5cf6',
        cardGradientMiddle: '#ec4899',
        cardGradientEnd: '#ef4444',
        accentColor: '#8b5cf6',
        textColor: '#ffffff'
      }
    },
    {
      name: "Blue Ocean",
      colors: {
        cardGradientStart: '#3b82f6',
        cardGradientMiddle: '#06b6d4',
        cardGradientEnd: '#0891b2',
        accentColor: '#3b82f6',
        textColor: '#ffffff'
      }
    },
    {
      name: "Green Forest",
      colors: {
        cardGradientStart: '#10b981',
        cardGradientMiddle: '#059669',
        cardGradientEnd: '#047857',
        accentColor: '#10b981',
        textColor: '#ffffff'
      }
    },
    {
      name: "Orange Sunset",
      colors: {
        cardGradientStart: '#f97316',
        cardGradientMiddle: '#ea580c',
        cardGradientEnd: '#dc2626',
        accentColor: '#f97316',
        textColor: '#ffffff'
      }
    },
    {
      name: "Dark Elegant",
      colors: {
        cardGradientStart: '#1f2937',
        cardGradientMiddle: '#374151',
        cardGradientEnd: '#4b5563',
        accentColor: '#8b5cf6',
        textColor: '#ffffff'
      }
    }
  ];

  return (
    <Card className="bg-[#181b2a] border-gray-700/50">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Palette className="w-5 h-5" />
          Card Color Scheme
        </CardTitle>
        <CardDescription className="text-gray-400">
          Customize the colors of your artist profile card
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Preview Card */}
        <div className="mb-6">
          <Label className="text-gray-300 text-sm mb-2 block">Preview</Label>
          <div 
            className="h-24 rounded-lg relative overflow-hidden"
            style={{
              background: `linear-gradient(to right, ${localColorScheme.cardGradientStart}, ${localColorScheme.cardGradientMiddle}, ${localColorScheme.cardGradientEnd})`
            }}
          >
            <div className="absolute top-2 right-2">
              <div 
                className="w-8 h-8 rounded-full shadow-lg flex items-center justify-center"
                style={{ backgroundColor: localColorScheme.accentColor }}
              >
                <Palette className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="absolute bottom-2 left-2">
              <span 
                className="text-xs font-medium px-2 py-1 rounded"
                style={{ 
                  backgroundColor: `${localColorScheme.accentColor}20`,
                  color: localColorScheme.textColor 
                }}
              >
                Sample Text
              </span>
            </div>
          </div>
        </div>

        {/* Preset Schemes */}
        <div>
          <Label className="text-gray-300 text-sm mb-3 block">Quick Presets</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {presetSchemes.map((preset, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => {
                  setLocalColorScheme(preset.colors);
                  onColorSchemeChange(preset.colors);
                }}
                className="h-12 bg-gray-800 border-gray-600 text-white hover:bg-gray-700"
              >
                <div 
                  className="w-4 h-4 rounded mr-2"
                  style={{
                    background: `linear-gradient(45deg, ${preset.colors.cardGradientStart}, ${preset.colors.cardGradientMiddle}, ${preset.colors.cardGradientEnd})`
                  }}
                />
                {preset.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Custom Color Inputs */}
        <div className="space-y-4">
          <Label className="text-gray-300 text-sm">Custom Colors</Label>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="gradientStart" className="text-gray-300 text-xs">
                Gradient Start
              </Label>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  id="gradientStart"
                  type="color"
                  value={localColorScheme.cardGradientStart}
                  onChange={(e) => handleColorChange('cardGradientStart', e.target.value)}
                  className="w-12 h-10 p-1 bg-transparent border-gray-600"
                />
                <Input
                  type="text"
                  value={localColorScheme.cardGradientStart}
                  onChange={(e) => handleColorChange('cardGradientStart', e.target.value)}
                  placeholder="#8b5cf6"
                  className="flex-1 bg-gray-800 border-gray-600 text-white placeholder-gray-400 text-xs"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="gradientMiddle" className="text-gray-300 text-xs">
                Gradient Middle
              </Label>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  id="gradientMiddle"
                  type="color"
                  value={localColorScheme.cardGradientMiddle}
                  onChange={(e) => handleColorChange('cardGradientMiddle', e.target.value)}
                  className="w-12 h-10 p-1 bg-transparent border-gray-600"
                />
                <Input
                  type="text"
                  value={localColorScheme.cardGradientMiddle}
                  onChange={(e) => handleColorChange('cardGradientMiddle', e.target.value)}
                  placeholder="#ec4899"
                  className="flex-1 bg-gray-800 border-gray-600 text-white placeholder-gray-400 text-xs"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="gradientEnd" className="text-gray-300 text-xs">
                Gradient End
              </Label>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  id="gradientEnd"
                  type="color"
                  value={localColorScheme.cardGradientEnd}
                  onChange={(e) => handleColorChange('cardGradientEnd', e.target.value)}
                  className="w-12 h-10 p-1 bg-transparent border-gray-600"
                />
                <Input
                  type="text"
                  value={localColorScheme.cardGradientEnd}
                  onChange={(e) => handleColorChange('cardGradientEnd', e.target.value)}
                  placeholder="#ef4444"
                  className="flex-1 bg-gray-800 border-gray-600 text-white placeholder-gray-400 text-xs"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="accentColor" className="text-gray-300 text-xs">
                Accent Color
              </Label>
              <div className="flex items-center gap-2 mt-1">
                <Input
                  id="accentColor"
                  type="color"
                  value={localColorScheme.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  className="w-12 h-10 p-1 bg-transparent border-gray-600"
                />
                <Input
                  type="text"
                  value={localColorScheme.accentColor}
                  onChange={(e) => handleColorChange('accentColor', e.target.value)}
                  placeholder="#8b5cf6"
                  className="flex-1 bg-gray-800 border-gray-600 text-white placeholder-gray-400 text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="textColor" className="text-gray-300 text-xs">
              Text Color
            </Label>
            <div className="flex items-center gap-2 mt-1">
              <Input
                id="textColor"
                type="color"
                value={localColorScheme.textColor}
                onChange={(e) => handleColorChange('textColor', e.target.value)}
                className="w-12 h-10 p-1 bg-transparent border-gray-600"
              />
              <Input
                type="text"
                value={localColorScheme.textColor}
                onChange={(e) => handleColorChange('textColor', e.target.value)}
                placeholder="#ffffff"
                className="flex-1 bg-gray-800 border-gray-600 text-white placeholder-gray-400 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Reset Button */}
        <div className="pt-2">
          <Button
            variant="outline"
            onClick={resetToDefault}
            className="w-full bg-gray-800 border-gray-600 text-white hover:bg-gray-700"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Default
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ColorSchemeEditor; 