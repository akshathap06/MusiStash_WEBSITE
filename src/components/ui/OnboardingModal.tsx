import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Music, 
  Zap, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Star, 
  ArrowRight, 
  CheckCircle,
  X,
  Play,
  Settings,
  BarChart3
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { onboardingService } from '@/services/onboardingService';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userRole: 'listener' | 'artist' | 'developer' | 'admin';
}

const OnboardingModal = ({ isOpen, onClose, userRole }: OnboardingModalProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();

  const steps = [
    {
      title: "Welcome to MusiStash! 🎵",
      subtitle: "Let's get you started with your musical journey",
      icon: <Star className="w-12 h-12 text-yellow-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-200 text-lg">
            You're now part of a revolutionary platform where artists and investors come together to create amazing music.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <Music className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <h3 className="font-semibold text-white">Discover Music</h3>
                <p className="text-sm text-gray-300">Find and invest in amazing artists</p>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <TrendingUp className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <h3 className="font-semibold text-white">Smart Investing</h3>
                <p className="text-sm text-gray-300">AI-powered investment insights</p>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <Users className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <h3 className="font-semibold text-white">Community</h3>
                <p className="text-sm text-gray-300">Connect with music lovers</p>
              </div>
            </Card>
          </div>
        </div>
      )
    },
    {
      title: "Your Dashboard Overview 📊",
      subtitle: "Everything you need to manage your musical investments",
      icon: <BarChart3 className="w-12 h-12 text-blue-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-200 text-lg">
            Your dashboard is your command center for all things music investment.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="flex items-center space-x-3">
                <DollarSign className="w-6 h-6 text-green-400" />
                <div>
                  <h4 className="font-semibold text-white">Portfolio Overview</h4>
                  <p className="text-sm text-gray-300">Track your investments and returns</p>
                </div>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-6 h-6 text-blue-400" />
                <div>
                  <h4 className="font-semibold text-white">Market Analysis</h4>
                  <p className="text-sm text-gray-300">AI-powered insights and trends</p>
                </div>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="flex items-center space-x-3">
                <Music className="w-6 h-6 text-purple-400" />
                <div>
                  <h4 className="font-semibold text-white">Discover Projects</h4>
                  <p className="text-sm text-gray-300">Find new investment opportunities</p>
                </div>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="flex items-center space-x-3">
                <Settings className="w-6 h-6 text-orange-400" />
                <div>
                  <h4 className="font-semibold text-white">Account Settings</h4>
                  <p className="text-sm text-gray-300">Manage your profile and preferences</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )
    },
    {
      title: "For Artists: Create Your Profile 🎤",
      subtitle: "Showcase your talent and connect with investors",
      icon: <User className="w-12 h-12 text-green-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-200 text-lg">
            As an artist, your profile is your digital stage. Make it count!
          </p>
          <div className="space-y-4 mt-6">
            <div className="flex items-start space-x-4 p-4 bg-gray-800/80 rounded-lg border border-gray-600 hover:bg-gray-700/80 transition-colors">
              <div className="bg-green-500/20 p-2 rounded-full">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h4 className="font-semibold text-white">Complete Your Artist Profile</h4>
                <p className="text-sm text-gray-300">Add your bio, genres, and upload your best tracks</p>
              </div>
            </div>
            <div className="flex items-start space-x-4 p-4 bg-gray-800/80 rounded-lg border border-gray-600 hover:bg-gray-700/80 transition-colors">
              <div className="bg-blue-500/20 p-2 rounded-full">
                <Play className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h4 className="font-semibold text-white">Upload Your Music</h4>
                <p className="text-sm text-gray-300">Share your tracks and get AI analysis</p>
              </div>
            </div>
            <div className="flex items-start space-x-4 p-4 bg-gray-800/80 rounded-lg border border-gray-600 hover:bg-gray-700/80 transition-colors">
              <div className="bg-purple-500/20 p-2 rounded-full">
                <TrendingUp className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h4 className="font-semibold text-white">Create Investment Projects</h4>
                <p className="text-sm text-gray-300">Launch funding campaigns for your music</p>
              </div>
            </div>
          </div>
          <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <p className="text-yellow-200 text-sm">
              💡 <strong>Pro Tip:</strong> Complete profiles get 3x more investor attention!
            </p>
          </div>
        </div>
      )
    },
    {
      title: "Agentic Manager: Your AI Assistant 🤖",
      subtitle: "Let AI help you make smarter investment decisions",
      icon: <Zap className="w-12 h-12 text-yellow-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-200 text-lg">
            The Agentic Manager is your AI-powered assistant that analyzes music and provides investment insights.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                <h4 className="font-semibold text-white">AI Analysis</h4>
                <p className="text-sm text-gray-300">Get detailed insights on any artist or track</p>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <TrendingUp className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <h4 className="font-semibold text-white">Market Predictions</h4>
                <p className="text-sm text-gray-300">AI-powered investment recommendations</p>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <h4 className="font-semibold text-white">Similar Artists</h4>
                <p className="text-sm text-gray-300">Discover artists with similar styles</p>
              </div>
            </Card>
            <Card className="bg-gray-800/80 border-gray-600 p-4 hover:bg-gray-700/80 transition-colors">
              <div className="text-center">
                <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <h4 className="font-semibold text-white">ROI Analysis</h4>
                <p className="text-sm text-gray-300">Predict potential returns on investments</p>
              </div>
            </Card>
          </div>
          <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <p className="text-blue-200 text-sm">
              🚀 <strong>Ready to start?</strong> Click "Create Agentic Manager" to get your AI assistant!
            </p>
          </div>
        </div>
      )
    },
    {
      title: "Ready to Start! 🚀",
      subtitle: "You're all set to begin your musical investment journey",
      icon: <Star className="w-12 h-12 text-yellow-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-200 text-lg">
            You're now ready to explore the world of music investment. Here's what you can do next:
          </p>
          <div className="space-y-4 mt-6">
            <div className="flex items-center justify-between p-4 bg-gray-800/80 rounded-lg border border-gray-600 hover:bg-gray-700/80 transition-colors">
              <div className="flex items-center space-x-3">
                <Music className="w-6 h-6 text-green-400" />
                <div>
                  <h4 className="font-semibold text-white">Discover Projects</h4>
                  <p className="text-sm text-gray-300">Browse live investment opportunities</p>
                </div>
              </div>
              <Button 
                size="sm" 
                onClick={() => { navigate('/discover-projects'); onClose(); }}
                className="bg-green-600 hover:bg-green-700"
              >
                Explore
              </Button>
            </div>
            {userRole === 'artist' && (
              <div className="flex items-center justify-between p-4 bg-gray-800/80 rounded-lg border border-gray-600 hover:bg-gray-700/80 transition-colors">
                <div className="flex items-center space-x-3">
                  <User className="w-6 h-6 text-blue-400" />
                  <div>
                    <h4 className="font-semibold text-white">Create Artist Profile</h4>
                    <p className="text-sm text-gray-300">Set up your artist profile and upload music</p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => { navigate('/artist-profile'); onClose(); }}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Create Profile
                </Button>
              </div>
            )}
            <div className="flex items-center justify-between p-4 bg-gray-800/80 rounded-lg border border-gray-600 hover:bg-gray-700/80 transition-colors">
              <div className="flex items-center space-x-3">
                <Zap className="w-6 h-6 text-yellow-400" />
                <div>
                  <h4 className="font-semibold text-white">Agentic Manager</h4>
                  <p className="text-sm text-gray-300">Get AI-powered investment insights</p>
                </div>
              </div>
              <Button 
                size="sm" 
                onClick={() => { navigate('/agentic-manager'); onClose(); }}
                className="bg-yellow-600 hover:bg-yellow-700 text-white"
              >
                Launch AI
              </Button>
            </div>
          </div>
          <div className="mt-6 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg">
            <p className="text-purple-200 text-sm">
              💡 <strong>Need help?</strong> Check out our tutorials or contact support anytime!
            </p>
          </div>
        </div>
      )
    }
  ];

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Mark onboarding as completed when user finishes
      onboardingService.markOnboardingCompleted();
      onClose();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gray-900/95 border border-gray-700/50 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {steps[currentStep].icon}
                <div>
                  <h2 className="text-2xl font-bold text-white">{steps[currentStep].title}</h2>
                  <p className="text-gray-300">{steps[currentStep].subtitle}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-6">
              <div className="flex justify-between text-sm text-gray-300 mb-2">
                <span>Step {currentStep + 1} of {steps.length}</span>
                <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {steps[currentStep].content}
            </motion.div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700/50 p-6 rounded-b-2xl">
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Previous
              </Button>

              <div className="flex space-x-2">
                {steps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentStep(index)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentStep 
                        ? 'bg-blue-500' 
                        : 'bg-gray-600 hover:bg-gray-500'
                    }`}
                  />
                ))}
              </div>

              <Button
                onClick={nextStep}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
              >
                {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default OnboardingModal; 