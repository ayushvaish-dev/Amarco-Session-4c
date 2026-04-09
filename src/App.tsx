/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronRight,
  User,
  CheckCircle2,
  MessageSquare,
  Zap,
  XCircle,
  Send,
  ArrowRight,
  AlertCircle,
  BarChart3,
  Download,
  RotateCcw,
  Trophy,
  Info,
  Flame,
  Star,
  Target,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import aramcoLogo from './aramco logo.jpg';

interface Scenario {
  id: number;
  text: string;
  suggested: string;
}

interface Evaluation {
  acknowledge: boolean;
  clarify: boolean;
  act: boolean;
}

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    text: "Your manager says: 'You need to communicate more clearly in meetings.'",
    suggested: "Thank you for the feedback. Could you clarify which parts of my updates were unclear? I'll make sure to use more concise summaries in our next session."
  },
  {
    id: 2,
    text: "A colleague says: 'The report you submitted was missing some key data points.'",
    suggested: "I appreciate you pointing that out. Which specific data points were missing? I will update the report and send the revised version by end of day."
  },
  {
    id: 3,
    text: "A client says: 'I'm not happy with the timeline for this project delivery.'",
    suggested: "I hear your concerns regarding the timeline. What would be an ideal delivery date for your team? I'll review our resources and get back to you with a revised plan."
  },
  {
    id: 4,
    text: "Your supervisor says: 'I noticed you've been arriving late to our team stand-ups.'",
    suggested: "Thank you for bringing this to my attention. Is there a specific impact this is having on the team's flow? I will adjust my morning schedule to ensure I'm present on time."
  },
  {
    id: 5,
    text: "A peer says: 'Your presentation was a bit too technical for the audience.'",
    suggested: "Thanks for the input. Which sections felt overly complex? For the next presentation, I'll include a high-level executive summary to bridge the gap."
  }
];

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState('');
  const [currentScenario, setCurrentScenario] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [history, setHistory] = useState<{ scenario: Scenario, response: string, eval: Evaluation, points: number }[]>([]);
  const [lastEval, setLastEval] = useState<Evaluation | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [addedPoints, setAddedPoints] = useState(0);

  const handleStart = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      navigate('/welcome');
    }
  };

  const handleSubmitResponse = (e: FormEvent) => {
    e.preventDefault();
    if (userResponse.trim() && !showFeedback) {
      const lower = userResponse.toLowerCase();
      const mockEval: Evaluation = {
        acknowledge: lower.includes('thank') || lower.includes('appreciate') || lower.includes('hear') || lower.includes('understand'),
        clarify: lower.includes('?') || lower.includes('clarify') || lower.includes('example') || lower.includes('what') || lower.includes('how'),
        act: lower.includes('will') || lower.includes('work on') || lower.includes('improve') || lower.includes('next') || lower.includes('adjust')
      };

      const metCount = Object.values(mockEval).filter(Boolean).length;
      const points = metCount * 10 + (metCount === 3 ? 20 : 0); // Bonus for perfect response

      setAddedPoints(points);
      setScore(prev => prev + points);

      if (metCount === 3) {
        const newStreak = streak + 1;
        setStreak(newStreak);
        if (newStreak > bestStreak) setBestStreak(newStreak);
      } else {
        setStreak(0);
      }

      setLastEval(mockEval);
      setHistory(prev => [...prev, {
        scenario: SCENARIOS[currentScenario],
        response: userResponse,
        eval: mockEval,
        points
      }]);
      setShowFeedback(true);
    }
  };

  const getFeedbackMessage = () => {
    if (!lastEval) return "";
    const metCount = Object.values(lastEval).filter(Boolean).length;

    if (metCount === 3) return "Perfect framework alignment! 🏆";
    if (metCount === 2) return "Good start! Try adding more detail. 👍";
    if (metCount === 1) return "Keep practicing! Focus on the framework. 🤔";
    return "Let's try again using the framework steps. 💪";
  };

  const getPerformanceMessage = () => {
    const maxPossible = SCENARIOS.length * 50; // 30 base + 20 bonus
    const percentage = (score / maxPossible) * 100;
    if (percentage >= 90) return "Outstanding performance! 🌟";
    if (percentage >= 70) return "Strong performance! 🚀";
    if (percentage >= 50) return "Good effort! Keep practicing. 👍";
    return "Keep working on the framework. 💪";
  };

  const handleNextScenario = () => {
    if (currentScenario < SCENARIOS.length - 1) {
      setCurrentScenario(prev => prev + 1);
      setUserResponse('');
      setLastEval(null);
      setShowFeedback(false);
      setAddedPoints(0);
    } else {
      navigate('/complete');
    }
  };

  const getStrengthsAndWeaknesses = () => {
    const counts = { acknowledge: 0, clarify: 0, act: 0 };
    history.forEach(item => {
      if (item.eval.acknowledge) counts.acknowledge++;
      if (item.eval.clarify) counts.clarify++;
      if (item.eval.act) counts.act++;
    });

    const strengths = [];
    const improvements = [];

    if (counts.acknowledge >= 4) strengths.push("Strong in acknowledging feedback");
    else improvements.push("Needs improvement in acknowledging feedback");

    if (counts.clarify >= 4) strengths.push("Excellent at clarifying expectations");
    else improvements.push("Could ask more clarifying questions");

    if (counts.act >= 4) strengths.push("Proactive in action planning");
    else improvements.push("Needs more specific commitment to action");

    return { strengths, improvements };
  };

  const transition = { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] };

  const SkillBar = ({ label, met, delay }: { label: string, met: boolean, delay: number }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <span className="text-xs font-bold uppercase tracking-widest text-corporate-text/60">{label}</span>
        <span className={`text-xs font-bold ${met ? 'text-aramco-green' : 'text-red-400'}`}>
          {met ? '100%' : '0%'}
        </span>
      </div>
      <div className="h-3 bg-corporate-gray rounded-full overflow-hidden border border-corporate-border">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: met ? '100%' : '0%' }}
          transition={{ delay, duration: 0.8, ease: "easeOut" }}
          className={`h-full ${met ? 'bg-aramco-green' : 'bg-red-400'}`}
        />
      </div>
    </div>
  );

  const isLanding = location.pathname === '/';
  const showBackButton = !isLanding && location.pathname !== '/complete';

  return (
    <div className="min-h-screen flex flex-col bg-corporate-bg selection:bg-aramco-blue/10">
      {/* Header */}
      <header className="w-full border-b border-corporate-border bg-white sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {showBackButton && (
              <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-corporate-muted hover:text-aramco-blue transition-colors rounded-full hover:bg-aramco-blue/5 border border-transparent hover:border-aramco-blue/20">
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <img src={aramcoLogo} alt="Aramco Logo" className="h-8 w-auto object-contain" />
            <div className="flex flex-col border-l-2 border-corporate-border pl-4">
              <span className="font-black text-xl leading-none tracking-tight text-aramco-blue uppercase">
                Aramco
              </span>
            </div>
          </div>

          {!isLanding && (
            <div className="flex items-center gap-4 md:gap-8">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 rounded-full border border-orange-100 hidden sm:flex">
                <Flame className={`w-4 h-4 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-corporate-muted/30'}`} />
                <span className={`text-sm font-black ${streak > 0 ? 'text-orange-600' : 'text-corporate-muted/40'}`}>{streak}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-aramco-blue/5 rounded-full border border-aramco-blue/10">
                <Star className="w-4 h-4 text-aramco-blue fill-aramco-blue" />
                <span className="text-sm font-black text-aramco-blue">{score}</span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-6 py-8 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <Routes location={location}>

            {/* LANDING PAGE */}
            <Route path="/" element={
              <motion.section
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={transition}
                className="w-full max-w-5xl mx-auto space-y-12"
              >
                <div className="text-center space-y-4">
                  <h1 className="text-4xl md:text-6xl font-black tracking-tight text-corporate-text leading-tight">
                    Professional <span className="text-aramco-blue">Communication</span> Simulation
                  </h1>
                  <p className="text-lg text-corporate-muted max-w-3xl mx-auto leading-relaxed">
                    Enhance your professional communication skills with our interactive Aramco training module. Learn to process feedback effectively by using the proven three-step framework. Earn points for perfect alignment!
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  <div className="bg-white border border-corporate-border rounded-xl p-6 shadow-sm text-left flex flex-col items-center text-center gap-4 hover:border-aramco-green/50 transition-colors hover:shadow-lg">
                    <div className="bg-aramco-green/10 p-4 rounded-full flex-shrink-0">
                      <CheckCircle2 className="w-8 h-8 text-aramco-green" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-corporate-text">1. Acknowledge</h3>
                      <p className="text-sm text-corporate-muted mt-2 leading-relaxed">Accept feedback respectfully starting with phrases like "Thank you".</p>
                    </div>
                  </div>
                  <div className="bg-white border border-corporate-border rounded-xl p-6 shadow-sm text-left flex flex-col items-center text-center gap-4 hover:border-aramco-blue/50 transition-colors hover:shadow-lg">
                    <div className="bg-aramco-blue/10 p-4 rounded-full flex-shrink-0">
                      <MessageSquare className="w-8 h-8 text-aramco-blue" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-corporate-text">2. Clarify</h3>
                      <p className="text-sm text-corporate-muted mt-2 leading-relaxed">Ask open-ended questions using "What", "How", or "Can you clarify".</p>
                    </div>
                  </div>
                  <div className="bg-white border border-corporate-border rounded-xl p-6 shadow-sm text-left flex flex-col items-center text-center gap-4 hover:border-orange-500/50 transition-colors hover:shadow-lg">
                    <div className="bg-orange-500/10 p-4 rounded-full flex-shrink-0">
                      <Zap className="w-8 h-8 text-orange-500" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-corporate-text">3. Act</h3>
                      <p className="text-sm text-corporate-muted mt-2 leading-relaxed">Commit to a verifiable action using "I will" or "I will improve".</p>
                    </div>
                  </div>
                </div>

                <div className="max-w-xl mx-auto pt-8">
                  <motion.form
                    onSubmit={handleStart}
                    className="bg-white p-2 pl-6 rounded-full shadow-lg border border-corporate-border flex gap-3 items-center w-full focus-within:ring-4 focus-within:ring-aramco-blue/20 focus-within:border-aramco-blue transition-all"
                  >
                    <label className="sr-only">Enter your name to begin training</label>
                    <input
                      type="text"
                      placeholder="Enter your professional ID or Name..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="flex-grow bg-transparent border-none focus:outline-none text-base text-corporate-text placeholder:text-corporate-muted/50 py-3"
                      required
                    />
                    <button type="submit" className="bg-aramco-blue hover:bg-aramco-blue-dark text-white px-8 py-4 rounded-full text-base font-bold shadow-md transition-all active:scale-95 whitespace-nowrap">
                      Start Training
                    </button>
                  </motion.form>
                </div>
              </motion.section>
            } />

            {/* WELCOME PAGE */}
            <Route path="/welcome" element={
              <motion.section
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={transition}
                className="w-full max-w-2xl text-center space-y-12"
              >
                <div className="space-y-8">
                  <div className="w-24 h-24 bg-aramco-blue rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-aramco-blue/20 rotate-3">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-4xl md:text-5xl font-black text-corporate-text tracking-tight">
                      Ready, <span className="text-aramco-blue">{name}</span>?
                    </h2>
                    <p className="text-xl text-corporate-muted leading-relaxed max-w-md mx-auto">
                      You're about to enter a high-stakes simulation. Mastering responses with the scoring guidelines is essential for a high rating.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/instructions')}
                  className="btn-primary min-w-[280px] text-lg py-4"
                >
                  View Scoring Guide
                </button>
              </motion.section>
            } />

            {/* INSTRUCTIONS PAGE */}
            <Route path="/instructions" element={
              <motion.section
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.2 }}
                transition={transition}
                className="w-full max-w-5xl space-y-8"
              >
                <div className="text-center space-y-2">
                  <span className="label-micro text-aramco-blue">Scoring Guide</span>
                  <h2 className="text-3xl font-black text-corporate-text tracking-tight">
                    How to Achieve Maximum Points
                  </h2>
                  <p className="text-corporate-muted max-w-xl mx-auto mt-2 font-medium leading-relaxed text-sm">
                    Use these keywords in your response to score a perfect 100%.
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card-enterprise !p-6 space-y-4 group hover:-translate-y-2 transition-transform"
                  >
                    <div className={`w-12 h-12 bg-aramco-green flex items-center justify-center rounded-2xl shadow-md`}>
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-corporate-text mb-1">1. Acknowledge</h3>
                      <p className="text-xs text-corporate-muted font-medium mb-3">Accept the feedback.</p>
                      <div className="bg-aramco-green/5 p-3 rounded-xl border border-aramco-green/20">
                        <span className="block text-[10px] font-bold text-aramco-green uppercase tracking-wider mb-1">Required Keywords:</span>
                        <span className="text-sm font-semibold text-corporate-text">"thank you", "appreciate"</span>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card-enterprise !p-6 space-y-4 group hover:-translate-y-2 transition-transform"
                  >
                    <div className={`w-12 h-12 bg-aramco-blue flex items-center justify-center rounded-2xl shadow-md`}>
                      <MessageSquare className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-corporate-text mb-1">2. Clarify</h3>
                      <p className="text-xs text-corporate-muted font-medium mb-3">Ask open-ended context.</p>
                      <div className="bg-aramco-blue/5 p-3 rounded-xl border border-aramco-blue/20">
                        <span className="block text-[10px] font-bold text-aramco-blue uppercase tracking-wider mb-1">Required Keywords:</span>
                        <span className="text-sm font-semibold text-corporate-text">"?", "clarify", "example"</span>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="card-enterprise !p-6 space-y-4 group hover:-translate-y-2 transition-transform"
                  >
                    <div className={`w-12 h-12 bg-orange-500 flex items-center justify-center rounded-2xl shadow-md`}>
                      <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-corporate-text mb-1">3. Act</h3>
                      <p className="text-xs text-corporate-muted font-medium mb-3">Commit to a clear action.</p>
                      <div className="bg-orange-50 p-3 rounded-xl border border-orange-200">
                        <span className="block text-[10px] font-bold text-orange-600 uppercase tracking-wider mb-1">Required Keywords:</span>
                        <span className="text-sm font-semibold text-corporate-text">"will", "work on", "improve"</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    onClick={() => navigate('/simulation')}
                    className="btn-primary min-w-[280px] text-lg py-4 shadow-lg shadow-aramco-blue/30"
                  >
                    Start Game
                  </button>
                </div>
              </motion.section>
            } />

            {/* SIMULATION PAGE */}
            <Route path="/simulation" element={
              <motion.section
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={transition}
                className="w-full max-w-4xl space-y-8"
              >
                {/* Top Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end px-2">
                    <div className="space-y-1">
                      <span className="text-xs font-black uppercase tracking-widest text-aramco-green">Scenario {currentScenario + 1} of {SCENARIOS.length}</span>
                      <h2 className="text-2xl font-black text-corporate-text">Feedback Challenge</h2>
                    </div>
                    {streak > 1 && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center gap-2 px-3 py-1 bg-orange-500 text-white rounded-full text-xs font-black italic shadow-md"
                      >
                        <Flame className="w-3 h-3 fill-white" />
                        {streak} STREAK!
                      </motion.div>
                    )}
                  </div>
                  <div className="h-4 bg-corporate-gray rounded-full overflow-hidden border-2 border-corporate-border p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentScenario + 1) / SCENARIOS.length) * 100}%` }}
                      className="h-full bg-aramco-green rounded-full shadow-[0_0_10px_rgba(132,189,0,0.5)]"
                    />
                  </div>
                </div>

                {/* Scenario Card - Only visible during answering phase */}
                {!showFeedback && (
                  <div className="card-enterprise !p-6 relative overflow-hidden group border border-corporate-border shadow-sm">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-aramco-blue" />
                    <div className="space-y-3">
                      <p className="text-lg md:text-xl text-corporate-text font-semibold leading-relaxed">
                        "{SCENARIOS[currentScenario].text}"
                      </p>
                    </div>
                  </div>
                )}

                {/* Input Area / Feedback Overlay */}
                <div className="relative min-h-[200px]">
                  <AnimatePresence mode="wait">
                    {!showFeedback ? (
                      <motion.form
                        key="input"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        onSubmit={handleSubmitResponse}
                        className="space-y-4"
                      >
                        <textarea
                          placeholder="Type your professional response using the 3-step framework..."
                          value={userResponse}
                          onChange={(e) => setUserResponse(e.target.value)}
                          className="input-field min-h-[120px] resize-none py-4 text-base font-medium shadow-inner"
                          required
                        />
                        <button type="submit" className="btn-primary w-full text-lg py-4 group shadow-md transition-all active:scale-95">
                          Submit Response
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div
                        key="feedback"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card-enterprise !p-0 overflow-hidden border-2 border-aramco-blue/20 shadow-md relative"
                      >
                        {/* Score Popup Indicator */}
                        <div className="absolute top-0 right-0 bg-aramco-blue text-white px-5 py-2 rounded-bl-2xl font-black text-sm shadow-md flex items-center gap-2">
                          <Star className="w-4 h-4 fill-white" />
                          {addedPoints} Points
                        </div>

                        <div className="p-6 md:p-8 space-y-8 pt-12">
                          
                          <div className="space-y-6">
                            {/* Detection Status Row */}
                            <div className="flex gap-6 justify-center py-2">
                              {[
                                { key: 'acknowledge', label: 'Acknowledge', met: lastEval?.acknowledge, icon: CheckCircle2, color: 'text-aramco-green', keywords: '"thank you", "appreciate"' },
                                { key: 'clarify', label: 'Clarify', met: lastEval?.clarify, icon: MessageSquare, color: 'text-aramco-blue', keywords: '"?", "clarify", "example"' },
                                { key: 'act', label: 'Act', met: lastEval?.act, icon: Zap, color: 'text-orange-500', keywords: '"will", "work on", "improve"' }
                              ].map((item) => (
                                <div key={item.key} className="flex flex-col items-center gap-1 min-w-[80px]">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${item.met ? 'border-aramco-green bg-aramco-green/5 shadow-[0_0_10px_rgba(132,189,0,0.2)]' : 'border-corporate-border bg-corporate-gray'}`}>
                                    {item.met ? <item.icon className={`w-5 h-5 ${item.color}`} /> : <XCircle className="w-5 h-5 text-corporate-muted/30" />}
                                  </div>
                                  <span className={`text-[10px] font-bold uppercase tracking-tighter ${item.met ? 'text-corporate-text' : 'text-corporate-muted'}`}>{item.label}</span>
                                  <span className={`text-[9px] font-medium leading-tight text-center max-w-[80px] ${item.met ? 'text-aramco-green' : 'text-corporate-muted/60'}`}>
                                    {item.met ? 'Found!' : `Missing ${item.keywords}`}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Question Section */}
                            <div className="space-y-1">
                              <span className="label-micro text-aramco-blue">Question / Scenario</span>
                              <p className="text-lg font-bold text-corporate-text border-l-4 border-aramco-blue pl-4">
                                "{SCENARIOS[currentScenario].text}"
                              </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                              {/* User's Answer */}
                              <div className="space-y-1">
                                <span className="label-micro text-corporate-muted">Your Answer</span>
                                <div className="p-4 bg-corporate-gray rounded-xl border border-corporate-border text-sm italic leading-relaxed text-corporate-text">
                                  "{userResponse}"
                                </div>
                              </div>

                              {/* Expected Answer */}
                              <div className="space-y-1">
                                <span className="label-micro text-aramco-green">Expected Answer</span>
                                <div className="p-4 bg-aramco-green/5 rounded-xl border border-aramco-green/30 text-sm italic leading-relaxed font-medium text-corporate-text">
                                  "{SCENARIOS[currentScenario].suggested}"
                                </div>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={handleNextScenario}
                            className="btn-primary w-full text-lg py-4 flex items-center justify-center gap-2 group mt-4 shadow-sm"
                          >
                            {currentScenario < SCENARIOS.length - 1 ? 'Next Challenge' : 'Finish Simulation'}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.section>
            } />

            {/* COMPLETE PAGE */}
            <Route path="/complete" element={
              <motion.section
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-5xl space-y-8 py-8"
              >
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-aramco-green rounded-full flex items-center justify-center mx-auto shadow-xl shadow-aramco-green/20">
                    <Trophy className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-4xl font-black text-corporate-text tracking-tight uppercase">Simulation Complete</h2>
                    <p className="text-corporate-muted font-medium">{getPerformanceMessage()}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-6">
                  {/* Total Score Detail */}
                  <div className="card-enterprise !p-6 flex flex-col items-center justify-center text-center space-y-2 border-2 border-aramco-blue/10 bg-aramco-blue/[0.02]">
                    <span className="label-micro">Total Score</span>
                    <div className="text-5xl font-black text-aramco-blue tracking-tighter">{score}</div>
                    <span className="text-[10px] font-bold text-corporate-muted uppercase">Points Earned</span>
                  </div>

                  {/* Performance Detail */}
                  <div className="md:col-span-3 card-enterprise !p-6 space-y-4">
                    <h3 className="label-micro">Growth Areas & Recommendations</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {getStrengthsAndWeaknesses().improvements.length > 0 ? (
                        getStrengthsAndWeaknesses().improvements.map((im, i) => (
                           <div key={i} className="flex items-start gap-4 p-4 bg-red-50 border border-red-100 rounded-xl">
                              <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                              <div className="space-y-1">
                                <p className="text-sm font-bold text-corporate-text">{im}</p>
                                <p className="text-xs text-corporate-muted font-medium leading-relaxed">Try to include more specific keywords like "clarify" or "I will" to increase your score.</p>
                              </div>
                           </div>
                        ))
                      ) : (
                        <div className="col-span-2 flex items-center gap-4 p-4 bg-aramco-green/5 border border-aramco-green/20 rounded-xl">
                          <CheckCircle2 className="w-5 h-5 text-aramco-green" />
                          <p className="text-sm font-bold text-corporate-text italic">You've mastered the framework! Your communication is perfectly aligned with professional standards.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Question Breakdown List */}
                <div className="space-y-4">
                  <h3 className="label-micro px-2 text-center md:text-left">Scenario Breakdown</h3>
                  <div className="grid gap-3">
                    {history.map((item, idx) => (
                      <div key={idx} className="bg-white border border-corporate-border rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-all">
                        <div className="space-y-1 flex-grow">
                          <div className="flex items-center gap-2">
                             <span className="bg-corporate-gray px-2 py-0.5 rounded text-[10px] font-black text-corporate-muted border border-corporate-border uppercase">Scenario {idx+1}</span>
                             <p className="text-sm font-bold text-corporate-text line-clamp-1 italic">"{item.scenario.text}"</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 flex-shrink-0">
                           <div className="flex gap-1.5">
                              {['acknowledge', 'clarify', 'act'].map(key => (
                                <div key={key} className={`w-3 h-3 rounded-full ${item.eval[key] ? 'bg-aramco-green shadow-[0_0_8px_rgba(132,189,0,0.4)]' : 'bg-corporate-border'}`} />
                              ))}
                           </div>
                           <div className="w-20 text-right">
                              <span className="text-lg font-black text-aramco-blue">+{item.points}</span>
                              <span className="text-[10px] font-bold text-corporate-muted uppercase ml-1">Pts</span>
                           </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col md:flex-row justify-center gap-4 pt-4">
                  <button
                    onClick={() => {
                        navigate('/');
                        setCurrentScenario(0);
                        setUserResponse('');
                        setHistory([]);
                        setLastEval(null);
                        setScore(0);
                        setStreak(0);
                        setShowFeedback(false);
                        setName('');
                    }}
                    className="btn-primary min-w-[240px] flex items-center justify-center gap-2 py-3 shadow-lg shadow-aramco-blue/20"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Restart Practice
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="btn-secondary min-w-[240px] flex items-center justify-center gap-2 py-3 border-2"
                  >
                    <Download className="w-4 h-4" />
                    Save Report
                  </button>
                </div>
              </motion.section>
            } />

          </Routes>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-corporate-border bg-corporate-gray/30 py-10 mt-auto">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-corporate-muted">
              Excellence Center Simulation
            </span>
          </div>
          <div className="flex gap-8 text-[10px] uppercase tracking-[0.2em] text-corporate-muted font-black">
            <a href="#" className="hover:text-aramco-blue transition-colors">Privacy</a>
            <a href="#" className="hover:text-aramco-blue transition-colors">Terms</a>
            <a href="#" className="hover:text-aramco-blue transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
