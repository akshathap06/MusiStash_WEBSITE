// API Configuration — Self-hosted stack
// API Gateway handles: C++ engine, learning DB, Redis cache, Ollama LLM, MusicBrainz
// In production the frontend is served from the same origin as the API, so empty string works.
export const BACKEND_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL ||
  (import.meta.env.MODE === 'development' ? 'http://localhost:8000' : '');

// Direct C++ engine access (for audio uploads that bypass the gateway)
export const AIE_ENGINE_URL = import.meta.env.VITE_AIE_URL || 'http://localhost:8090';

export const API_ENDPOINTS = {
  analyzeArtist: (name: string) =>
    `${BACKEND_URL}/analyze-artist/${encodeURIComponent(name)}`,
  uploadTrack: () => `${BACKEND_URL}/api/agent/upload-track`,
  trialAnalyze: () => `${BACKEND_URL}/api/trial/analyze-audio`,
  venueRecommendations: () => `${BACKEND_URL}/api/agent/venue-recommendations`,
  emailDrafts: () => `${BACKEND_URL}/api/agent/email-drafts`,
  financialPlan: () => `${BACKEND_URL}/api/ai-manager/financial-plan`,
  feedback: () => `${BACKEND_URL}/api/feedback`,
  learningStats: () => `${BACKEND_URL}/api/learning/stats`,
  similarAnalyses: (id: string, k?: number) =>
    `${BACKEND_URL}/api/similar-analyses?analysis_id=${id}${k ? `&k=${k}` : ''}`,
  capabilities: () => `${BACKEND_URL}/api/audio-analysis-capabilities`,
  health: () => `${BACKEND_URL}/health`,
  engineHealth: () => `${AIE_ENGINE_URL}/health`,
  engineAnalyze: () => `${AIE_ENGINE_URL}/v1/analyze`,

  // MusiStash AI
  aiAnalyze: () => `${BACKEND_URL}/api/ai/analyze`,
  aiArtistIntelligence: (name: string) =>
    `${BACKEND_URL}/api/ai/artist-intelligence/${encodeURIComponent(name)}`,
  aiGrowthProjection: () => `${BACKEND_URL}/api/ai/growth-projection`,
  aiROIEstimate: () => `${BACKEND_URL}/api/ai/roi-estimate`,
  aiCareerStrategy: () => `${BACKEND_URL}/api/ai/career-strategy`,
  aiMarketBenchmarks: (genre: string) =>
    `${BACKEND_URL}/api/ai/market-benchmarks/${encodeURIComponent(genre)}`,
  aiInvestorMatches: (name: string) =>
    `${BACKEND_URL}/api/ai/investor-matches/${encodeURIComponent(name)}`,
  aiTrainingCollect: () => `${BACKEND_URL}/api/ai/training/collect`,
  aiTrainingStats: () => `${BACKEND_URL}/api/ai/training/stats`,

  // Developer Training Portal
  trainingDashboard: () => `${BACKEND_URL}/api/training/dashboard`,
  trainingImportArtists: () => `${BACKEND_URL}/api/training/import/artists`,
  trainingImportCSV: () => `${BACKEND_URL}/api/training/import/artists-csv`,
  trainingImportSpotify: () => `${BACKEND_URL}/api/training/import/spotify-lookup`,
  trainingAddData: () => `${BACKEND_URL}/api/training/data/add`,
  trainingAddInvestment: () => `${BACKEND_URL}/api/training/data/investment-outcome`,
  trainingAddBenchmark: () => `${BACKEND_URL}/api/training/data/benchmark`,
  trainingValidate: () => `${BACKEND_URL}/api/training/data/validate`,
  trainingDeleteData: (id: string) => `${BACKEND_URL}/api/training/data/${id}`,
  trainingBrowseArtists: () => `${BACKEND_URL}/api/training/browse/artists`,
  trainingBrowseData: () => `${BACKEND_URL}/api/training/browse/training-data`,
  trainingBrowseBenchmarks: () => `${BACKEND_URL}/api/training/browse/benchmarks`,
  trainingBrowseInvestments: () => `${BACKEND_URL}/api/training/browse/investment-outcomes`,
  trainingRecalcBenchmarks: () => `${BACKEND_URL}/api/training/recalculate-benchmarks`,
  trainingCollectAll: () => `${BACKEND_URL}/api/training/collect-all`,

  // Discovery Agent
  agentStatus: () => `${BACKEND_URL}/api/training/agent/status`,
  agentRun: () => `${BACKEND_URL}/api/training/agent/run`,
  agentRunSync: () => `${BACKEND_URL}/api/training/agent/run-sync`,
  agentQuick: () => `${BACKEND_URL}/api/training/agent/quick`,
  schedulerStatus: () => `${BACKEND_URL}/api/training/agent/scheduler/status`,
  schedulerStart: () => `${BACKEND_URL}/api/training/agent/scheduler/start`,
  schedulerStop: () => `${BACKEND_URL}/api/training/agent/scheduler/stop`,

  // Discovery Queue
  agentQueue: () => `${BACKEND_URL}/api/training/agent/queue`,
  agentQueueStats: () => `${BACKEND_URL}/api/training/agent/queue/stats`,
  agentQueueApprove: () => `${BACKEND_URL}/api/training/agent/queue/approve`,
  agentQueueReject: () => `${BACKEND_URL}/api/training/agent/queue/reject`,
  agentQueueApproveAll: () => `${BACKEND_URL}/api/training/agent/queue/approve-all`,
} as const;

// Google OAuth configuration (kept for Supabase auth)
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "763571700636-o25hjvv8fmqkrdbse471e82g02q4f1t2.apps.googleusercontent.com";

if (import.meta.env.MODE === 'development') {
  console.log('API Configuration:', {
    BACKEND_URL,
    AIE_ENGINE_URL,
    mode: import.meta.env.MODE,
  });
}
