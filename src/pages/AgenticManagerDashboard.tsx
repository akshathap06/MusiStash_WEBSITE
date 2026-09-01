// /agentic-manager
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, Music, TrendingUp, Users, Zap, Volume2, ArrowLeft, Home, Target, MessageSquare, MapPin, Mail, DollarSign, Calculator, BarChart3, TrendingDown, Plus, Minus, FileText, Download, AlertCircle, CheckCircle, Clock, Calendar, Brain, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";

// Note: CircularProgress and MetricBar components are not available
import { BACKEND_URL } from "@/config/api";
import { createClient } from '@supabase/supabase-js';
import { supabase } from "@/lib/supabase";
import PyAudioAnalysisDisplay from "@/components/ui/PyAudioAnalysisDisplay";
import { favoriteVenuesService } from "@/services/favoriteVenuesService";
import { financialService } from "@/services/financialService";
import GeminiInsightsDisplay from "@/components/ui/GeminiInsightsDisplay";
import CompleteAnalysisDisplay from "@/components/ui/CompleteAnalysisDisplay";
import SimilarArtistsDisplay from "@/components/ui/SimilarArtistsDisplay";
import TargetVenuesDisplay from "@/components/ui/TargetVenuesDisplay";
import EmailPitchAssistant from "@/components/ui/EmailPitchAssistant";
// Temporarily removed useAuth import - using UUID generation instead

const TABS = [
  { key: "summary", label: "Weekly Strategy Summary" },
  { key: "audio", label: "MP3 Audio Analysis" },
  { key: "campaign", label: "Funding & Campaign Recommendation" },
  { key: "fan", label: "Fan Analytics" },
  { key: "venues", label: "Target Venues" },
  { key: "email", label: "Email Pitch Assistant" },
];

// Utility to round and beautify numbers
const formatNumber = (num, decimals = 2) => {
  if (typeof num !== 'number' || isNaN(num)) return 'N/A';
  return Number(num).toFixed(decimals);
};

// Generate detailed actionable insights (stub for Gemini, can be replaced with API call)
const generateActionableInsights = (analysis, similarArtist) => {
  const insights = [];
  if (!analysis) return insights;
  if (analysis.energy < 0.5) {
    insights.push('Increase the energy of your track to match top commercial songs in your genre.');
  } else {
    insights.push('Your track has good energy for commercial appeal.');
  }
  if (analysis.loudness && analysis.loudness < -10) {
    insights.push('Consider mastering your track to increase loudness for streaming platforms.');
  }
  if (analysis.valence < 0.3) {
    insights.push('Try to add more positive or uplifting elements to increase valence.');
  }
  if (similarArtist) {
    insights.push(`Compare your track to ${similarArtist.artist.name} for arrangement and mixing ideas.`);
  }
  return insights;
};

const AgenticManagerDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
      return;
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0f1216] pt-16">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading Agentic Manager...</p>
          </div>
        </div>
      </div>
    );
  }

  // Generate a proper UUID for artist_id to fix the database UUID validation error
  const [activeTab, setActiveTab] = useState("audio");
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  
  // Email Assistant state for venue integration
  const [emailAssistantData, setEmailAssistantData] = useState<any>(null);
  
  // Venue search state - moved from TargetVenuesDisplay for persistence
  const [venues, setVenues] = useState<any[]>([]);
  const [favoriteVenues, setFavoriteVenues] = useState<any[]>([]);
  const [venuesLoading, setVenuesLoading] = useState(false);
  const [venuesError, setVenuesError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useState({
    location: '',
    venueTypes: 'all',
    artistGenre: '',
    capacityRange: 'any'
  });
  
  // MP3 Analysis State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<any>(null);
  const [analysisError, setAnalysisError] = useState("");
  
  const [onboardingData, setOnboardingData] = useState({
    location: "",
    instagram_handle: "",
    twitter_handle: "",
    youtube_channel: "",
    genre: "",
    career_stage: "",
    goals: ""
  });

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedReports, setSavedReports] = useState<any[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [fetchReportsLoading, setFetchReportsLoading] = useState(false);
  const [fetchReportsError, setFetchReportsError] = useState<string | null>(null);
  const [artistProfile, setArtistProfile] = useState<any>(null);

  // Financial Manager State
  const [budgetItems, setBudgetItems] = useState<any[]>([]);
  const [revenueEstimates, setRevenueEstimates] = useState({
    projectedStreams: 0,
    merchProfitMargin: 0,
    ticketPrice: 0,
    venueCapacity: 0,
    investmentPayoutPercent: 0
  });
  const [roiData, setRoiData] = useState({
    totalCost: 0,
    expectedRevenue: 0,
    equityPercent: 0
  });
  const [cashFlowData, setCashFlowData] = useState<any[]>([]);
  const [financialGoals, setFinancialGoals] = useState<any[]>([]);
  const [financialHealth, setFinancialHealth] = useState({
    projectFundingProgress: 0,
    remainingBudget: 0,
    lastMonthEarnings: 0,
    upcomingPayouts: 0
  });

  // AI Manager Financial Planning State
  const [aiManagerData, setAiManagerData] = useState({
    monthlyIncome: 0,
    currentSavings: 0,
    monthlyExpenses: 0,
    careerStage: '',
    genre: '',
    goals: '',
    artistId: ''
  });
  const [aiFinancialPlan, setAiFinancialPlan] = useState<string>("");
  const [isGeneratingAiPlan, setIsGeneratingAiPlan] = useState(false);
  const [aiPlanError, setAiPlanError] = useState<string>("");

  // Add this function to parse and structure the financial plan
  const parseFinancialPlan = (planText: string) => {
    const sections = {
      currentStatus: {
        monthlyIncome: 0,
        monthlyExpenses: 0,
        disposableIncome: 0,
        currentSavings: 0,
        savingsRate: 0,
        emergencyFundTarget: 0
      },
      goals: [] as string[],
      timeline: [] as any[],
      revenueGrowth: {
        current: 0,
        projections: [] as any[]
      },
      investmentAllocation: {
        emergencyFund: 0,
        savings: 0,
        artistDevelopment: 0,
        businessExpenses: 0
      },
      genreOpportunities: [] as string[],
      riskManagement: [] as string[],
      successMetrics: [] as string[]
    };

    // Extract current financial status with better regex patterns
    const incomeMatch = planText.match(/Monthly Income:\s*\$?([\d,]+)/i);
    const expensesMatch = planText.match(/Monthly Expenses:\s*\$?([\d,]+)/i);
    const disposableMatch = planText.match(/Disposable Income:\s*\$?([\d,]+)/i);
    const savingsMatch = planText.match(/Current Savings:\s*\$?([\d,]+)/i);
    const savingsRateMatch = planText.match(/Savings Rate:\s*([\d.]+)%/i);
    const emergencyMatch = planText.match(/Emergency Fund Target:\s*\$?([\d,]+)/i);

    // Also try to extract from the input data if not found in plan
    if (!incomeMatch && aiManagerData.monthlyIncome) {
      sections.currentStatus.monthlyIncome = aiManagerData.monthlyIncome;
    } else if (incomeMatch) {
      sections.currentStatus.monthlyIncome = parseInt(incomeMatch[1].replace(/,/g, ''));
    }

    if (!expensesMatch && aiManagerData.monthlyExpenses) {
      sections.currentStatus.monthlyExpenses = aiManagerData.monthlyExpenses;
    } else if (expensesMatch) {
      sections.currentStatus.monthlyExpenses = parseInt(expensesMatch[1].replace(/,/g, ''));
    }

    if (!disposableMatch) {
      sections.currentStatus.disposableIncome = sections.currentStatus.monthlyIncome - sections.currentStatus.monthlyExpenses;
    } else {
      sections.currentStatus.disposableIncome = parseInt(disposableMatch[1].replace(/,/g, ''));
    }

    if (!savingsMatch && aiManagerData.currentSavings) {
      sections.currentStatus.currentSavings = aiManagerData.currentSavings;
    } else if (savingsMatch) {
      sections.currentStatus.currentSavings = parseInt(savingsMatch[1].replace(/,/g, ''));
    }

    if (!savingsRateMatch) {
      sections.currentStatus.savingsRate = sections.currentStatus.monthlyIncome > 0 ? 
        (sections.currentStatus.disposableIncome / sections.currentStatus.monthlyIncome * 100) : 0;
    } else {
      sections.currentStatus.savingsRate = parseFloat(savingsRateMatch[1]);
    }

    if (!emergencyMatch) {
      sections.currentStatus.emergencyFundTarget = sections.currentStatus.monthlyExpenses * 6;
    } else {
      sections.currentStatus.emergencyFundTarget = parseInt(emergencyMatch[1].replace(/,/g, ''));
    }

    // Extract goals from the input data
    if (aiManagerData.goals) {
      sections.goals = [aiManagerData.goals];
    } else {
      // Try to extract from plan text
      const goalMatches = planText.match(/Goal \d+:\s*\$?([\d,]+)\s+for\s+([^:]+)/gi);
      if (goalMatches) {
        sections.goals = goalMatches.map(goal => goal.replace(/Goal \d+:\s*/i, ''));
      }
    }

    // Extract timeline phases with better parsing
    const phaseMatches = planText.match(/(?:Phase \d+:|Month \d+:|Foundation|Growth|Scaling|Optimization)[^:]*/gi);
    if (phaseMatches) {
      sections.timeline = phaseMatches.slice(0, 4).map((phase, index) => ({
        title: phase.replace(/^(?:Phase \d+:|Month \d+:)/i, '').trim(),
        description: index === 0 ? 'Build emergency fund and establish financial foundation' :
                   index === 1 ? 'Increase income and start saving for goals' :
                   index === 2 ? 'Scale up revenue streams and investments' :
                   'Optimize and achieve long-term financial goals'
      }));
    } else {
      // Default timeline based on input data
      sections.timeline = [
        {
          title: 'Foundation Building (Months 1-3)',
          description: `Build emergency fund of $${sections.currentStatus.emergencyFundTarget.toLocaleString()} and establish financial foundation`
        },
        {
          title: 'Goal Achievement (Months 4-6)',
          description: `Save $${sections.currentStatus.disposableIncome * 3} towards your goals`
        },
        {
          title: 'Growth Phase (Months 7-9)',
          description: 'Scale up revenue streams and increase investments'
        },
        {
          title: 'Optimization (Months 10-12)',
          description: 'Achieve sustainable income and long-term goals'
        }
      ];
    }

    return sections;
  };

  // Calculate dynamic financial health based on entered data
  const calculateFinancialHealth = () => {
    const totalBudget = budgetItems.reduce((sum, item) => sum + item.amount, 0);
    const totalRevenue = (revenueEstimates.projectedStreams * 0.004) + // Spotify revenue
                        (revenueEstimates.ticketPrice * revenueEstimates.venueCapacity * 0.7) + // Ticket sales
                        (revenueEstimates.merchProfitMargin * 0.3); // Merch revenue
    
    const spentBudget = budgetItems.reduce((sum, item) => sum + (item.spent || 0), 0);
    const remainingBudget = totalBudget - spentBudget;
    const projectFundingProgress = totalBudget > 0 ? (spentBudget / totalBudget) * 100 : 0;
    const lastMonthEarnings = totalRevenue * 0.8; // Assume 80% of projected revenue
    const upcomingPayouts = totalRevenue * 0.2; // Assume 20% pending

    setFinancialHealth({
      projectFundingProgress: Math.round(projectFundingProgress),
      remainingBudget: Math.round(remainingBudget),
      lastMonthEarnings: Math.round(lastMonthEarnings),
      upcomingPayouts: Math.round(upcomingPayouts)
    });
  };

  // Generate comprehensive AI financial plan
  const generateAiFinancialPlan = async () => {
    if (!aiManagerData.monthlyIncome && !aiManagerData.currentSavings) {
      setAiPlanError('Please enter at least your monthly income or current savings.');
      return;
    }

    setIsGeneratingAiPlan(true);
    setAiPlanError('');

    try {
      const apiUrl = BACKEND_URL;
      const artistId = getArtistId();
      
      const response = await fetch(`${apiUrl}/api/ai-manager/financial-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          monthlyIncome: aiManagerData.monthlyIncome,
          currentSavings: aiManagerData.currentSavings,
          monthlyExpenses: aiManagerData.monthlyExpenses,
          careerStage: aiManagerData.careerStage,
          genre: aiManagerData.genre,
          goals: aiManagerData.goals,
          artistId: artistId
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AI Manager financial plan API error:', errorText);
        throw new Error(`Failed to generate AI financial plan: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setAiFinancialPlan(data.plan);
    } catch (error) {
      console.error('Error generating AI financial plan:', error);
      setAiPlanError('Failed to generate AI financial plan. Please try again.');
    } finally {
      setIsGeneratingAiPlan(false);
    }
  };

  // Update financial health when data changes
  useEffect(() => {
    calculateFinancialHealth();
  }, [budgetItems, revenueEstimates]);

  // Helper function to get display value for number inputs
  const getNumberDisplayValue = (value: number | undefined): string => {
    return value === 0 || value === undefined ? '' : value.toString();
  };

  // Special handler for number inputs that allows empty values
  const handleNumberInputChange = (field: string, value: string, setter: any) => {
    setter(prev => ({
      ...prev,
      [field]: value === '' ? 0 : parseInt(value) || 0
    }));
  };

  // Financial Manager State for inputs
  const [newBudgetItem, setNewBudgetItem] = useState({
    name: '',
    amount: 0,
    type: 'production',
    spent: 0
  });
  const [newGoal, setNewGoal] = useState({
    description: '',
    targetAmount: 0,
    deadline: ''
  });

  // Generate a consistent UUID that persists across page loads
  const getArtistId = () => {
    if (user && user.id) {
      // Use the authenticated user's ID for proper account linking
      return user.id;
    }
    // Fallback to UUID for anonymous/legacy users
    let artistId = localStorage.getItem('musistash_artist_id');
    if (!artistId) {
      artistId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
      localStorage.setItem('musistash_artist_id', artistId);
    }
    return artistId;
  };
  // Remove the unused ARTIST_ID constant since we now use user.id throughout

  // Use only the imported supabase from @/lib/supabase

  // Fetch saved reports for the user
  const fetchSavedReports = async () => {
    setFetchReportsLoading(true);
    setFetchReportsError(null);
    try {
      const userId = user?.id;
      if (!userId) {
        console.log('❌ No user ID found, cannot load saved reports');
        setSavedReports([]);
        setFetchReportsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("uploaded_tracks")
        .select("*")
        .eq("artist_id", userId)  // Use user ID instead of generated artist ID
        .eq("is_saved", true)  // Only get saved reports
        .order("updated_at", { ascending: false });
      if (error) throw error;
      setSavedReports(data || []);
      setFetchReportsLoading(false);
    } catch (err: any) {
      setFetchReportsError(err.message || "Failed to fetch reports");
      setFetchReportsLoading(false);
    }
  };

  // Check if user has completed onboarding
  const checkOnboardingStatus = async () => {
    try {
      // Use the authenticated user's ID for proper account linking
      const userId = user?.id;
      if (!userId) {
        console.log("No authenticated user found");
        setHasCompletedOnboarding(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/agent/profile/${userId}`);
      
      if (response.ok) {
        const result = await response.json();
        console.log("Onboarding check result:", result);
        
        if (result.status === "success" && result.has_profile) {
          setHasCompletedOnboarding(true);
          // Also populate the form with existing data if needed
          if (result.data) {
            setOnboardingData({
              location: result.data.location || "",
              instagram_handle: result.data.instagram_handle || "",
              twitter_handle: result.data.twitter_handle || "",
              youtube_channel: result.data.youtube_channel || "",
              genre: result.data.genre || "",
              career_stage: result.data.career_stage || "",
              goals: result.data.goals || ""
            });
          }
          console.log("✅ User has completed Agentic Manager onboarding");
        } else {
          console.log("❌ User has not completed Agentic Manager onboarding");
          setHasCompletedOnboarding(false);
        }
      } else {
        console.log("❌ Failed to check onboarding status:", response.status);
        setHasCompletedOnboarding(false);
      }
    } catch (error) {
      console.error("Error checking onboarding status:", error);
      // If there's an error, we'll assume onboarding is not completed
      setHasCompletedOnboarding(false);
    }
  };

  // Load last analysis and fetch saved reports on mount
  const loadLastAnalysis = async () => {
    try {
      const userId = user?.id;
      if (!userId) {
        console.log('❌ No user ID found, cannot load last analysis');
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/agent/last-analysis/${userId}`);
      const result = await response.json();
      
      if (result.status === 'success' && result.has_analysis) {
        // Set the analysis results to display
        const analysisData = result.analysis;
        const flattenedResults = {
          ...analysisData.complete_analysis.basic_info,
          ...analysisData.complete_analysis.commercial_analysis,
          ...analysisData.complete_analysis.similarity_analysis,
          ...analysisData.complete_analysis.resonance_prediction,
          ...analysisData.complete_analysis.enhanced_features,
          gemini_insights: analysisData.gemini_insights || {},
          is_saved: analysisData.is_saved,
          analysis_id: analysisData.id
        };
        setAnalysisResults(flattenedResults);
      }
    } catch (error) {
      console.error('Error loading last analysis:', error);
    }
  };

  // Call fetchSavedReports, check onboarding status, and load last analysis on mount
  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        fetchSavedReports(),
        checkOnboardingStatus(),
        loadLastAnalysis()
      ]);
      setIsLoading(false);
    };
    fetchData();
    // eslint-disable-next-line
  }, []);

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      // Use the authenticated user's ID for proper account linking
      const userId = user?.id;
      if (!userId) {
        setError("You must be logged in to complete Agentic Manager setup.");
        setIsSubmitting(false);
        return;
      }

      const dataToSend = {
        ...onboardingData,
        artist_id: userId  // Use user ID instead of generated ARTIST_ID
      };

      console.log('Sending onboarding data:', dataToSend);

      // Use PUT for updates, POST for new submissions
      const method = isEditingProfile ? "PUT" : "POST";
      const url = isEditingProfile 
        ? `${BACKEND_URL}/api/agent/profile/${userId}`
        : `${BACKEND_URL}/api/agent/onboarding`;

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataToSend),
      });

      console.log('Onboarding response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Onboarding error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Onboarding result:', result);

      if (result.status === "success") {
        setHasCompletedOnboarding(true);
        setIsEditingProfile(false);
        // Show success message briefly
        setError(""); // Clear any previous errors
        console.log("✅ Agentic Manager profile saved successfully");
        // You could add a toast notification here if you have a toast system
      } else {
        setError(result.detail || "Failed to save onboarding data. Please try again.");
      }
    } catch (error) {
      console.error("Error saving onboarding data:", error);
      setError(`An error occurred: ${error.message}. Please check if the backend server is running on port 8000.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setOnboardingData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (file: File) => {
    // More flexible file type checking
    const isAudioFile = file.type.includes('audio/') || 
                       file.name.toLowerCase().endsWith('.mp3') || 
                       file.name.toLowerCase().endsWith('.wav') || 
                       file.name.toLowerCase().endsWith('.m4a');
    
    if (!isAudioFile) {
      setAnalysisError("Please upload an audio file (MP3, WAV, or M4A).");
      return;
    }

    if (file.size > 20 * 1024 * 1024) { // 20MB limit
      setAnalysisError("File size must be under 20MB.");
      return;
    }

    setUploadedFile(file);
    setAnalysisError("");
    setIsAnalyzing(true);
    setUploadProgress(0);

    try {
      const userId = user?.id;
      if (!userId) {
        setAnalysisError("You must be logged in to upload files.");
        setIsAnalyzing(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('artist_id', userId);  // Use user ID instead of generated ARTIST_ID

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await fetch(`${BACKEND_URL}/api/agent/upload-track`, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const result = await response.json();
      console.log('Backend response:', result);

      if (result.status === 'success') {
        // Flatten the nested metadata structure for easier access
        const flattenedResults = {
          ...result.metadata.basic_info,
          ...result.metadata.commercial_analysis,
          ...result.metadata.similarity_analysis,
          ...result.metadata.resonance_prediction,
          ...result.metadata.enhanced_features,
          gemini_insights: result.analysis?.ai_insights || {}
        };
        console.log('Flattened results:', flattenedResults);
        setAnalysisResults(flattenedResults);
      } else {
        setAnalysisError('Failed to analyze the audio file.');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      setAnalysisError('An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleSaveAnalysis = async () => {
    if (!analysisResults) {
      setSaveError("No analysis results to save");
      return;
    }

    setSaveLoading(true);
    setSaveError(null);

    try {
      const userId = user?.id;
      if (!userId) {
        setSaveError("You must be logged in to save analysis.");
        setSaveLoading(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/agent/save-analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          artist_id: userId,  // Use user ID instead of generated ARTIST_ID
          analysis_data: analysisResults
        }),
      });

      const result = await response.json();
      
      if (result.status === 'success') {
        setSaveSuccess(true);
        setSaveStatus('Analysis saved successfully!');
        // Refresh saved reports
        await fetchSavedReports();
      } else {
        setSaveError(result.detail || 'Failed to save analysis');
      }
    } catch (error) {
      console.error('Error saving analysis:', error);
      setSaveError('Failed to save analysis. Please try again.');
    } finally {
      setSaveLoading(false);
    }
  };

  // Function to switch to email assistant with venue data
  const handleVenueEmailClick = (venue: any) => {
    setEmailAssistantData({
      template: 'venue-booking',
      venueData: venue
    });
    setActiveTab('email');
  };

  // Venue management functions
  const handleSearchParamsChange = (params: any) => {
    setSearchParams(params);
  };

  const handleDiscoverVenues = async () => {
    if (!searchParams.location.trim()) {
      setVenuesError('Please enter a location to search for venues');
      return;
    }

    setVenuesLoading(true);
    setVenuesError(null);

    try {
      console.log('🔍 Discovering venues for:', searchParams.location);
      
      const formData = new FormData();
      formData.append('location', searchParams.location);
      formData.append('venue_types', searchParams.venueTypes === 'all' ? '' : searchParams.venueTypes);
      formData.append('artist_genre', searchParams.artistGenre);
      formData.append('capacity_range', searchParams.capacityRange === 'any' ? '' : searchParams.capacityRange);

      const response = await fetch(`${BACKEND_URL}/api/agent/discover-venues`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error:', errorText);
        throw new Error(`Failed to discover venues: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.status === 'success') {
        setVenues(data.venues || []);
        if (data.venues?.length === 0) {
          setVenuesError('No venues found for the specified location and criteria');
        }
      } else {
        throw new Error(data.detail || 'Failed to discover venues');
      }
    } catch (err) {
      console.error('❌ Error discovering venues:', err);
      setVenuesError(err instanceof Error ? err.message : 'Failed to discover venues');
    } finally {
      setVenuesLoading(false);
    }
  };

  const handleToggleFavorite = async (venue: any) => {
    console.log('🎯 handleToggleFavorite called with venue:', venue.name);
    console.log('👤 Current user:', user);
    
    if (!user?.id) {
      console.log('❌ No user ID found, cannot favorite venue');
      return;
    }

    try {
      console.log('✅ User authenticated, proceeding with favorite toggle');
      
      const venueData = {
        id: venue.id,
        name: venue.name,
        address: venue.address,
        phone: venue.phone,
        website: venue.website,
        rating: venue.rating,
        total_ratings: venue.total_ratings,
        types: venue.types,
        location: venue.location,
        estimated_capacity: venue.estimated_capacity,
        booking_difficulty: venue.booking_difficulty,
        genre_suitability: venue.genre_suitability,
        booking_approach: venue.booking_approach,
        description: venue.description,
        booking_requirements: venue.booking_requirements,
        amenities: venue.amenities
      };

      console.log('📦 Venue data prepared:', venueData);
      const isFavorited = await favoriteVenuesService.toggleFavoriteVenue(user.id, venueData);
      console.log('🔄 Favorite toggle result:', isFavorited);
      
      if (isFavorited) {
        // Add to favorites list
        setFavoriteVenues(prev => [venue, ...prev]);
        console.log('❤️ Added to favorites list');
      } else {
        // Remove from favorites list
        setFavoriteVenues(prev => prev.filter(v => v.id !== venue.id));
        console.log('🗑️ Removed from favorites list');
      }
    } catch (error) {
      console.error('❌ Error toggling favorite:', error);
    }
  };

  // Load favorite venues on component mount
  React.useEffect(() => {
    console.log('🔍 Checking user authentication for favorites...');
    console.log('👤 User object:', user);
    console.log('🆔 User ID:', user?.id);
    
    if (user?.id) {
      console.log('✅ User authenticated, loading favorite venues...');
      loadFavoriteVenues();
    } else {
      console.log('❌ No user ID found, cannot load favorites');
    }
  }, [user?.id]);

  const loadFavoriteVenues = async () => {
    if (!user?.id) return;
    
    try {
      const favorites = await favoriteVenuesService.getFavoriteVenues(user.id);
      const favoriteVenuesList = favorites.map(fav => ({
        id: fav.venue_id,
        name: fav.venue_name,
        address: fav.venue_address || '',
        phone: fav.venue_phone || '',
        website: fav.venue_website || '',
        rating: fav.venue_rating || 0,
        total_ratings: fav.venue_total_ratings || 0,
        types: fav.venue_types || [],
        location: fav.venue_location || '',
        estimated_capacity: fav.venue_estimated_capacity || '',
        booking_difficulty: fav.venue_booking_difficulty as 'easy' | 'medium' | 'hard' || 'medium',
        genre_suitability: fav.venue_genre_suitability,
        booking_approach: fav.venue_booking_approach,
        description: fav.venue_description,
        booking_requirements: fav.venue_booking_requirements || [],
        amenities: fav.venue_amenities || []
      }));
      setFavoriteVenues(favoriteVenuesList);
    } catch (error) {
      console.error('Error loading favorite venues:', error);
    }
  };

  // Financial Manager Handlers
  const handleAddBudgetItem = () => {
    if (newBudgetItem.name && newBudgetItem.amount > 0) {
      setBudgetItems([...budgetItems, { ...newBudgetItem, id: Date.now() }]);
      setNewBudgetItem({ name: '', amount: 0, type: 'production', spent: 0 });
    }
  };

  const handleRemoveBudgetItem = (id: number) => {
    setBudgetItems(budgetItems.filter(item => item.id !== id));
  };

  const handleAddGoal = () => {
    if (newGoal.description && newGoal.targetAmount > 0 && newGoal.deadline) {
      setFinancialGoals([...financialGoals, { 
        ...newGoal, 
        id: Date.now(), 
        progress: 0,
        createdAt: new Date().toISOString()
      }]);
      setNewGoal({ description: '', targetAmount: 0, deadline: '' });
    }
  };

  const handleRemoveGoal = (id: number) => {
    setFinancialGoals(financialGoals.filter(goal => goal.id !== id));
  };

  const handleExportFinancialReport = async () => {
    if (!user?.id) {
      console.error('No user ID found');
      return;
    }

    try {
      // Save data to Supabase first
      const saveSuccess = await financialService.saveFinancialData(user.id, {
        budgetItems,
        revenueEstimates,
        roiData,
        financialGoals,
        financialHealth
      });

      if (saveSuccess) {
        console.log('✅ Financial data saved to database');
      } else {
        console.error('❌ Failed to save financial data');
      }

      // Export report
      const report = {
        budgetItems,
        revenueEstimates,
        roiData,
        financialGoals,
        financialHealth,
        exportDate: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `financial-report-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting financial report:', error);
    }
  };

  // Load financial data when component mounts
  useEffect(() => {
    const loadFinancialData = async () => {
      if (user?.id) {
        const data = await financialService.loadFinancialData(user.id);
        if (data) {
          setBudgetItems(data.budgetItems);
          setRevenueEstimates(data.revenueEstimates);
          setRoiData(data.roiData);
          setFinancialGoals(data.financialGoals);
          setFinancialHealth(data.financialHealth);
          console.log('✅ Financial data loaded from database');
        }
      }
    };

    loadFinancialData();
  }, [user?.id]);

  // Show loading screen while checking onboarding status
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0f1216] pt-16">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-white text-lg">Loading your profile...</p>
          </div>
        </main>
      </div>
    );
  }

  // Show onboarding screen if not completed
  if (!hasCompletedOnboarding) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0f1216] pt-16">
        <Navbar />
        <main className="flex-grow max-w-2xl mx-auto w-full px-4 md:px-8 pt-6 pb-10">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {isEditingProfile ? "Edit Your Profile" : "Welcome to Agentic Manager"}
            </h1>
            <p className="text-xl text-gray-300">
              {isEditingProfile 
                ? "Update your artist management profile information."
                : "Let's get your AI-powered artist management set up with some basic information."
              }
            </p>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="bg-[#181c24] rounded-xl shadow-xl p-6 md:p-8 space-y-6">
            {error && (
              <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <Label htmlFor="location" className="text-white">Location / Top City</Label>
                <Input
                  id="location"
                  value={onboardingData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  placeholder="e.g., Los Angeles, CA"
                  className="bg-[#0f1216] border-gray-700 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="instagram" className="text-white">Instagram Handle</Label>
                  <Input
                    id="instagram"
                    value={onboardingData.instagram_handle}
                    onChange={(e) => handleInputChange("instagram_handle", e.target.value)}
                    placeholder="@yourusername"
                    className="bg-[#0f1216] border-gray-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="twitter" className="text-white">Twitter Handle</Label>
                  <Input
                    id="twitter"
                    value={onboardingData.twitter_handle}
                    onChange={(e) => handleInputChange("twitter_handle", e.target.value)}
                    placeholder="@yourusername"
                    className="bg-[#0f1216] border-gray-700 text-white"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="youtube" className="text-white">YouTube Channel</Label>
                <Input
                  id="youtube"
                  value={onboardingData.youtube_channel}
                  onChange={(e) => handleInputChange("youtube_channel", e.target.value)}
                  placeholder="Channel name or URL"
                  className="bg-[#0f1216] border-gray-700 text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="genre" className="text-white">Primary Genre</Label>
                  <Select onValueChange={(value) => handleInputChange("genre", value)}>
                    <SelectTrigger className="bg-[#0f1216] border-gray-700 text-white">
                      <SelectValue placeholder="Select genre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hip-hop">Hip-Hop</SelectItem>
                      <SelectItem value="pop">Pop</SelectItem>
                      <SelectItem value="rock">Rock</SelectItem>
                      <SelectItem value="r&b">R&B</SelectItem>
                      <SelectItem value="electronic">Electronic</SelectItem>
                      <SelectItem value="indie">Indie</SelectItem>
                      <SelectItem value="country">Country</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="career_stage" className="text-white">Career Stage</Label>
                  <Select onValueChange={(value) => handleInputChange("career_stage", value)}>
                    <SelectTrigger className="bg-[#0f1216] border-gray-700 text-white">
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="emerging">Emerging (0-1K followers)</SelectItem>
                      <SelectItem value="developing">Developing (1K-10K followers)</SelectItem>
                      <SelectItem value="established">Established (10K-100K followers)</SelectItem>
                      <SelectItem value="mainstream">Mainstream (100K+ followers)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="goals" className="text-white">Primary Goals</Label>
                <Textarea
                  id="goals"
                  value={onboardingData.goals}
                  onChange={(e) => handleInputChange("goals", e.target.value)}
                  placeholder="e.g., Increase streaming numbers, book more venues, grow social media following..."
                  className="bg-[#0f1216] border-gray-700 text-white"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-4">
              {isEditingProfile && (
                <Button 
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setHasCompletedOnboarding(true);
                  }}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </Button>
              )}
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className={`${isEditingProfile ? 'flex-1' : 'w-full'} bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white text-lg py-3 disabled:opacity-50`}
              >
                {isSubmitting 
                  ? (isEditingProfile ? "Updating..." : "Setting up...") 
                  : (isEditingProfile ? "Update Profile" : "Complete Setup & Enter Agentic Manager")
                }
              </Button>
            </div>
          </form>
        </main>
        <Footer />
      </div>
    );
  }

  // Main dashboard with improved styling and tabs
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#0f1216] via-[#1a1d26] to-[#0f1216] pt-16">
      <Navbar />
      
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-[#181c24] via-[#1a1f2e] to-[#181c24] border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <Button
                onClick={() => navigate('/dashboard')}
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-white hover:bg-white/5 rounded-xl"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="h-8 w-px bg-gradient-to-b from-transparent via-gray-700 to-transparent hidden sm:block" />
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Agentic Manager</h1>
                  <span className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-xs font-medium text-blue-400">AI Active</span>
                  </span>
                </div>
                <p className="text-gray-500 text-xs sm:text-sm mt-0.5">AI-Powered Artist Management Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-4 text-xs text-gray-500 mr-4">
                <span className="flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5" />
                  Dual LLM
                </span>
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" />
                  40-Feature DSP
                </span>
              </div>
              <Button
                onClick={() => {
                  setIsEditingProfile(true);
                  setHasCompletedOnboarding(false);
                }}
                variant="outline"
                className="text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:border-blue-500/50 text-sm rounded-xl transition-all"
              >
                Edit Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-8 py-4 md:py-6">
        {/* Enhanced Tabs */}
        <div className="mb-6 md:mb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-[#0f1216]/80 backdrop-blur-sm border border-white/5 rounded-xl p-1 gap-1">
              <TabsTrigger 
                value="audio" 
                className="flex items-center gap-1.5 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20 rounded-lg text-xs sm:text-sm transition-all"
              >
                <Music className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">MP3 Analysis</span>
                <span className="sm:hidden">Audio</span>
              </TabsTrigger>
              <TabsTrigger 
                value="venues" 
                className="flex items-center gap-1.5 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20 rounded-lg text-xs sm:text-sm transition-all"
              >
                <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Target Venues</span>
                <span className="sm:hidden">Venues</span>
              </TabsTrigger>
              <TabsTrigger 
                value="email" 
                className="flex items-center gap-1.5 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20 rounded-lg text-xs sm:text-sm transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Email Assistant</span>
                <span className="sm:hidden">Email</span>
              </TabsTrigger>
              <TabsTrigger 
                value="financial" 
                className="flex items-center gap-1.5 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20 rounded-lg text-xs sm:text-sm transition-all"
              >
                <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Financial Manager</span>
                <span className="sm:hidden">Finance</span>
              </TabsTrigger>
            </TabsList>

            {/* MP3 Analysis Tab */}
            <TabsContent value="audio" className="space-y-4 md:space-y-6">
              <div className="text-center mb-6 md:mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">MP3 Audio Analysis</h2>
                <p className="text-base sm:text-lg text-gray-300">
                  Upload your latest track and get instant AI-powered insights
                </p>
              </div>

              {/* File Upload Area */}
              <Card className="bg-[#0f1216]/50 backdrop-blur-sm border-2 border-dashed border-gray-700 hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/5">
                <CardContent className="p-8">
                  <div 
                    className="text-center cursor-pointer"
                    onDrop={handleFileDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => document.getElementById('file-input')?.click()}
                  >
                    <input
                      id="file-input"
                      type="file"
                      accept=".mp3,audio/mpeg"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <Upload className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {uploadedFile ? uploadedFile.name : "Drop your MP3 file here"}
                    </h3>
                    <p className="text-gray-400">or click to browse (Max 20MB)</p>
                  </div>
                </CardContent>
              </Card>

              {/* Upload Progress */}
              {isAnalyzing && (
                <Card className="bg-[#0f1216] border border-gray-700">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium">Analyzing audio...</span>
                        <span className="text-purple-400 font-semibold">{uploadProgress}%</span>
                      </div>
                      <Progress value={uploadProgress} className="w-full" />
                      
                      {/* Analysis Time Disclaimer */}
                      <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <Clock className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="text-blue-300 font-medium mb-1">Analysis in Progress</h4>
                            <p className="text-blue-200 text-sm mb-2">
                              This analysis typically takes 30-45 seconds to complete. While you wait, feel free to explore the other Agentic Manager tabs:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline" className="text-blue-300 border-blue-400 bg-blue-900/20">
                                <Target className="w-3 h-3 mr-1" />
                                Target Venues
                              </Badge>
                              <Badge variant="outline" className="text-blue-300 border-blue-400 bg-blue-900/20">
                                <MessageSquare className="w-3 h-3 mr-1" />
                                Email Assistant
                              </Badge>
                              <Badge variant="outline" className="text-blue-300 border-blue-400 bg-blue-900/20">
                                <DollarSign className="w-3 h-3 mr-1" />
                                Financial Manager
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Analysis Error */}
              {analysisError && (
                <Card className="bg-red-900/20 border border-red-500">
                  <CardContent className="p-4">
                    <div className="text-red-400">{analysisError}</div>
                  </CardContent>
                </Card>
              )}

              {/* Complete Analysis Display */}
              {analysisResults && (
                <div className="space-y-6">
                  <CompleteAnalysisDisplay 
                    analysis={analysisResults} 
                    isSaved={analysisResults.is_saved}
                  />
                  
                  {/* Save Analysis Button - only show if not saved */}
                  {!analysisResults.is_saved && (
                    <div className="flex justify-end">
                      <Button
                        onClick={handleSaveAnalysis}
                        disabled={saveLoading}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3"
                      >
                        {saveLoading ? 'Saving...' : 'Save Analysis'}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Saved Reports Section */}
              <Card className="bg-[#181c24] border border-purple-700">
                <CardHeader>
                  <CardTitle className="text-purple-300">Saved Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  {fetchReportsLoading ? (
                    <div className="text-gray-400">Loading reports...</div>
                  ) : fetchReportsError ? (
                    <div className="text-red-500">{fetchReportsError}</div>
                  ) : savedReports.length === 0 ? (
                    <div className="text-gray-400">No saved reports yet.</div>
                  ) : (
                    <ul className="divide-y divide-purple-900/40">
                      {savedReports.map((report, idx) => (
                        <li key={report.id || idx} className="py-4">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2">
                            <div>
                              <span className="font-semibold text-white">
                                {report.complete_analysis_json?.basic_info?.filename || `Track Analysis #${report.id?.slice(-8)}`}
                              </span>
                              <span className="text-gray-400 ml-2">
                                {report.updated_at ? new Date(report.updated_at).toLocaleString() : 
                                 report.created_at ? new Date(report.created_at).toLocaleString() : 
                                 'Recent'}
                              </span>
                            </div>
                            <div className="flex gap-2 md:gap-4 mt-2 md:mt-0 flex-wrap">
                              <Badge variant="outline" className="text-blue-400 border-blue-400 text-xs">BPM: {report.pyaudio_bpm ?? report.bpm ?? 'N/A'}</Badge>
                              <Badge variant="outline" className="text-green-400 border-green-400 text-xs">Energy: {report.pyaudio_energy_mean ?? report.energy ?? 'N/A'}</Badge>
                              <Badge variant="outline" className="text-yellow-400 border-yellow-400 text-xs">Loudness: {report.pyaudio_loudness ?? report.loudness ?? 'N/A'}</Badge>
                              <Badge variant="outline" className="text-purple-400 border-purple-400 text-xs">Key: {report.pyaudio_key ?? report.key ?? 'N/A'}</Badge>
                            </div>
                          </div>
                          
                          {/* Show commercial potential if available */}
                          {report.gemini_insights_json?.track_summary?.commercial_potential && (
                            <div className="mt-2">
                              <span className="text-gray-400">Commercial Potential: </span>
                              <span className={`font-semibold ${
                                report.gemini_insights_json.track_summary.commercial_potential.toLowerCase() === 'high' ? 'text-green-400' :
                                report.gemini_insights_json.track_summary.commercial_potential.toLowerCase() === 'medium' ? 'text-yellow-400' :
                                'text-red-400'
                              }`}>
                                {report.gemini_insights_json.track_summary.commercial_potential.toUpperCase()}
                              </span>
                            </div>
                          )}
                          
                          {/* Show top strength if available */}
                          {report.gemini_insights_json?.track_summary?.strengths?.[0] && (
                            <div className="mt-1 text-sm text-gray-300">
                              <span className="text-green-400">✓ </span>
                              {report.gemini_insights_json.track_summary.strengths[0]}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              {/* Similar Artists Section */}
              <SimilarArtistsDisplay 
                geminiInsights={analysisResults?.gemini_insights}
                isLoading={isAnalyzing}
              />
            </TabsContent>

            {/* Target Venues Tab */}
            <TabsContent value="venues" className="space-y-4 md:space-y-6">
              <div className="text-center mb-6 md:mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Target Venues</h2>
                <p className="text-base sm:text-lg text-gray-300">
                  Discover the best venues for your music and get booking recommendations
                </p>
              </div>

              <TargetVenuesDisplay 
                artistProfile={artistProfile} 
                onVenueEmailClick={handleVenueEmailClick}
                venues={venues}
                favoriteVenues={favoriteVenues}
                loading={venuesLoading}
                error={venuesError}
                searchParams={searchParams}
                onSearchParamsChange={handleSearchParamsChange}
                onDiscoverVenues={handleDiscoverVenues}
                onToggleFavorite={handleToggleFavorite}
              />
            </TabsContent>

            {/* Email Pitch Assistant Tab */}
            <TabsContent value="email" className="space-y-4 md:space-y-6">
              <div className="text-center mb-6 md:mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Email Pitch Assistant</h2>
                <p className="text-base sm:text-lg text-gray-300">
                  Generate professional email pitches for venues, promoters, and industry contacts
                </p>
              </div>

              <EmailPitchAssistant 
                artistProfile={artistProfile} 
                initialData={emailAssistantData}
              />
            </TabsContent>

            {/* Financial Manager Tab */}
            <TabsContent value="financial" className="space-y-4 md:space-y-6">
              <div className="text-center mb-6 md:mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Financial Manager</h2>
                <p className="text-base sm:text-lg text-gray-300">
                  Budget, track expenses, estimate profits, and plan your financial success
                </p>
              </div>

              {/* AI Manager Financial Planning Section */}
              <Card className="bg-[#181c24] border border-purple-700">
                <CardHeader>
                  <CardTitle className="text-purple-300 flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    AI Manager - Comprehensive Financial Planning
                  </CardTitle>
                  <p className="text-gray-400 text-sm">Get data-driven financial planning using your artist profile and metrics</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Financial Planning Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Input 
                        placeholder="Monthly Income ($)" 
                        type="number"
                        value={getNumberDisplayValue(aiManagerData.monthlyIncome)}
                        onChange={(e) => handleNumberInputChange('monthlyIncome', e.target.value, setAiManagerData)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <Input 
                        placeholder="Current Savings ($)" 
                        type="number"
                        value={getNumberDisplayValue(aiManagerData.currentSavings)}
                        onChange={(e) => handleNumberInputChange('currentSavings', e.target.value, setAiManagerData)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <Input 
                        placeholder="Monthly Expenses ($)" 
                        type="number"
                        value={getNumberDisplayValue(aiManagerData.monthlyExpenses)}
                        onChange={(e) => handleNumberInputChange('monthlyExpenses', e.target.value, setAiManagerData)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div className="space-y-3">
                      <Select value={aiManagerData.careerStage} onValueChange={(value) => setAiManagerData({...aiManagerData, careerStage: value})}>
                        <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                          <SelectValue placeholder="Career Stage" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="emerging">Emerging Artist</SelectItem>
                          <SelectItem value="established">Established Artist</SelectItem>
                          <SelectItem value="independent">Independent Artist</SelectItem>
                          <SelectItem value="signed">Signed Artist</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input 
                        placeholder="Music Genre" 
                        value={aiManagerData.genre}
                        onChange={(e) => setAiManagerData({...aiManagerData, genre: e.target.value})}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                      <Textarea 
                        placeholder="Financial Goals (e.g., Save $10K for album production, Tour Europe next year)"
                        value={aiManagerData.goals}
                        onChange={(e) => setAiManagerData({...aiManagerData, goals: e.target.value})}
                        className="bg-gray-800 border-gray-700 text-white min-h-[80px]"
                      />
                    </div>
                  </div>

                  {/* Generate Plan Button */}
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700" 
                    onClick={generateAiFinancialPlan}
                    disabled={isGeneratingAiPlan}
                  >
                    {isGeneratingAiPlan ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating AI Financial Plan...
                      </>
                    ) : (
                      <>
                        <Brain className="w-4 h-4 mr-2" />
                        Generate Comprehensive AI Financial Plan
                      </>
                    )}
                  </Button>

                  {/* Error Message */}
                  {aiPlanError && (
                    <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg">
                      <p className="text-red-400 text-sm">{aiPlanError}</p>
                    </div>
                  )}

                  {/* Generated Plan */}
                  {aiFinancialPlan && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-2xl font-bold text-purple-300">Your Financial Plan</h4>
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                          <span className="text-sm text-gray-400">AI Generated</span>
                        </div>
                      </div>

                      {/* Current Financial Status Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-blue-100 text-sm">Monthly Income</p>
                              <p className="text-2xl font-bold">${parseFinancialPlan(aiFinancialPlan).currentStatus.monthlyIncome.toLocaleString()}</p>
                            </div>
                            <div className="text-blue-200">
                              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                              </svg>
                            </div>
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-green-100 text-sm">Disposable Income</p>
                              <p className="text-2xl font-bold">${parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome.toLocaleString()}</p>
                            </div>
                            <div className="text-green-200">
                              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                              </svg>
                            </div>
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-purple-100 text-sm">Savings Rate</p>
                              <p className="text-2xl font-bold">{parseFinancialPlan(aiFinancialPlan).currentStatus.savingsRate.toFixed(1)}%</p>
                            </div>
                            <div className="text-purple-200">
                              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Goals Section */}
                      <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-purple-500/30">
                        <h4 className="text-lg font-semibold text-purple-300 mb-4 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                          </svg>
                          Your Goals
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {parseFinancialPlan(aiFinancialPlan).goals.length > 0 ? (
                            parseFinancialPlan(aiFinancialPlan).goals.map((goal, index) => (
                              <div key={index} className="bg-gradient-to-r from-purple-900/50 to-purple-800/50 p-4 rounded-lg border border-purple-500/30">
                                <div className="flex items-center">
                                  <div className="w-3 h-3 bg-purple-400 rounded-full mr-3"></div>
                                  <span className="text-gray-200 font-medium">{goal}</span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="bg-gradient-to-r from-purple-900/50 to-purple-800/50 p-4 rounded-lg border border-purple-500/30">
                              <div className="flex items-center">
                                <div className="w-3 h-3 bg-purple-400 rounded-full mr-3"></div>
                                <span className="text-gray-200 font-medium">Achieve financial goals</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Timeline Section */}
                      <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-purple-500/30">
                        <h4 className="text-lg font-semibold text-purple-300 mb-4 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                          </svg>
                          Achievement Timeline
                        </h4>
                        <div className="space-y-4">
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                              1
                            </div>
                            <div className="flex-1 bg-gray-700 p-4 rounded-lg">
                              <h5 className="font-semibold text-gray-200">Foundation Building (Months 1-3)</h5>
                              <div className="text-gray-400 text-sm mt-2 space-y-1">
                                <p>• Build emergency fund of ${parseFinancialPlan(aiFinancialPlan).currentStatus.emergencyFundTarget.toLocaleString()}</p>
                                <p>• Purchase essential equipment (microphone, interface, headphones)</p>
                                <p>• Set up professional social media accounts</p>
                                <p>• Create consistent content schedule</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                              2
                            </div>
                            <div className="flex-1 bg-gray-700 p-4 rounded-lg">
                              <h5 className="font-semibold text-gray-200">Goal Achievement (Months 4-6)</h5>
                              <div className="text-gray-400 text-sm mt-2 space-y-1">
                                <p>• Save ${(parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome * 3).toLocaleString()} towards your goals</p>
                                <p>• Invest in professional photoshoot and press materials</p>
                                <p>• Start music video production</p>
                                <p>• Build local venue relationships</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                              3
                            </div>
                            <div className="flex-1 bg-gray-700 p-4 rounded-lg">
                              <h5 className="font-semibold text-gray-200">Growth Phase (Months 7-9)</h5>
                              <div className="text-gray-400 text-sm mt-2 space-y-1">
                                <p>• Scale up revenue streams and investments</p>
                                <p>• Launch merchandise line</p>
                                <p>• Secure regular performance opportunities</p>
                                <p>• Develop brand partnerships</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                              4
                            </div>
                            <div className="flex-1 bg-gray-700 p-4 rounded-lg">
                              <h5 className="font-semibold text-gray-200">Optimization (Months 10-12)</h5>
                              <div className="text-gray-400 text-sm mt-2 space-y-1">
                                <p>• Achieve sustainable income and long-term goals</p>
                                <p>• Plan regional tour with ${(parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome * 6).toLocaleString()} budget</p>
                                <p>• Hire manager/booking agent for scaling</p>
                                <p>• Build passive income streams</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Investment Allocation Chart */}
                      <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-purple-500/30">
                        <h4 className="text-lg font-semibold text-purple-300 mb-4 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/>
                          </svg>
                          Investment Strategy
                        </h4>
                        
                        {/* Investment Allocation Chart */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          <div className="text-center">
                            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <span className="text-white font-bold text-sm">40%</span>
                            </div>
                            <p className="text-sm text-gray-400">Equipment & Production</p>
                          </div>
                          <div className="text-center">
                            <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <span className="text-white font-bold text-sm">30%</span>
                            </div>
                            <p className="text-sm text-gray-400">Marketing & Promotion</p>
                          </div>
                          <div className="text-center">
                            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <span className="text-white font-bold text-sm">20%</span>
                            </div>
                            <p className="text-sm text-gray-400">Professional Development</p>
                          </div>
                          <div className="text-center">
                            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <span className="text-white font-bold text-sm">10%</span>
                            </div>
                            <p className="text-sm text-gray-400">Emergency Fund</p>
                          </div>
                        </div>

                        {/* Detailed Investment Breakdown */}
                        <div className="space-y-4">
                          <div className="bg-gray-700 p-4 rounded-lg">
                            <h5 className="text-blue-300 font-semibold mb-2 flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                              </svg>
                                                             Equipment & Production (40% - ${(parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome * 0.4).toLocaleString()}/month)
                            </h5>
                            <div className="text-sm text-gray-300 space-y-1">
                              <p>• Professional microphone ($200-500) for studio-quality recordings</p>
                              <p>• Audio interface ($150-300) for computer-based production</p>
                              <p>• Studio headphones ($100-200) for mixing and monitoring</p>
                              <p>• Basic lighting setup ($200-400) for video content</p>
                              <p>• Music production software ($100-300) for beat making</p>
                            </div>
                          </div>

                          <div className="bg-gray-700 p-4 rounded-lg">
                            <h5 className="text-purple-300 font-semibold mb-2 flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                              </svg>
                                                             Marketing & Promotion (30% - ${(parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome * 0.3).toLocaleString()}/month)
                            </h5>
                            <div className="text-sm text-gray-300 space-y-1">
                              <p>• Social media ads ($100-200/month) for audience growth</p>
                              <p>• Professional photoshoot ($300-500) for press materials</p>
                              <p>• Music video production ($500-1000) for visual content</p>
                              <p>• Website development ($200-400) for online presence</p>
                              <p>• Press kit and promotional materials ($100-200)</p>
                            </div>
                          </div>

                          <div className="bg-gray-700 p-4 rounded-lg">
                            <h5 className="text-green-300 font-semibold mb-2 flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                              </svg>
                                                             Professional Development (20% - ${(parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome * 0.2).toLocaleString()}/month)
                            </h5>
                            <div className="text-sm text-gray-300 space-y-1">
                              <p>• Music production courses ($50-100/month) for skill development</p>
                              <p>• Vocal lessons ($80-150/month) for performance improvement</p>
                              <p>• Music business workshops ($100-200) for industry knowledge</p>
                              <p>• Networking events and conferences ($200-400/year)</p>
                              <p>• Legal consultation ($100-200) for contract review</p>
                            </div>
                          </div>

                          <div className="bg-gray-700 p-4 rounded-lg">
                            <h5 className="text-orange-300 font-semibold mb-2 flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"/>
                              </svg>
                                                             Emergency Fund (10% - ${(parseFinancialPlan(aiFinancialPlan).currentStatus.disposableIncome * 0.1).toLocaleString()}/month)
                            </h5>
                            <div className="text-sm text-gray-300 space-y-1">
                              <p>• High-yield savings account for 6 months of expenses</p>
                              <p>• Equipment insurance for valuable gear</p>
                              <p>• Health insurance for medical emergencies</p>
                              <p>• Backup funds for unexpected opportunities</p>
                              <p>• Tax preparation and filing costs</p>
                            </div>
                          </div>
                        </div>

                        {/* Career Stage Specific Advice */}
                        <div className="mt-6 bg-gradient-to-r from-purple-900/50 to-blue-900/50 p-4 rounded-lg border border-purple-500/30">
                          <h5 className="text-purple-200 font-semibold mb-3">Emerging Artist Strategy</h5>
                          <div className="text-sm text-gray-300 space-y-2">
                            <p>As an emerging artist, focus on building your foundation first. Prioritize equipment that will last you 2-3 years, and invest heavily in your online presence. Your goal is to create professional-quality content that showcases your talent.</p>
                            <p>Key priorities: Professional recordings, consistent social media content, and building relationships with other artists and industry professionals.</p>
                          </div>
                        </div>
                      </div>

                      {/* Success Metrics */}
                      <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-purple-500/30">
                        <h4 className="text-lg font-semibold text-purple-300 mb-4 flex items-center">
                          <svg className="w-5 h-5 mr-2 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                          </svg>
                          Success Metrics
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span className="text-gray-300">Monthly revenue growth</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span className="text-gray-300">Emergency fund progress</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                            <span className="text-gray-300">Audience engagement</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                            <span className="text-gray-300">Investment returns</span>
                          </div>
                        </div>
                      </div>


                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Budget Planner Section */}
              <Card className="bg-[#181c24] border border-purple-700">
                <CardHeader>
                  <CardTitle className="text-purple-300 flex items-center gap-2">
                    <Calculator className="w-5 h-5" />
                    Budget Planner
                  </CardTitle>
                  <p className="text-gray-400 text-sm">Plan and allocate funds for upcoming projects</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add Budget Item */}
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Item name (e.g., Studio Time)" 
                      value={newBudgetItem.name}
                      onChange={(e) => setNewBudgetItem({...newBudgetItem, name: e.target.value})}
                      className="flex-1 bg-gray-800 border-gray-700 text-white"
                    />
                    <Input 
                      placeholder="Budget Amount" 
                      type="number"
                      value={getNumberDisplayValue(newBudgetItem.amount)}
                      onChange={(e) => handleNumberInputChange('amount', e.target.value, setNewBudgetItem)}
                      className="w-24 bg-gray-800 border-gray-700 text-white"
                    />
                    <Input 
                      placeholder="Spent Amount" 
                      type="number"
                      value={getNumberDisplayValue(newBudgetItem.spent)}
                      onChange={(e) => handleNumberInputChange('spent', e.target.value, setNewBudgetItem)}
                      className="w-24 bg-gray-800 border-gray-700 text-white"
                    />
                    <Select value={newBudgetItem.type} onValueChange={(value) => setNewBudgetItem({...newBudgetItem, type: value})}>
                      <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="production">Production</SelectItem>
                        <SelectItem value="promotion">Promotion</SelectItem>
                        <SelectItem value="touring">Touring</SelectItem>
                        <SelectItem value="misc">Misc</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={handleAddBudgetItem}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Budget Items List */}
                  <div className="space-y-2">
                    {budgetItems.map((item) => (
                      <div key={item.id} className="p-3 bg-gray-800 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className={
                              item.type === 'production' ? 'text-blue-400 border-blue-400' :
                              item.type === 'promotion' ? 'text-green-400 border-green-400' :
                              item.type === 'touring' ? 'text-purple-400 border-purple-400' :
                              'text-gray-400 border-gray-400'
                            }>
                              {item.type}
                            </Badge>
                            <span className="text-white font-medium">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-green-400 font-semibold">${item.amount.toLocaleString()}</span>
                            <span className="text-gray-400">/</span>
                            <span className="text-yellow-400 font-semibold">${item.spent.toLocaleString()}</span>
                            <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300" onClick={() => handleRemoveBudgetItem(item.id)}>
                              <Minus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <span>Progress: {item.amount > 0 ? Math.round((item.spent / item.amount) * 100) : 0}%</span>
                          <span>•</span>
                          <span>Remaining: ${Math.max(0, item.amount - item.spent).toLocaleString()}</span>
                        </div>
                        <Progress 
                          value={item.amount > 0 ? (item.spent / item.amount) * 100 : 0} 
                          className="mt-2"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Budget Summary */}
                  <div className="border-t border-gray-700 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Total Budget:</span>
                      <span className="text-xl font-bold text-green-400">
                        ${budgetItems.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}
                      </span>
                    </div>
                    <Progress 
                      value={financialHealth.projectFundingProgress} 
                      className="mt-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Revenue Estimator Section */}
              <Card className="bg-[#181c24] border border-blue-700">
                <CardHeader>
                  <CardTitle className="text-blue-300 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Revenue Estimator
                  </CardTitle>
                  <p className="text-gray-400 text-sm">Estimate expected earnings across various revenue streams</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-300">Projected Streams</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(revenueEstimates.projectedStreams)}
                        onChange={(e) => handleNumberInputChange('projectedStreams', e.target.value, setRevenueEstimates)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300">Merch Revenue ($)</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(revenueEstimates.merchProfitMargin)}
                        onChange={(e) => handleNumberInputChange('merchProfitMargin', e.target.value, setRevenueEstimates)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300">Ticket Price ($)</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(revenueEstimates.ticketPrice)}
                        onChange={(e) => handleNumberInputChange('ticketPrice', e.target.value, setRevenueEstimates)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300">Venue Capacity</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(revenueEstimates.venueCapacity)}
                        onChange={(e) => handleNumberInputChange('venueCapacity', e.target.value, setRevenueEstimates)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                  </div>

                  {/* Revenue Summary */}
                  <div className="bg-gray-800 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Streaming Revenue:</span>
                      <span className="text-blue-400">
                        ${(revenueEstimates.projectedStreams * 0.004).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Ticket Sales:</span>
                      <span className="text-green-400">
                        ${(revenueEstimates.ticketPrice * revenueEstimates.venueCapacity).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Merch Revenue:</span>
                      <span className="text-purple-400">
                        ${revenueEstimates.merchProfitMargin.toFixed(2)}
                      </span>
                    </div>
                    <div className="border-t border-gray-700 pt-2">
                      <div className="flex justify-between font-semibold">
                        <span className="text-white">Total Projected Revenue:</span>
                        <span className="text-yellow-400">
                          ${(
                            (revenueEstimates.projectedStreams * 0.004) +
                            (revenueEstimates.ticketPrice * revenueEstimates.venueCapacity) +
                            revenueEstimates.merchProfitMargin
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* ROI Calculator Section */}
              <Card className="bg-[#181c24] border border-yellow-700">
                <CardHeader>
                  <CardTitle className="text-yellow-300 flex items-center gap-2">
                    <Calculator className="w-5 h-5" />
                    ROI Calculator
                  </CardTitle>
                  <p className="text-gray-400 text-sm">Predict return on investment for artists and fan-investors</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-gray-300">Total Cost ($)</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(roiData.totalCost)}
                        onChange={(e) => handleNumberInputChange('totalCost', e.target.value, setRoiData)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300">Expected Revenue ($)</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(roiData.expectedRevenue)}
                        onChange={(e) => handleNumberInputChange('expectedRevenue', e.target.value, setRoiData)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-300">Equity % Promised</Label>
                      <Input 
                        type="number"
                        placeholder="0"
                        value={getNumberDisplayValue(roiData.equityPercent)}
                        onChange={(e) => handleNumberInputChange('equityPercent', e.target.value, setRoiData)}
                        className="bg-gray-800 border-gray-700 text-white"
                      />
                    </div>
                  </div>

                  {/* ROI Results */}
                  <div className="bg-gray-800 rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-300">ROI for Fan:</span>
                      <span className="text-green-400 font-semibold">
                        {roiData.totalCost > 0 ? 
                          (((roiData.expectedRevenue * roiData.equityPercent / 100) - roiData.totalCost) / roiData.totalCost * 100).toFixed(1) + '%' : 
                          '0%'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Breakeven Point:</span>
                      <span className="text-blue-400 font-semibold">
                        ${roiData.totalCost > 0 ? roiData.totalCost.toLocaleString() : '0'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Artist Margin:</span>
                      <span className="text-purple-400 font-semibold">
                        ${roiData.expectedRevenue > 0 ? 
                          (roiData.expectedRevenue * (100 - roiData.equityPercent) / 100).toFixed(2) : 
                          '0'
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Goal Tracker Section */}
              <Card className="bg-[#181c24] border border-green-700">
                <CardHeader>
                  <CardTitle className="text-green-300 flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Goal Tracker
                  </CardTitle>
                  <p className="text-gray-400 text-sm">Set financial goals and track them over time</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add Goal */}
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Goal description (e.g., Earn $5K/month from music)" 
                      value={newGoal.description}
                      onChange={(e) => setNewGoal({...newGoal, description: e.target.value})}
                      className="flex-1 bg-gray-800 border-gray-700 text-white"
                    />
                    <Input 
                      placeholder="Target amount" 
                      type="number"
                      value={getNumberDisplayValue(newGoal.targetAmount)}
                      onChange={(e) => handleNumberInputChange('targetAmount', e.target.value, setNewGoal)}
                      className="w-32 bg-gray-800 border-gray-700 text-white"
                    />
                    <Input 
                      placeholder="Deadline" 
                      type="date"
                      value={newGoal.deadline}
                      onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
                      className="w-40 bg-gray-800 border-gray-700 text-white"
                    />
                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={handleAddGoal}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Goals List */}
                  <div className="space-y-3">
                    {financialGoals.map((goal) => (
                      <div key={goal.id} className="p-4 bg-gray-800 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-green-400" />
                            <span className="text-white font-medium">{goal.description}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-blue-400 border-blue-400">
                              ${goal.targetAmount.toLocaleString()}
                            </Badge>
                            <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300" onClick={() => handleRemoveGoal(goal.id)}>
                              <Minus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {goal.deadline}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {goal.progress}% Complete
                          </div>
                        </div>
                        <Progress value={goal.progress} className="mt-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Export Section */}
              <div className="flex justify-end">
                <Button className="bg-purple-600 hover:bg-purple-700" onClick={handleExportFinancialReport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Financial Report
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AgenticManagerDashboard;