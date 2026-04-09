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
  Trophy,
  Info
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

  const transition = { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] };

  return (
    <div className="min-h-screen flex flex-col bg-corporate-bg selection:bg-accent-blue/10">
      {/* Header */}
      <header className="w-full border-b border-corporate-border bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-green flex items-center justify-center">
              <div className="w-4 h-4 bg-white/20 rotate-45" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg leading-none tracking-tight text-corporate-text uppercase">
                Action Builder
              </span>
              <span className="text-[10px] font-medium text-corporate-muted uppercase tracking-[0.15em] mt-1">
                Interactive Learning Simulation
              </span>
            </div>
          </div>
          
          {view !== 'landing' && view !== 'complete' && (
            <div className="hidden md:flex items-center gap-8">
              <div className="flex flex-col items-end">
                <span className="label-micro">Participant</span>
                <span className="text-sm font-semibold text-corporate-text">{name || 'Guest'}</span>
              </div>
              <div className="w-px h-8 bg-corporate-border" />
              <div className="flex flex-col items-end">
                <span className="label-micro">Progress</span>
                <span className="text-sm font-semibold text-corporate-text">
                  {view === 'instructions' ? 'Orientation' : `Scenario ${currentScenario + 1} of ${SCENARIOS.length}`}
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex items-center justify-center px-6 py-12 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.section
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={transition}
              className="w-full max-w-3xl text-center space-y-16"
            >
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-block px-4 py-1.5 bg-corporate-gray border border-corporate-border text-[10px] font-bold uppercase tracking-[0.2em] text-accent-blue"
                >
                  Professional Development Module
                </motion.div>
                <div className="space-y-6">
                  <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-corporate-text leading-[1.1]">
                    Responding <br />
                    <span className="text-primary-green">Effectively</span>
                  </h1>
                  <p className="text-lg md:text-xl text-corporate-muted max-w-xl mx-auto leading-relaxed font-light">
                    Master the Acknowledge–Clarify–Act framework to transform workplace feedback into actionable growth.
                  </p>
                </div>
              </div>

              <motion.form 
                onSubmit={handleStart}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="max-w-md mx-auto space-y-5"
              >
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-corporate-muted/40" />
                  <input
                    type="text"
                    placeholder="Enter full name to begin"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-12"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-3">
                  Start Experience
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.form>
            </motion.section>
          )}

          {view === 'welcome' && (
            <motion.section
              key="welcome"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={transition}
              className="w-full max-w-2xl text-center space-y-12"
            >
              <div className="space-y-8">
                <div className="w-20 h-20 bg-primary-green/5 rounded-full flex items-center justify-center mx-auto">
                  <User className="w-8 h-8 text-primary-green" />
                </div>
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold text-corporate-text">
                    Welcome, <span className="text-accent-blue">{name}</span>
                  </h2>
                  <div className="space-y-6 max-w-lg mx-auto">
                    <p className="text-lg text-corporate-muted leading-relaxed">
                      This simulation is designed to refine your ability to handle professional feedback with precision and poise.
                    </p>
                    <div className="p-6 bg-corporate-gray border-l-4 border-primary-green text-left">
                      <p className="text-sm text-corporate-text font-medium">
                        "Effective feedback loops are the cornerstone of organizational excellence."
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setView('instructions')}
                className="btn-primary min-w-[260px] flex items-center justify-center gap-3 mx-auto"
              >
                Begin Orientation
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.section>
          )}

          {view === 'instructions' && (
            <motion.section
              key="instructions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={transition}
              className="w-full max-w-5xl space-y-16"
            >
              <div className="text-center space-y-4">
                <span className="label-micro">Orientation</span>
                <h2 className="text-3xl md:text-4xl font-bold text-corporate-text">
                  The Acknowledge–Clarify–Act Framework
                </h2>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { 
                    title: 'Acknowledge', 
                    desc: 'Validate the feedback without defensiveness. Show that you have heard and understood the message.', 
                    icon: CheckCircle2,
                    color: 'text-primary-green',
                    bg: 'bg-primary-green/5'
                  },
                  { 
                    title: 'Clarify', 
                    desc: 'Seek specific examples to remove ambiguity. Ensure your understanding aligns with the provider\'s intent.', 
                    icon: MessageSquare,
                    color: 'text-accent-blue',
                    bg: 'bg-accent-blue/5'
                  },
                  { 
                    title: 'Act', 
                    desc: 'Define measurable steps for improvement. Commit to a timeline and follow-up process.', 
                    icon: Zap,
                    color: 'text-[#E67E22]',
                    bg: 'bg-[#E67E22]/5'
                  }
                ].map((step, i) => (
                  <motion.div 
                    key={step.title}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="card-enterprise space-y-6 group hover:border-accent-blue/40 transition-all"
                  >
                    <div className={`w-14 h-14 ${step.bg} flex items-center justify-center rounded-sm`}>
                      <step.icon className={`w-7 h-7 ${step.color}`} />
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-corporate-text">{step.title}</h3>
                      <p className="text-sm text-corporate-muted leading-relaxed">{step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="card-enterprise bg-corporate-gray/50 border-dashed space-y-10">
                <div className="flex items-center gap-4">
                  <Info className="w-5 h-5 text-accent-blue" />
                  <span className="text-xs font-bold uppercase tracking-widest text-corporate-text">Practical Application</span>
                </div>
                
                <div className="grid md:grid-cols-2 gap-12">
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-red-600 font-bold text-[10px] uppercase tracking-widest">
                      <XCircle className="w-4 h-4" /> Ineffective Approach
                    </div>
                    <div className="p-5 bg-white border border-red-100 italic text-corporate-muted text-sm">
                      "I don’t think that’s accurate. I followed the instructions exactly as provided."
                    </div>
                  </div>
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-primary-green font-bold text-[10px] uppercase tracking-widest">
                      <CheckCircle2 className="w-4 h-4" /> Effective Approach
                    </div>
                    <div className="p-5 bg-white border border-primary-green/20 text-corporate-text text-sm leading-relaxed">
                      "Thank you for the feedback. Could you share a specific example of where I missed the mark? I will revise the process to ensure this is addressed."
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button 
                  onClick={() => setView('simulation')}
                  className="btn-primary min-w-[280px] flex items-center justify-center gap-3"
                >
                  Start Simulation
                  <ChevronRight className="w-4 h-4" />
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
              transition={transition}
              className="w-full max-w-4xl space-y-10"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                  <span className="label-micro text-accent-blue">Active Session</span>
                  <h2 className="text-3xl font-bold text-corporate-text">Workplace Scenario</h2>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-[10px] font-bold text-corporate-muted uppercase tracking-widest">
                    Scenario {currentScenario + 1} of {SCENARIOS.length}
                  </span>
                  <div className="w-48 h-1 bg-corporate-border rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentScenario + 1) / SCENARIOS.length) * 100}%` }}
                      className="h-full bg-primary-green"
                    />
                  </div>
                </div>
              </div>

              <div className="card-enterprise space-y-8">
                <div className="flex items-start gap-6">
                  <div className="w-12 h-12 bg-corporate-gray flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-6 h-6 text-corporate-muted/40" />
                  </div>
                  <div className="space-y-3">
                    <span className="label-micro">Context</span>
                    <p className="text-2xl text-corporate-text font-medium leading-snug">
                      {SCENARIOS[currentScenario].text}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmitResponse} className="space-y-8">
                <div className="space-y-3">
                  <label className="label-micro ml-1">Your Professional Response</label>
                  <textarea
                    placeholder="Draft your response here using the framework..."
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                    className="input-field min-h-[200px] resize-none py-5 leading-relaxed text-lg"
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button type="submit" className="btn-primary min-w-[240px] flex items-center justify-center gap-3">
                    Submit for Analysis
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.section>
          )}

          {view === 'analysis' && lastEval && (
            <motion.section
              key="analysis"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={transition}
              className="w-full max-w-4xl space-y-12"
            >
              <div className="text-center space-y-3">
                <span className="label-micro text-accent-blue">Evaluation</span>
                <h2 className="text-3xl font-bold text-corporate-text">Performance Analysis</h2>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { label: 'Acknowledge', met: lastEval.acknowledge, color: 'text-primary-green', icon: CheckCircle2, warning: 'Acknowledgment missed' },
                  { label: 'Clarify', met: lastEval.clarify, color: 'text-accent-blue', icon: MessageSquare, warning: 'Clarification needed' },
                  { label: 'Act', met: lastEval.act, color: 'text-[#E67E22]', icon: Zap, warning: 'Action step missing' }
                ].map((item) => (
                  <div key={item.label} className={`card-enterprise !p-6 flex flex-col items-center text-center gap-4 transition-all ${item.met ? 'border-corporate-border' : 'border-red-100 bg-red-50/20'}`}>
                    <div className={`w-12 h-12 flex items-center justify-center rounded-sm ${item.met ? 'bg-corporate-gray' : 'bg-red-50'}`}>
                      {item.met ? (
                        <item.icon className={`w-6 h-6 ${item.color}`} />
                      ) : (
                        <AlertCircle className="w-6 h-6 text-red-500" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-corporate-text">{item.label}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${item.met ? 'text-corporate-muted/60' : 'text-red-500'}`}>
                        {item.met ? 'Criteria Met' : item.warning}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card-enterprise !p-0 overflow-hidden">
                <div className="px-8 py-5 bg-corporate-gray border-b border-corporate-border flex justify-between items-center">
                  <span className="label-micro">Framework Alignment</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-corporate-text">Score</span>
                    <span className="text-xl font-bold text-primary-green">
                      {Object.values(lastEval).filter(Boolean).length} / 3
                    </span>
                  </div>
                </div>
                <div className="p-10 space-y-8">
                  <div className="space-y-4">
                    <span className="label-micro text-accent-blue">Best Practice Reference</span>
                    <div className="p-6 bg-accent-blue/5 border border-accent-blue/10 rounded-sm text-corporate-text leading-relaxed italic text-lg">
                      "{SCENARIOS[currentScenario].suggested}"
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button 
                  onClick={handleNextScenario}
                  className="btn-primary min-w-[280px] flex items-center justify-center gap-3"
                >
                  {currentScenario < SCENARIOS.length - 1 ? 'Proceed to Next Scenario' : 'Generate Final Report'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          )}

          {view === 'complete' && (
            <motion.section
              key="complete"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={transition}
              className="w-full max-w-5xl space-y-16 py-12"
            >
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-primary-green/10 rounded-full flex items-center justify-center mx-auto">
                  <Trophy className="w-10 h-10 text-primary-green" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-4xl md:text-5xl font-bold text-corporate-text">Summary Report</h2>
                  <p className="text-corporate-muted text-lg">Simulation performance overview for {name}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-12 gap-8">
                <div className="md:col-span-4 card-enterprise flex flex-col items-center justify-center text-center space-y-6">
                  <BarChart3 className="w-12 h-12 text-accent-blue" />
                  <div className="space-y-2">
                    <span className="label-micro">Cumulative Score</span>
                    <div className="text-6xl font-bold text-corporate-text">
                      {calculateTotalScore()}
                      <span className="text-2xl text-corporate-muted/30 ml-1">/ {SCENARIOS.length * 3}</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-corporate-gray rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary-green" 
                      style={{ width: `${(calculateTotalScore() / (SCENARIOS.length * 3)) * 100}%` }} 
                    />
                  </div>
                </div>

                <div className="md:col-span-8 space-y-6">
                  <div className="card-enterprise space-y-10">
                    <div className="space-y-6">
                      <h3 className="label-micro">Core Competencies</h3>
                      <div className="grid gap-4">
                        {getStrengthsAndWeaknesses().strengths.map((s, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-primary-green/5 border border-primary-green/10 rounded-sm">
                            <CheckCircle2 className="w-5 h-5 text-primary-green flex-shrink-0" />
                            <span className="font-semibold text-corporate-text text-sm">{s}</span>
                          </div>
                        ))}
                        {getStrengthsAndWeaknesses().strengths.length === 0 && (
                          <p className="text-sm text-corporate-muted italic">No major strengths identified in this session.</p>
                        )}
                      </div>
                    </div>

                    <div className="h-px bg-corporate-border" />

                    <div className="space-y-6">
                      <h3 className="label-micro">Development Opportunities</h3>
                      <div className="grid gap-4">
                        {getStrengthsAndWeaknesses().improvements.map((im, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-red-50/50 border border-red-100 rounded-sm">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                            <span className="font-semibold text-corporate-text text-sm">{im}</span>
                          </div>
                        ))}
                        {getStrengthsAndWeaknesses().improvements.length === 0 && (
                          <p className="text-sm text-primary-green font-semibold">Framework mastery achieved across all scenarios.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row justify-center gap-6 pt-8">
                <button 
                  onClick={() => window.print()}
                  className="btn-secondary min-w-[260px] flex items-center justify-center gap-3"
                >
                  <Download className="w-4 h-4" />
                  Export Report
                </button>
                <button 
                  onClick={() => {
                    setView('landing');
                    setCurrentScenario(0);
                    setUserResponse('');
                    setHistory([]);
                    setLastEval(null);
                  }}
                  className="btn-primary min-w-[260px] flex items-center justify-center gap-3"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart Simulation
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-corporate-border bg-corporate-gray/50">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-corporate-muted">
              Learning Simulation Prototype
            </span>
            <p className="text-[10px] text-corporate-muted/60">
              © 2026 Corporate Excellence Center. All rights reserved.
            </p>
          </div>
          <div className="flex gap-8 text-[10px] uppercase tracking-[0.2em] text-corporate-muted font-bold">
            <a href="#" className="hover:text-accent-blue transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-accent-blue transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-accent-blue transition-colors">Support Center</a>
          </div>
        </div>
      </footer>
    </div>
  );
}




