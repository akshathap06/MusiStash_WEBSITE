import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { InternalAuthProvider } from "@/hooks/useInternalAuth";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";
import { useSiteViews } from "@/hooks/useSiteViews";
import DemoDataInitializer from "@/components/DemoDataInitializer";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectDetail from "./pages/ProjectDetail";
import ArtistProfile from "./pages/ArtistProfile";
import ArtistFeud from "./pages/ArtistFeud";
import HowItWorks from "./pages/HowItWorks";
import Services from "./pages/Services";
import Artists from "./pages/Artists";
import ArtistSearch from "./pages/ArtistSearch";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Careers from "./pages/Careers";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Cookies from "./pages/Cookies";

import Blog from "./pages/Blog";
import DiscoverProjects from "./pages/DiscoverProjects";
import BrowseArtists from "./pages/BrowseArtists";
import ArtistServices from "./pages/ArtistServices";
import InvestorServices from "./pages/InvestorServices";
import AITools from "./pages/AITools";
import InvestmentTools from "./pages/InvestmentTools";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";
import ResetPassword from "./pages/ResetPassword";
import StripeRefresh from "./pages/StripeRefresh";
import StripeSuccess from "./pages/StripeSuccess";
import ArtistProfileManager from "./pages/ArtistProfileManager";
import ViewArtistProfile from "./pages/ViewArtistProfile";
import CreateProject from "./pages/CreateProject";
import AdminDashboard from "./pages/AdminDashboard";
import AdminViewProfile from "./pages/AdminViewProfile";
import AdminServiceProviders from "./pages/AdminServiceProviders";
import SupabaseTest from "./components/SupabaseTest";
import ScrollToTop from "./components/ScrollToTop";
import ArtistProjectDashboard from "./pages/ArtistProjectDashboard";
import AgenticManagerDashboard from "./pages/AgenticManagerDashboard";
import AITrial from "./pages/AITrial";
import IntelEngineTest from "./pages/IntelEngineTest";
import AIAnalysis from "./pages/AIAnalysis";
import TrainingPortal from "./pages/TrainingPortal";

// Internal Portal Pages
import InternalLogin from "./pages/internal/InternalLogin";
import InternalDashboard from "./pages/internal/InternalDashboard";
import InternalTeam from "./pages/internal/InternalTeam";
import InternalTasks from "./pages/internal/InternalTasks";
import InternalTimeline from "./pages/internal/InternalTimeline";
import InternalCalendar from "./pages/internal/InternalCalendar";
import InternalContacts from "./pages/internal/InternalContacts";
import InternalFunding from "./pages/internal/InternalFunding";
import InternalCompanies from "./pages/internal/InternalCompanies";
import InternalNotes from "./pages/internal/InternalNotes";
import InternalTemplates from "./pages/internal/InternalTemplates";
import InternalDocuments from "./pages/internal/InternalDocuments";
import InternalEmployees from "./pages/internal/InternalEmployees";
import InternalEmployeeProfile from "./pages/internal/InternalEmployeeProfile";


const queryClient = new QueryClient();

const AppContent = () => {
  const { backgroundStyle } = useTheme();
  useSiteViews(); // Track site views
  
  return (
    <div className="min-h-screen text-white" style={backgroundStyle}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <InternalAuthProvider>
              <DemoDataInitializer />
              <Toaster />
              <Sonner />
              <BrowserRouter>
              <ScrollToTop />
              <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/stripe-refresh" element={<StripeRefresh />} />
              <Route path="/stripe-success" element={<StripeSuccess />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/project/:id" element={<ProjectDetail />} />
              <Route path="/artist/:id" element={<ArtistProfile />} />
              <Route path="/artists" element={<Artists />} />
              <Route path="/artist-search" element={<ArtistSearch />} />
              <Route path="/artist-feuds" element={<ArtistFeud />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/services" element={<Services />} />
              {/* <Route path="/ai-tools" element={<AITools />} /> */}
              <Route path="/investment-tools" element={<InvestmentTools />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/cookie-policy" element={<Cookies />} />

              <Route path="/blog" element={<Blog />} />
              <Route path="/discover-projects" element={<DiscoverProjects />} />
              <Route path="/browse-artists" element={<BrowseArtists />} />
              <Route path="/artist-services" element={<ArtistServices />} />
              <Route path="/investor-services" element={<InvestorServices />} />
              <Route path="/legal" element={<Legal />} />
              <Route path="/artist-profile" element={<ArtistProfileManager />} />
              <Route path="/create-artist-profile" element={<ArtistProfileManager />} />
              <Route path="/view-artist-profile" element={<ViewArtistProfile />} />
              <Route path="/create-project" element={<CreateProject />} />
              <Route path="/edit-project/:id" element={<CreateProject />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/profile/:profileId" element={<AdminViewProfile />} />
              <Route path="/admin/service-providers" element={<AdminServiceProviders />} />
              <Route path="/supabase-test" element={<SupabaseTest />} />
              <Route path="/artist-project-dashboard" element={<ArtistProjectDashboard />} />
              <Route path="/agentic-manager" element={<AgenticManagerDashboard />} />
              <Route path="/ai-tools" element={<AITrial />} />
              <Route path="/intel-engine" element={<IntelEngineTest />} />
              <Route path="/ai-analysis" element={<AIAnalysis />} />
              <Route path="/training-portal" element={<TrainingPortal />} />

              {/* INTERNAL PORTAL ROUTES - Separate authentication */}
              <Route path="/internal/login" element={<InternalLogin />} />
              <Route path="/internal/dashboard" element={<InternalDashboard />} />
              <Route path="/internal/team" element={<InternalTeam />} />
              <Route path="/internal/tasks" element={<InternalTasks />} />
              <Route path="/internal/timeline" element={<InternalTimeline />} />
              <Route path="/internal/calendar" element={<InternalCalendar />} />
              <Route path="/internal/contacts" element={<InternalContacts />} />
              <Route path="/internal/funding" element={<InternalFunding />} />
              <Route path="/internal/companies" element={<InternalCompanies />} />
              <Route path="/internal/notes" element={<InternalNotes />} />
              <Route path="/internal/templates" element={<InternalTemplates />} />
              <Route path="/internal/documents" element={<InternalDocuments />} />
              <Route path="/internal/employees" element={<InternalEmployees />} />
              <Route path="/internal/employee/:id" element={<InternalEmployeeProfile />} />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </BrowserRouter>
          </InternalAuthProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </div>
  );
};

const App = () => (
  <ThemeProvider>
    <AppContent />
  </ThemeProvider>
);

export default App;
