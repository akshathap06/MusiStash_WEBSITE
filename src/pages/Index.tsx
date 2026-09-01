import React, { useRef, useEffect, useState } from 'react';
import { ArrowRight, Music, BarChart3, Users, Zap, Brain, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/layout/Navbar';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const rotatingWords = [
  'manager',
  'promoter',
  'studio',
  'venue',
  'producer',
  'editor',
];

const features = [
  {
    icon: Brain,
    title: 'AI Artist Analysis',
    description: 'Get deep insights on any artist with data from Spotify, MusicBrainz, and AI-powered market intelligence.',
  },
  {
    icon: Music,
    title: 'Audio DNA Analysis',
    description: 'Upload your tracks and get a complete Sound DNA profile — BPM, key, energy, market fit score, and venue matching.',
  },
  {
    icon: MapPin,
    title: 'Venue Recommendations',
    description: 'Find the perfect venues for your sound based on audio analysis, location, and capacity preferences.',
  },
  {
    icon: BarChart3,
    title: 'Financial Planning',
    description: 'AI-generated 12-month financial strategies, budget tracking, and ROI projections for your music career.',
  },
  {
    icon: Users,
    title: 'Industry Connections',
    description: 'Connect with managers, promoters, studios, and investors who match your sound and career stage.',
  },
  {
    icon: Zap,
    title: 'Smart Email Outreach',
    description: 'Generate professional pitch emails to venues, labels, and managers tailored to your artist profile.',
  },
];

const stats = [
  { value: '40+', label: 'Audio Features Analyzed' },
  { value: 'C++', label: 'Engine-Powered DSP' },
  { value: 'AI', label: 'Dual-LLM Intelligence' },
  { value: '24/7', label: 'Always-On Analysis' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' },
  }),
};

const Index = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentWordIndex((prev) => (prev + 1) % rotatingWords.length);
        setIsAnimating(false);
      }, 200);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.play().catch(() => {});
      const handleInteraction = () => { video.paused && video.play().catch(() => {}); };
      document.addEventListener('touchstart', handleInteraction, { once: true });
      document.addEventListener('click', handleInteraction, { once: true });
      return () => {
        document.removeEventListener('touchstart', handleInteraction);
        document.removeEventListener('click', handleInteraction);
      };
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <Navbar />

      <main className="flex-grow flex flex-col pt-16">
        {/* Hero */}
        <section className="flex-grow flex items-center px-6 lg:px-10 py-12 lg:py-20">
          <div className="w-full max-w-[1400px] mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.08] tracking-tight">
                Find the right
              </h1>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.08] tracking-tight mb-1">
                <span className={`inline-block text-blue-500 transition-all duration-200 ${isAnimating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
                  {rotatingWords[currentWordIndex]}
                </span>
              </h1>
              <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.08] tracking-tight">
                Find the fans who
              </h2>
              <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.08] tracking-tight">
                <span className="text-blue-500">Invest</span>
                <span className="text-white"> in your dreams.</span>
              </h2>

              <p className="mt-6 text-lg text-gray-400 max-w-xl mx-auto lg:mx-0">
                The AI-powered platform that analyzes your sound, finds your market, and connects you with the right people in the music industry.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 items-center lg:items-start mt-8">
                <Link to="/register">
                  <Button size="lg" className="bg-white hover:bg-gray-100 text-black font-bold px-8 py-6 text-lg rounded-full transition-all duration-300 hover:scale-105">
                    Download the App
                  </Button>
                </Link>
                <Link to="/ai-tools">
                  <Button size="lg" variant="outline" className="border-blue-500 text-blue-400 hover:bg-blue-500/10 font-bold px-8 py-6 text-lg rounded-full transition-all duration-300 hover:scale-105">
                    Try our AI
                  </Button>
                </Link>
              </div>

              <Link to="/login" className="text-gray-400 hover:text-white text-sm transition-colors duration-200 flex items-center gap-2 group mt-4 justify-center lg:justify-start">
                Already have an account? Sign in
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="flex-1 w-full max-w-md lg:max-w-lg">
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl shadow-blue-500/20 border border-white/10">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted loop playsInline preload="auto">
                  <source src="/PHONE_APP_AD.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="border-y border-white/5 bg-white/[0.02]">
          <div className="max-w-[1400px] mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="text-center"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
              >
                <div className="text-3xl md:text-4xl font-black text-blue-500">{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Features Grid */}
        <section className="px-6 py-20 lg:py-28">
          <div className="max-w-[1400px] mx-auto">
            <motion.div
              className="text-center mb-16"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={0}
            >
              <h2 className="text-3xl md:text-5xl font-black text-white">
                Everything you need to <span className="text-blue-500">grow</span>
              </h2>
              <p className="mt-4 text-gray-400 text-lg max-w-2xl mx-auto">
                From audio analysis to financial planning, MusiStash gives independent artists the tools the majors use.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  className="group p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-blue-500/30 transition-all duration-300"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
              <h2 className="text-3xl md:text-5xl font-black text-white mb-6">
                Ready to level up your music career?
              </h2>
              <p className="text-gray-400 text-lg mb-10">
                Join thousands of independent artists using AI to find their audience, book venues, and grow their brand.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-10 py-6 text-lg rounded-full transition-all duration-300 hover:scale-105">
                    Get Started Free
                  </Button>
                </Link>
                <Link to="/agentic-manager">
                  <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/5 font-bold px-10 py-6 text-lg rounded-full transition-all duration-300">
                    Explore Dashboard
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-gray-500">&copy; {new Date().getFullYear()} MusiStash. All rights reserved.</span>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-sm text-gray-500 hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="text-sm text-gray-500 hover:text-white transition-colors">Terms</Link>
            <Link to="/cookies" className="text-sm text-gray-500 hover:text-white transition-colors">Cookies</Link>
            <Link to="/about" className="text-sm text-gray-500 hover:text-white transition-colors">About</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
