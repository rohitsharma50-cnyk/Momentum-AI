/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, ShieldAlert, Zap, Clock, Brain, UserCheck, 
  Play, ChevronRight, CheckCircle2, MessageSquare, Flame, 
  Calendar, Monitor, Star, ArrowRight, HeartPulse, X
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [showDemoModal, setShowDemoModal] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 25, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } }
  };

  const features = [
    {
      icon: <Brain className="h-6 w-6 text-[#4F7CFF]" />,
      title: "Smart Prioritization",
      desc: "AI ranks tasks based on deadline urgency, user difficulty, and your personal energy patterns."
    },
    {
      icon: <ShieldAlert className="h-6 w-6 text-[#FF6B6B]" />,
      title: "Deadline Rescue Mode",
      desc: "If a deadline drops under 24 hours, Momentum reorganizes and breaks work into 20-minute micro steps."
    },
    {
      icon: <Zap className="h-6 w-6 text-[#FFB648]" />,
      title: "Fullscreen Focus Workspace",
      desc: "An immersive, distraction-free room with browser synthesized Pink/Brown noise soundscapes and timers."
    },
    {
      icon: <MessageSquare className="h-6 w-6 text-[#63D5FF]" />,
      title: "Empathetic AI Coach",
      desc: "A warm, supportive partner that acts like a caring companion rather than a cold robotic checklist."
    },
    {
      icon: <Flame className="h-6 w-6 text-[#43C37A]" />,
      title: "Burnout Detection & Streaks",
      desc: "Monitors sleep and stress fatigue, suggesting restorative breaks and celebrating streaks with level-up XP."
    },
    {
      icon: <Calendar className="h-6 w-6 text-[#4F7CFF]" />,
      title: "Smart Schedule & Move Auto",
      desc: "Detects calendar conflicts and automatically moves low-priority slots to prevent overwhelm."
    }
  ];

  const testimonials = [
    {
      quote: "Momentum doesn't just stress me out with reminders. It actually stays with me, tells me to start with only 15 minutes, and plays white noise. It saved my final project.",
      author: "Alex Rivera",
      role: "Senior CS Student",
      rating: 5
    },
    {
      quote: "The 'Deadline Rescue Mode' is pure magic. It broke my massive paper into four bite-sized tasks, locked out social media, and walked me across the finish line.",
      author: "Samantha Blake",
      role: "Product Marketing Manager",
      rating: 5
    }
  ];

  return (
    <div id="landing-container" className="min-h-screen bg-[#F7F8FC] text-[#1F2937] overflow-x-hidden selection:bg-[#4F7CFF]/10 selection:text-[#4F7CFF]">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#4F7CFF] flex items-center justify-center text-white shadow-md shadow-[#4F7CFF]/10">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">Momentum AI</span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={onGetStarted}
            className="text-sm font-semibold hover:text-[#4F7CFF] transition-colors cursor-pointer"
          >
            Sign In
          </button>
          <button 
            onClick={onGetStarted}
            className="px-5 py-2.5 bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 text-white rounded-2xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            Start Free
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto space-y-6"
        >
          {/* Tagline pill */}
          <motion.div 
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 bg-[#4F7CFF]/10 border border-[#4F7CFF]/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#4F7CFF]"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            <span>Don't just remind me. Help me finish.</span>
          </motion.div>

          <motion.h1 
            variants={itemVariants}
            className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#1F2937]"
          >
            Stop Missing <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4F7CFF] to-[#63D5FF]">
              Deadlines.
            </span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-base sm:text-lg md:text-xl text-[#6B7280] leading-relaxed max-w-2xl mx-auto"
          >
            Momentum AI is the first supportive productivity companion that behaves like a caring friend and personal coach to actually help you finish your tasks before time runs out.
          </motion.p>

          {/* CTAs */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4"
          >
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-4 bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 text-white font-semibold rounded-2xl shadow-lg shadow-[#4F7CFF]/15 transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              Get Started for Free
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setShowDemoModal(true)}
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-50 text-[#1F2937] border border-[#E6EAF2] font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-[#1F2937]" />
              Watch Demo Tour
            </button>
          </motion.div>
        </motion.div>

        {/* Hero Interactive Mock Preview */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
          className="mt-16 relative rounded-3xl overflow-hidden border border-[#E6EAF2] bg-white shadow-2xl shadow-slate-100 p-4 max-w-5xl mx-auto"
        >
          <div className="flex items-center gap-1.5 pb-3 border-b border-[#E6EAF2]">
            <div className="w-3 h-3 rounded-full bg-[#FF6B6B]"></div>
            <div className="w-3 h-3 rounded-full bg-[#FFB648]"></div>
            <div className="w-3 h-3 rounded-full bg-[#43C37A]"></div>
            <span className="text-xs text-[#6B7280] ml-2 font-mono">momentum-ai-companion / workspace</span>
          </div>

          <div className="bg-[#F7F8FC] p-6 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-5 text-left mt-3">
            {/* Left Box: Rescue Mode Alert */}
            <div className="md:col-span-8 bg-white border border-[#E6EAF2] rounded-2xl p-5 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#FF6B6B]"></div>
              <div className="flex items-center gap-2.5 text-[#FF6B6B]">
                <ShieldAlert className="h-5 w-5 animate-bounce" />
                <span className="font-bold text-xs uppercase tracking-wider">Rescue Mode Triggered</span>
              </div>
              <h4 className="font-bold text-base mt-2 text-[#1F2937]">CS Final Project Submission</h4>
              <p className="text-xs text-[#6B7280] mt-1">Due in 14 hours. Let's break this down to protect your grades.</p>
              
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-3 p-2.5 bg-[#FF6B6B]/5 border border-[#FF6B6B]/15 rounded-xl text-xs">
                  <div className="h-4 w-4 rounded bg-[#FF6B6B] flex items-center justify-center text-white text-[10px]">1</div>
                  <span className="font-medium text-[#1F2937]">Read submission checklist (20m)</span>
                </div>
                <div className="flex items-center gap-3 p-2.5 bg-gray-50 border border-[#E6EAF2] rounded-xl text-xs">
                  <div className="h-4 w-4 rounded bg-[#4F7CFF] flex items-center justify-center text-white text-[10px]">2</div>
                  <span className="font-medium text-[#6B7280]">Structure React App folders (25m)</span>
                </div>
              </div>
            </div>

            {/* Right Box: AI Coach Bubble */}
            <div className="md:col-span-4 bg-gradient-to-br from-[#4F7CFF] to-[#63D5FF] text-white rounded-2xl p-5 shadow-md flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-white" />
                <span className="text-xs font-semibold uppercase tracking-widest">Momentum AI</span>
              </div>
              <div>
                <p className="text-sm font-medium leading-relaxed italic mt-4">
                  "Looks like you're stressing over the project. Don't worry. Let's start with only 20 minutes right now. I'll stay with you."
                </p>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/20">
                  <div className="h-7 w-7 rounded-full bg-white/20 flex items-center justify-center text-xs">🧘</div>
                  <span className="text-xs font-semibold">Your Calm Assistant</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="bg-white border-y border-[#E6EAF2] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-[#1F2937]">Built for Task Completion</h2>
            <p className="text-sm text-[#6B7280]">
              Traditional todo apps just stare at you with pending tasks. Momentum actually coordinates your energy to help you cross the finish line.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="p-6 border border-[#E6EAF2] rounded-3xl bg-[#F7F8FC]/50 hover:bg-white hover:shadow-lg hover:shadow-slate-100 transition-all space-y-4"
              >
                <div className="h-11 w-11 bg-white border border-[#E6EAF2] rounded-xl flex items-center justify-center shadow-sm">
                  {feat.icon}
                </div>
                <h3 className="font-bold text-base text-[#1F2937]">{feat.title}</h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-[#1F2937]">Trusted by Stressed Finishers</h2>
          <p className="text-sm text-[#6B7280]">Here is how Momentum helps developers, marketers, and students defeat anxiety.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((test, idx) => (
            <div key={idx} className="bg-white border border-[#E6EAF2] p-8 rounded-3xl space-y-5 shadow-sm">
              <div className="flex gap-1">
                {[...Array(test.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#FFB648] text-[#FFB648]" />
                ))}
              </div>
              <p className="text-sm text-[#1F2937] leading-relaxed italic">
                "{test.quote}"
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-[#E6EAF2]">
                <div className="h-9 w-9 rounded-full bg-[#4F7CFF]/10 text-[#4F7CFF] flex items-center justify-center font-bold text-xs">
                  {test.author[0]}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1F2937]">{test.author}</h4>
                  <p className="text-[10px] text-[#6B7280]">{test.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA section bottom */}
      <section className="bg-gradient-to-r from-[#4F7CFF] to-[#63D5FF] text-white py-16 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-5">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Regain Control of Your Schedule.</h2>
          <p className="text-sm text-white/90 max-w-xl mx-auto leading-relaxed">
            Join thousands of professionals and students using Momentum AI to protect their sleep, stress levels, and reputations.
          </p>
          <button
            onClick={onGetStarted}
            className="px-8 py-4 bg-white hover:bg-slate-50 text-[#4F7CFF] font-bold rounded-2xl shadow-xl transition-all cursor-pointer inline-flex items-center gap-2 text-sm mt-2"
          >
            Start Free Now
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6EAF2] py-12 text-center text-xs text-[#6B7280] bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-[#4F7CFF] flex items-center justify-center text-white">
              <Sparkles className="h-3 w-3" />
            </div>
            <span className="font-bold text-[#1F2937]">Momentum AI</span>
          </div>
          <p>© 2026 Momentum AI Inc. Created for Hackathon. All rights reserved.</p>
        </div>
      </footer>

      {/* Demo Walkthrough Modal */}
      <AnimatePresence>
        {showDemoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border border-[#E6EAF2] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative"
            >
              <button
                onClick={() => setShowDemoModal(false)}
                className="absolute top-4 right-4 h-8 w-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-[#1F2937] transition-all cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 text-[#4F7CFF]">
                  <Sparkles className="h-5 w-5" />
                  <span className="font-bold text-xs uppercase tracking-wider">Momentum Guided Demo</span>
                </div>

                <h3 className="text-2xl font-bold tracking-tight text-[#1F2937]">How Momentum AI Saves You</h3>
                
                <div className="space-y-4 text-left pt-2">
                  <div className="flex gap-4 items-start">
                    <div className="h-7 w-7 rounded-lg bg-[#4F7CFF]/10 text-[#4F7CFF] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1F2937]">Step 1: Input & AI Auto-Prioritize</h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Add tasks simply or type natural instructions (like "Plan my final biology project"). Momentum immediately queries Gemini to assign urgency score and schedules slots automatically.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="h-7 w-7 rounded-lg bg-[#FF6B6B]/10 text-[#FF6B6B] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1F2937]">Step 2: Emergency Rescue Mode</h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        If a major deadline drops under 24 hours, click 'Rescue Mode'. Momentum automatically splits the daunting load into manageable micro-steps, launches a fullscreen workspace, blocks distractions, and starts a pomodoro.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="h-7 w-7 rounded-lg bg-[#43C37A]/10 text-[#43C37A] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1F2937]">Step 3: Immersive Deep Concentration</h4>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        Plug in headphones. Select rain patterns, pink concentration waves, or deep brown noise synthesized on the spot via Web Audio. Check off steps, earn leveling XP, and collect streak rewards!
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E6EAF2] flex justify-end">
                  <button
                    onClick={() => {
                      setShowDemoModal(false);
                      onGetStarted();
                    }}
                    className="px-6 py-3 bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 text-white font-bold rounded-2xl text-xs transition-all shadow-md shadow-[#4F7CFF]/10 cursor-pointer"
                  >
                    Try Workspace Now
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
