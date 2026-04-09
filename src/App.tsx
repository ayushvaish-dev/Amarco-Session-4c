/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent, useEffect } from 'react';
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
  Sparkles
} from 'lucide-react';

type ViewState = 'landing' | 'welcome' | 'instructions' | 'simulation' | 'complete';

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

export default function App() {
  const [view, setView] = useState<ViewState>('landing');
  const [name, setName] = useState('');
  const [currentScenario, setCurrentScenario] = useState(0);
  const [userResponse, setUserResponse] = useState('');
  const [history, setHistory] = useState<{scenario: Scenario, response: string, eval: Evaluation, points: number}[]>([]);
  const [lastEval, setLastEval] = useState<Evaluation | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [addedPoints, setAddedPoints] = useState(0);

  const handleStart = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setView('welcome');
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
      setView('complete');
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
        <span className={`text-xs font-bold ${met ? 'text-primary-green' : 'text-red-400'}`}>
          {met ? '100%' : '0%'}
        </span>
      </div>
      <div className="h-3 bg-corporate-gray rounded-full overflow-hidden border border-corporate-border">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: met ? '100%' : '0%' }}
          transition={{ delay, duration: 0.8, ease: "easeOut" }}
          className={`h-full ${met ? 'bg-primary-green' : 'bg-red-400'}`}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-corporate-bg selection:bg-accent-blue/10">
      {/* Header */}
      <header className="w-full border-b border-corporate-border bg-white sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-green rounded-xl flex items-center justify-center shadow-lg shadow-primary-green/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-lg leading-none tracking-tight text-corporate-text uppercase italic">
                Action<span className="text-primary-green">Builder</span>
              </span>
            </div>
          </div>
          
          {view !== 'landing' && (
            <div className="flex items-center gap-4 md:gap-8">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 rounded-full border border-orange-100">
                <Flame className={`w-4 h-4 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-corporate-muted/30'}`} />
                <span className={`text-sm font-black ${streak > 0 ? 'text-orange-600' : 'text-corporate-muted/40'}`}>{streak}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-accent-blue/5 rounded-full border border-accent-blue/10">
                <Star className="w-4 h-4 text-accent-blue fill-accent-blue" />
                <span className="text-sm font-black text-accent-blue">{score}</span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-6 py-8 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.section
              key="landing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={transition}
              className="w-full max-w-3xl text-center space-y-12"
            >
              <div className="space-y-8">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-accent-blue/5 border border-accent-blue/10 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-accent-blue"
                >
                  <Target className="w-3 h-3" />
                  Level Up Your Communication
                </motion.div>
                <div className="space-y-4">
                  <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-corporate-text leading-[0.9]">
                    Master <br />
                    <span className="text-primary-green">Feedback</span>
                  </h1>
                  <p className="text-xl text-corporate-muted max-w-lg mx-auto leading-relaxed font-medium">
                    The ultimate interactive training for professional excellence.
                  </p>
                </div>
              </div>

              <motion.form 
                onSubmit={handleStart}
                className="max-w-sm mx-auto space-y-4"
              >
                <input
                  type="text"
                  placeholder="What's your name?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field text-center"
                  required
                />
                <button type="submit" className="btn-primary w-full text-xl py-5 shadow-xl shadow-primary-green/30">
                  Let's Go!
                </button>
              </motion.form>
            </motion.section>
          )}

          {view === 'welcome' && (
            <motion.section
              key="welcome"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={transition}
              className="w-full max-w-2xl text-center space-y-12"
            >
              <div className="space-y-8">
                <div className="w-24 h-24 bg-primary-green rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-primary-green/20 rotate-3">
                  <User className="w-10 h-10 text-white" />
                </div>
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-5xl font-black text-corporate-text tracking-tight">
                    Ready, <span className="text-accent-blue">{name}</span>?
                  </h2>
                  <p className="text-xl text-corporate-muted leading-relaxed max-w-md mx-auto">
                    You're about to enter a high-stakes simulation. Use the framework to win.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setView('instructions')}
                className="btn-primary min-w-[280px] text-lg"
              >
                I'm Ready
              </button>
            </motion.section>
          )}

          {view === 'instructions' && (
            <motion.section
              key="instructions"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={transition}
              className="w-full max-w-5xl space-y-12"
            >
              <div className="text-center space-y-2">
                <span className="label-micro text-accent-blue">The Strategy</span>
                <h2 className="text-4xl font-black text-corporate-text tracking-tight">
                  The Winning Framework
                </h2>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { title: 'Acknowledge', icon: CheckCircle2, color: 'bg-primary-green', desc: 'Accept the feedback.' },
                  { title: 'Clarify', icon: MessageSquare, color: 'bg-accent-blue', desc: 'Ask for details.' },
                  { title: 'Act', icon: Zap, color: 'bg-orange-500', desc: 'Commit to change.' }
                ].map((step, i) => (
                  <motion.div 
                    key={step.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="card-enterprise !p-8 space-y-4 text-center group hover:-translate-y-2 transition-transform"
                  >
                    <div className={`w-16 h-16 ${step.color} flex items-center justify-center rounded-2xl mx-auto shadow-lg`}>
                      <step.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-black text-corporate-text">{step.title}</h3>
                    <p className="text-corporate-muted font-medium">{step.desc}</p>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center">
                <button 
                  onClick={() => setView('simulation')}
                  className="btn-primary min-w-[300px] text-xl py-5"
                >
                  Start Game
                </button>
              </div>
            </motion.section>
          )}

          {view === 'simulation' && (
            <motion.section
              key="simulation"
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
                    <span className="text-xs font-black uppercase tracking-widest text-primary-green">Scenario {currentScenario + 1} of {SCENARIOS.length}</span>
                    <h2 className="text-2xl font-black text-corporate-text">Feedback Challenge</h2>
                  </div>
                  {streak > 1 && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex items-center gap-2 px-3 py-1 bg-orange-500 text-white rounded-full text-xs font-black italic"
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
                    className="h-full bg-primary-green rounded-full shadow-[0_0_10px_rgba(132,189,0,0.5)]"
                  />
                </div>
              </div>

              {/* Scenario Card */}
              <div className="card-enterprise relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-2 h-full bg-primary-green" />
                <div className="space-y-4">
                  <div className="inline-block px-3 py-1 bg-corporate-gray rounded-lg text-[10px] font-black uppercase tracking-widest text-corporate-muted">
                    Incoming Message
                  </div>
                  <p className="text-2xl md:text-3xl text-corporate-text font-bold leading-tight">
                    "{SCENARIOS[currentScenario].text}"
                  </p>
                </div>
              </div>

              {/* Input Area / Feedback Overlay */}
              <div className="relative min-h-[300px]">
                <AnimatePresence mode="wait">
                  {!showFeedback ? (
                    <motion.form 
                      key="input"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.05 }}
                      onSubmit={handleSubmitResponse} 
                      className="space-y-6"
                    >
                      <textarea
                        placeholder="Type your professional response..."
                        value={userResponse}
                        onChange={(e) => setUserResponse(e.target.value)}
                        className="input-field min-h-[220px] resize-none py-6 text-xl font-medium shadow-inner"
                        required
                      />
                      <button type="submit" className="btn-primary w-full text-xl py-5 group">
                        Submit Response
                      </button>
                    </motion.form>
                  ) : (
                    <motion.div 
                      key="feedback"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="card-enterprise !p-0 overflow-hidden border-2 border-accent-blue/20"
                    >
                      <div className="p-8 md:p-12 space-y-10">
                        {/* Score Popup Animation */}
                        <motion.div 
                          initial={{ scale: 0, y: 20, rotate: -10 }}
                          animate={{ scale: 1, y: 0, rotate: 0 }}
                          transition={{ type: "spring", damping: 12 }}
                          className="absolute top-8 right-8 bg-accent-blue text-white px-6 py-3 rounded-2xl font-black text-xl shadow-xl shadow-accent-blue/30 flex items-center gap-2 z-10"
                        >
                          <Star className="w-5 h-5 fill-white" />
                          +{addedPoints} Points
                        </motion.div>

                        <div className="space-y-8">
                          <div className="space-y-2">
                            <span className="label-micro text-accent-blue">Analysis</span>
                            <h3 className="text-3xl font-black text-corporate-text">{getFeedbackMessage()}</h3>
                          </div>

                          <div className="flex flex-wrap gap-4">
                            {[
                              { label: 'Acknowledge', met: lastEval?.acknowledge, icon: CheckCircle2, color: 'text-primary-green', bg: 'bg-primary-green/10' },
                              { label: 'Clarify', met: lastEval?.clarify, icon: MessageSquare, color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
                              { label: 'Act', met: lastEval?.act, icon: Zap, color: 'text-orange-500', bg: 'bg-orange-500/10' }
                            ].map((item, i) => (
                              <motion.div 
                                key={item.label}
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.2 }}
                                className={`flex items-center gap-3 px-5 py-3 rounded-2xl border-2 ${item.met ? 'border-corporate-border' : 'border-red-100 bg-red-50/30'}`}
                              >
                                {item.met ? (
                                  <item.icon className={`w-5 h-5 ${item.color}`} />
                                ) : (
                                  <XCircle className="w-5 h-5 text-red-400" />
                                )}
                                <span className={`font-black text-sm uppercase tracking-widest ${item.met ? 'text-corporate-text' : 'text-red-400'}`}>
                                  {item.label}
                                </span>
                              </motion.div>
                            ))}
                          </div>

                          <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-6">
                              <SkillBar label="Acknowledgment" met={lastEval?.acknowledge || false} delay={0.6} />
                              <SkillBar label="Clarification" met={lastEval?.clarify || false} delay={0.8} />
                              <SkillBar label="Action Plan" met={lastEval?.act || false} delay={1.0} />
                            </div>
                            <div className="space-y-4">
                              <span className="label-micro text-accent-blue">Pro Tip</span>
                              <div className="p-6 bg-corporate-gray rounded-2xl border-2 border-dashed border-corporate-border italic text-corporate-text font-medium leading-relaxed">
                                "{SCENARIOS[currentScenario].suggested}"
                              </div>
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={handleNextScenario}
                          className="btn-primary w-full text-xl py-5 flex items-center justify-center gap-3 group"
                        >
                          {currentScenario < SCENARIOS.length - 1 ? 'Next Challenge' : 'Finish Simulation'}
                          <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.section>
          )}

          {view === 'complete' && (
            <motion.section
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-4xl space-y-12 py-12"
            >
              <div className="text-center space-y-6">
                <motion.div 
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="w-24 h-24 bg-primary-green rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-primary-green/30"
                >
                  <Trophy className="w-12 h-12 text-white" />
                </motion.div>
                <div className="space-y-2">
                  <h2 className="text-5xl font-black text-corporate-text tracking-tight uppercase italic">Mission <span className="text-primary-green">Complete</span></h2>
                  <p className="text-corporate-muted text-xl font-medium">{getPerformanceMessage()}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-12 gap-8">
                <div className="md:col-span-4 space-y-6">
                  <div className="card-enterprise flex flex-col items-center justify-center text-center space-y-6 border-4 border-accent-blue/10">
                    <div className="w-20 h-20 bg-accent-blue/10 rounded-full flex items-center justify-center">
                      <Star className="w-10 h-10 text-accent-blue fill-accent-blue" />
                    </div>
                    <div className="space-y-1">
                      <span className="label-micro">Final Score</span>
                      <div className="text-7xl font-black text-corporate-text tracking-tighter">
                        {score}
                      </div>
                    </div>
                  </div>

                  <div className="card-enterprise flex flex-col items-center justify-center text-center space-y-4 !p-6">
                    <div className="flex items-center gap-3">
                      <Flame className="w-6 h-6 text-orange-500 fill-orange-500" />
                      <span className="text-sm font-bold uppercase tracking-widest text-corporate-muted">Best Streak</span>
                    </div>
                    <div className="text-4xl font-black text-corporate-text">{bestStreak}</div>
                  </div>
                </div>

                <div className="md:col-span-8 space-y-6">
                  <div className="card-enterprise space-y-10">
                    <div className="space-y-6">
                      <h3 className="label-micro">Mastered Skills</h3>
                      <div className="grid gap-4">
                        {getStrengthsAndWeaknesses().strengths.map((s, i) => (
                          <div key={i} className="flex items-center gap-4 p-5 bg-primary-green/5 border-2 border-primary-green/10 rounded-2xl">
                            <CheckCircle2 className="w-6 h-6 text-primary-green flex-shrink-0" />
                            <span className="font-black text-corporate-text uppercase tracking-tight">{s}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="h-px bg-corporate-border" />

                    <div className="space-y-6">
                      <h3 className="label-micro">Next Level Goals</h3>
                      <div className="grid gap-4">
                        {getStrengthsAndWeaknesses().improvements.map((im, i) => (
                          <div key={i} className="flex items-center gap-4 p-5 bg-red-50/50 border-2 border-red-100 rounded-2xl">
                            <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
                            <span className="font-black text-corporate-text uppercase tracking-tight">{im}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row justify-center gap-6">
                <button 
                  onClick={() => window.print()}
                  className="btn-secondary min-w-[280px] flex items-center justify-center gap-3"
                >
                  <Download className="w-5 h-5" />
                  Export Results
                </button>
                <button 
                  onClick={() => {
                    setView('landing');
                    setCurrentScenario(0);
                    setUserResponse('');
                    setHistory([]);
                    setLastEval(null);
                    setScore(0);
                    setStreak(0);
                    setShowFeedback(false);
                  }}
                  className="btn-primary min-w-[280px] flex items-center justify-center gap-3"
                >
                  <RotateCcw className="w-5 h-5" />
                  Play Again
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-corporate-border bg-corporate-gray/30 py-10">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-corporate-muted">
              Excellence Center Simulation
            </span>
          </div>
          <div className="flex gap-8 text-[10px] uppercase tracking-[0.2em] text-corporate-muted font-black">
            <a href="#" className="hover:text-accent-blue transition-colors">Privacy</a>
            <a href="#" className="hover:text-accent-blue transition-colors">Terms</a>
            <a href="#" className="hover:text-accent-blue transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}




