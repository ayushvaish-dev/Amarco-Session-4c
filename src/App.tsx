/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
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
  Trophy
} from 'lucide-react';

type ViewState = 'landing' | 'welcome' | 'instructions' | 'simulation' | 'analysis' | 'complete';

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
  const [history, setHistory] = useState<{scenario: Scenario, response: string, eval: Evaluation}[]>([]);
  const [lastEval, setLastEval] = useState<Evaluation | null>(null);

  const handleStart = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setView('welcome');
    }
  };

  const handleSubmitResponse = (e: FormEvent) => {
    e.preventDefault();
    if (userResponse.trim()) {
      // Mock analysis logic based on keywords for interactive feel
      const lower = userResponse.toLowerCase();
      const mockEval: Evaluation = {
        acknowledge: lower.includes('thank') || lower.includes('appreciate') || lower.includes('hear') || lower.includes('understand'),
        clarify: lower.includes('?') || lower.includes('clarify') || lower.includes('example') || lower.includes('what') || lower.includes('how'),
        act: lower.includes('will') || lower.includes('work on') || lower.includes('improve') || lower.includes('next') || lower.includes('adjust')
      };
      
      setLastEval(mockEval);
      setHistory(prev => [...prev, { 
        scenario: SCENARIOS[currentScenario], 
        response: userResponse, 
        eval: mockEval 
      }]);
      setView('analysis');
    }
  };

  const handleNextScenario = () => {
    if (currentScenario < SCENARIOS.length - 1) {
      setCurrentScenario(prev => prev + 1);
      setUserResponse('');
      setView('simulation');
    } else {
      setView('complete');
    }
  };

  const calculateTotalScore = () => {
    return history.reduce((acc, item) => {
      let score = 0;
      if (item.eval.acknowledge) score++;
      if (item.eval.clarify) score++;
      if (item.eval.act) score++;
      return acc + score;
    }, 0);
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

  return (
    <div className="min-h-screen flex flex-col bg-corporate-bg selection:bg-accent-blue/20">
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-green rounded-sm" />
          <span className="font-bold text-lg tracking-tight uppercase text-corporate-text">
            Action Builder
          </span>
        </div>
        <div className="hidden md:block text-xs uppercase tracking-widest text-corporate-text/40 font-medium">
          Corporate Learning Simulation
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-6 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.section
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-2xl text-center space-y-12"
            >
              <div className="space-y-6">
                <motion.h1 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-5xl md:text-7xl font-bold tracking-tight text-corporate-text leading-tight"
                >
                  Responding <br />
                  <span className="text-primary-green">Effectively</span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-lg md:text-xl text-corporate-text/70 max-w-lg mx-auto leading-relaxed"
                >
                  An interactive simulation to practice responding to feedback using the 
                  <span className="font-semibold text-corporate-text"> Acknowledge–Clarify–Act</span> framework.
                </motion.p>
              </div>

              <motion.form 
                onSubmit={handleStart}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="max-w-md mx-auto space-y-4"
              >
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-corporate-text/30 group-focus-within:text-accent-blue transition-colors" />
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-12"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 group">
                  Start Experience
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.form>
            </motion.section>
          )}

          {view === 'welcome' && (
            <motion.section
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-2xl text-center space-y-10"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-corporate-gray rounded-full text-xs font-semibold uppercase tracking-wider text-corporate-text/60">
                <span className="w-2 h-2 rounded-full bg-primary-green animate-pulse" />
                Step 1 of 5
              </div>

              <div className="space-y-6">
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-corporate-text">
                  Welcome, <span className="text-accent-blue">{name}</span>
                </h2>
                <div className="space-y-4 max-w-lg mx-auto">
                  <p className="text-lg text-corporate-text/80 leading-relaxed">
                    In this interactive experience, you will practice responding to workplace feedback using a structured approach.
                  </p>
                  <p className="text-base text-corporate-text/60 leading-relaxed">
                    You will be presented with real-world scenarios and guided to improve your responses.
                  </p>
                </div>
              </div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="pt-4"
              >
                <button 
                  onClick={() => setView('instructions')}
                  className="btn-primary w-full md:w-auto md:min-w-[240px] flex items-center justify-center gap-2 group"
                >
                  Continue
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            </motion.section>
          )}

          {view === 'instructions' && (
            <motion.section
              key="instructions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full max-w-4xl space-y-12 py-12"
            >
              <div className="text-center space-y-4">
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-corporate-text">
                  How to Respond to Feedback Effectively
                </h2>
                <p className="text-corporate-text/60 max-w-xl mx-auto">
                  Master the Acknowledge–Clarify–Act framework to turn feedback into growth opportunities.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { 
                    title: 'Acknowledge', 
                    desc: 'Recognize and accept the feedback professionally', 
                    icon: CheckCircle2,
                    color: 'text-primary-green'
                  },
                  { 
                    title: 'Clarify', 
                    desc: 'Ask questions to better understand the feedback', 
                    icon: MessageSquare,
                    color: 'text-accent-blue'
                  },
                  { 
                    title: 'Act', 
                    desc: 'Commit to specific actions for improvement', 
                    icon: Zap,
                    color: 'text-orange-500'
                  }
                ].map((step, i) => (
                  <motion.div 
                    key={step.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-8 bg-white border border-corporate-border rounded-xl space-y-4 hover:border-accent-blue/30 transition-colors"
                  >
                    <step.icon className={`w-8 h-8 ${step.color}`} />
                    <h3 className="text-xl font-bold text-corporate-text">{step.title}</h3>
                    <p className="text-sm text-corporate-text/60 leading-relaxed">{step.desc}</p>
                  </motion.div>
                ))}
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-corporate-gray rounded-2xl p-8 md:p-12 space-y-8"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent-blue">Example</span>
                  <div className="h-px flex-grow bg-corporate-border" />
                </div>
                
                <div className="grid md:grid-cols-2 gap-12">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-red-500 font-semibold text-sm">
                      <XCircle className="w-4 h-4" /> Poor Response
                    </div>
                    <p className="text-lg text-corporate-text/40 italic">"I don’t think that’s accurate."</p>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-primary-green font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4" /> Effective Response
                    </div>
                    <p className="text-lg text-corporate-text leading-relaxed">
                      "Thank you for the feedback. Could you share an example? I will work on improving this in future meetings."
                    </p>
                  </div>
                </div>
              </motion.div>

              <div className="flex justify-center pt-4">
                <button 
                  onClick={() => setView('simulation')}
                  className="btn-primary min-w-[240px] flex items-center justify-center gap-2 group"
                >
                  Start Simulation
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.section>
          )}

          {view === 'simulation' && (
            <motion.section
              key="simulation"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="w-full max-w-3xl space-y-8"
            >
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent-blue">Interactive Simulation</span>
                  <h2 className="text-2xl font-bold text-corporate-text">Practice Scenario</h2>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-corporate-text/40 uppercase tracking-widest">
                    Scenario {currentScenario + 1} of {SCENARIOS.length}
                  </span>
                  <div className="w-32 h-1.5 bg-corporate-gray rounded-full mt-2 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentScenario + 1) / SCENARIOS.length) * 100}%` }}
                      className="h-full bg-primary-green"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-corporate-border rounded-2xl p-8 md:p-12 shadow-sm space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-corporate-gray flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-corporate-text/40" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-corporate-text/40 uppercase tracking-widest">Feedback Received</span>
                    <p className="text-xl md:text-2xl text-corporate-text font-medium leading-relaxed">
                      {SCENARIOS[currentScenario].text}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmitResponse} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-corporate-text/40 uppercase tracking-widest ml-1">
                    Your Response
                  </label>
                  <textarea
                    placeholder="Type your response using Acknowledge–Clarify–Act..."
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                    className="input-field min-h-[160px] resize-none py-4 leading-relaxed"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 group h-14">
                  Submit Response
                  <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
              </form>
            </motion.section>
          )}

          {view === 'analysis' && lastEval && (
            <motion.section
              key="analysis"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-3xl space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-corporate-text">Response Analysis</h2>
                <p className="text-corporate-text/60">How well did you apply the framework?</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { label: 'Acknowledge', met: lastEval.acknowledge, color: 'text-primary-green', icon: CheckCircle2, warning: 'Acknowledgment missed' },
                  { label: 'Clarify', met: lastEval.clarify, color: 'text-accent-blue', icon: MessageSquare, warning: 'Clarification needed' },
                  { label: 'Act', met: lastEval.act, color: 'text-orange-500', icon: Zap, warning: 'No action step included' }
                ].map((item) => (
                  <div key={item.label} className={`p-6 rounded-xl border ${item.met ? 'bg-white border-corporate-border' : 'bg-red-50/30 border-red-100'} flex flex-col items-center text-center gap-3`}>
                    {item.met ? (
                      <>
                        <item.icon className={`w-6 h-6 ${item.color}`} />
                        <span className="text-sm font-bold text-corporate-text">{item.label}</span>
                        <span className="text-xs text-corporate-text/40">Successfully applied</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-6 h-6 text-red-400" />
                        <span className="text-sm font-bold text-corporate-text">{item.label}</span>
                        <span className="text-xs text-red-500/70 font-medium">{item.warning}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-white border border-corporate-border rounded-2xl overflow-hidden">
                <div className="px-8 py-4 bg-corporate-gray border-bottom border-corporate-border flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-widest text-corporate-text/40">Evaluation Score</span>
                  <span className="text-lg font-bold text-corporate-text">
                    {Object.values(lastEval).filter(Boolean).length} / 3
                  </span>
                </div>
                <div className="p-8 space-y-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-accent-blue">Suggested Response</span>
                    <div className="p-4 bg-accent-blue/5 border border-accent-blue/10 rounded-lg text-corporate-text leading-relaxed italic">
                      "{SCENARIOS[currentScenario].suggested}"
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleNextScenario}
                className="btn-primary w-full flex items-center justify-center gap-2 group h-14"
              >
                {currentScenario < SCENARIOS.length - 1 ? 'Next Scenario' : 'View Final Report'}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.section>
          )}

          {view === 'complete' && (
            <motion.section
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-4xl space-y-10 py-12"
            >
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-primary-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-primary-green" />
                </div>
                <h2 className="text-4xl font-bold text-corporate-text">Summary Report</h2>
                <p className="text-corporate-text/60">Performance overview for {name}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-1 bg-white border border-corporate-border rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-4">
                  <BarChart3 className="w-10 h-10 text-accent-blue" />
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-corporate-text/40">Total Score</span>
                    <div className="text-5xl font-bold text-corporate-text">
                      {calculateTotalScore()}
                      <span className="text-xl text-corporate-text/30"> / {SCENARIOS.length * 3}</span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-6">
                  <div className="bg-white border border-corporate-border rounded-2xl p-8 space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-corporate-text/40">Key Strengths</h3>
                      <div className="space-y-3">
                        {getStrengthsAndWeaknesses().strengths.map((s, i) => (
                          <div key={i} className="flex items-center gap-3 text-corporate-text">
                            <CheckCircle2 className="w-5 h-5 text-primary-green flex-shrink-0" />
                            <span className="font-medium">{s}</span>
                          </div>
                        ))}
                        {getStrengthsAndWeaknesses().strengths.length === 0 && (
                          <p className="text-sm text-corporate-text/40 italic">No major strengths identified yet.</p>
                        )}
                      </div>
                    </div>

                    <div className="h-px bg-corporate-border" />

                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-corporate-text/40">Improvement Areas</h3>
                      <div className="space-y-3">
                        {getStrengthsAndWeaknesses().improvements.map((im, i) => (
                          <div key={i} className="flex items-center gap-3 text-corporate-text">
                            <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                            <span className="font-medium">{im}</span>
                          </div>
                        ))}
                        {getStrengthsAndWeaknesses().improvements.length === 0 && (
                          <p className="text-sm text-corporate-text/40 italic">Keep up the excellent work!</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row justify-center gap-4 pt-4">
                <button 
                  onClick={() => console.log('Downloading action sheet...')}
                  className="px-8 py-3 rounded-md border border-corporate-border font-semibold flex items-center justify-center gap-2 hover:bg-corporate-gray transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Action Sheet
                </button>
                <button 
                  onClick={() => {
                    setView('landing');
                    setCurrentScenario(0);
                    setUserResponse('');
                    setHistory([]);
                    setLastEval(null);
                  }}
                  className="btn-primary min-w-[240px] flex items-center justify-center gap-2 group"
                >
                  <RotateCcw className="w-4 h-4 group-hover:rotate-[-45deg] transition-transform" />
                  Restart Simulation
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-10 border-t border-corporate-border/50 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-corporate-text/40 font-medium uppercase tracking-widest">
          Learning Simulation Prototype
        </p>
        <div className="flex gap-6 text-[10px] uppercase tracking-widest text-corporate-text/30 font-bold">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Support</span>
        </div>
      </footer>
    </div>
  );
}



