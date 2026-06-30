/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, RotateCcw, Volume2, X, Sparkles, Check, 
  HelpCircle, Disc, CloudRain, ShieldCheck, Moon, Award, Bot
} from 'lucide-react';
import { Task, TaskStep } from '../types';
import { synth } from './AudioSynth';
import confetti from 'canvas-confetti';

interface FocusWorkspaceProps {
  task: Task;
  onExit: () => void;
  onTaskCompleted: (taskId: string) => void;
  onUpdateTaskSteps: (taskId: string, steps: TaskStep[]) => void;
  onAwardXP: (xp: number) => void;
}

const ENCOURAGING_QUOTES = [
  "Take a deep breath. Focus strictly on this 25-minute cycle.",
  "You don't have to finish the entire assignment right now. Just complete this single step.",
  "You are capable of focusing. I am right here with you.",
  "Let's quiet the world for a few minutes. Just you and your work.",
  "A tiny step forward is still a step forward. You've got this.",
  "Momentum starts with the first 5 minutes. Stay with me.",
];

export default function FocusWorkspace({ 
  task, 
  onExit, 
  onTaskCompleted, 
  onUpdateTaskSteps, 
  onAwardXP 
}: FocusWorkspaceProps) {
  // Timer States
  const [sessionLength, setSessionLength] = useState(25); // minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isRunning, setIsRunning] = useState(false);
  
  // Audio Synthesizer States
  const [soundType, setSoundType] = useState<'none' | 'pink' | 'brown' | 'rain'>('none');
  const [volume, setVolume] = useState(0.5);

  // Encouraging notes
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Local Task Steps to check off
  const [steps, setSteps] = useState<TaskStep[]>(task.steps || []);

  // Update quotes periodically
  useEffect(() => {
    const quoteInterval = setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % ENCOURAGING_QUOTES.length);
    }, 15000);
    return () => clearInterval(quoteInterval);
  }, []);

  // Timer Countdown loop
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      // Play a gentle ding (using native browser synth)
      playDingSound();
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
      onAwardXP(100); // 100 XP for full cycle!
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, timeLeft]);

  // Clean up synth when leaving Focus Mode
  useEffect(() => {
    return () => {
      synth.stop();
    };
  }, []);

  // Sync sound properties
  const handleSoundChange = (type: 'none' | 'pink' | 'brown' | 'rain') => {
    setSoundType(type);
    if (type === 'none') {
      synth.stop();
    } else {
      synth.start(type);
      synth.setVolume(volume);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    synth.setVolume(newVol);
  };

  // Browser-native frequency synthesizer for notification chime
  const playDingSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  };

  // Helper formatting mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleStep = (stepId: string) => {
    const updated = steps.map((s) => {
      if (s.id === stepId) {
        const nextState = !s.completed;
        if (nextState) {
          // Trigger reward feedback
          confetti({
            particleCount: 40,
            spread: 50,
            colors: ['#4F7CFF', '#63D5FF', '#43C37A']
          });
          onAwardXP(25); // +25 XP per sub step
        }
        return { ...s, completed: nextState };
      }
      return s;
    });

    setSteps(updated);
    onUpdateTaskSteps(task.id, updated);
  };

  const handleCompleteTask = () => {
    // Confetti rain
    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.5 }
    });
    onAwardXP(150); // Massive XP for completion
    onTaskCompleted(task.id);
    onExit();
  };

  const resetTimer = (mins: number) => {
    setIsRunning(false);
    setSessionLength(mins);
    setTimeLeft(mins * 60);
  };

  const percentComplete = ((sessionLength * 60 - timeLeft) / (sessionLength * 60)) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-[#0F172A] text-white z-50 flex flex-col justify-between overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="h-8 w-8 rounded-xl bg-[#4F7CFF] flex items-center justify-center text-white">
            <Sparkles className="h-4.5 w-4.5 animate-pulse" />
          </div>
          <span className="font-semibold text-xs tracking-tight text-white/95">Momentum AI Focus Room</span>
        </div>

        <button
          onClick={onExit}
          className="h-8 w-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all cursor-pointer text-white/80"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Focus Container */}
      <div className="max-w-4xl w-full mx-auto px-6 grid md:grid-cols-12 gap-5 items-center py-4">
        {/* Left Column: Interactive Timer */}
        <div className="md:col-span-7 flex flex-col items-center">
          {/* Circular Visual Progress */}
          <div className="relative w-56 h-56 flex items-center justify-center rounded-full bg-slate-800/20 border border-slate-700/50 shadow-2xl">
            {/* SVG circle stroke representation */}
            <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="2"
                fill="none"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="46"
                stroke="#4F7CFF"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="289"
                strokeDashoffset={289 - (289 * percentComplete) / 100}
                transition={{ ease: "linear" }}
              />
            </svg>

            {/* Timer Output */}
            <div className="text-center flex flex-col items-center justify-center z-10">
              <span className="text-4xl font-bold tracking-tighter text-white font-mono">
                {formatTime(timeLeft)}
              </span>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-semibold">
                {isRunning ? 'Focused Deeply' : 'Ready'}
              </p>
            </div>
          </div>

          {/* Quick Timer presets */}
          <div className="flex gap-2 mt-5">
            <button
              onClick={() => resetTimer(15)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                sessionLength === 15 
                  ? 'bg-[#4F7CFF] border-[#4F7CFF] text-white' 
                  : 'border-slate-700 hover:bg-slate-800/50 text-slate-300'
              }`}
            >
              15m Break
            </button>
            <button
              onClick={() => resetTimer(25)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                sessionLength === 25 
                  ? 'bg-[#4F7CFF] border-[#4F7CFF] text-white' 
                  : 'border-slate-700 hover:bg-slate-800/50 text-slate-300'
              }`}
            >
              25m Focus
            </button>
            <button
              onClick={() => resetTimer(45)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                sessionLength === 45 
                  ? 'bg-[#4F7CFF] border-[#4F7CFF] text-white' 
                  : 'border-slate-700 hover:bg-slate-800/50 text-slate-300'
              }`}
            >
              45m Sprint
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3.5 mt-4">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`h-12 w-12 rounded-full flex items-center justify-center text-white transition-all transform hover:scale-105 shadow-xl shadow-[#4F7CFF]/10 ${
                isRunning ? 'bg-[#FF6B6B]' : 'bg-[#4F7CFF]'
              }`}
            >
              {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white translate-x-0.5" />}
            </button>

            <button
              onClick={() => resetTimer(sessionLength)}
              className="h-9 w-9 rounded-full border border-slate-700 hover:bg-slate-800 flex items-center justify-center transition-all"
            >
              <RotateCcw className="h-4 w-4 text-slate-300" />
            </button>
          </div>
        </div>

        {/* Right Column: Active Task details and Soundscapes */}
        <div className="md:col-span-5 space-y-4">
          {/* Active Task Info Card */}
          <div className="bg-slate-800/30 border border-slate-700/40 p-4.5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] bg-[#4F7CFF]/20 text-[#63D5FF] px-2 py-0.5 rounded-full font-semibold">
                Focused Task
              </span>
              {task.rescuePlanActive && (
                <span className="text-[10px] bg-[#FF6B6B]/20 text-[#FF6B6B] px-2 py-0.5 rounded-full font-semibold animate-pulse">
                  Rescue Mode Active
                </span>
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">{task.title}</h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{task.description}</p>
            </div>

            {/* Checklist of steps if available */}
            {steps.length > 0 && (
              <div className="space-y-1.5 pt-1.5">
                <h4 className="text-[10px] font-semibold text-slate-300 uppercase tracking-widest">
                  Micro-steps checklist (+25 XP)
                </h4>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {steps.map((step) => (
                    <button
                      key={step.id}
                      onClick={() => toggleStep(step.id)}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-all text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`h-4.5 w-4.5 rounded flex items-center justify-center border transition-all ${
                            step.completed
                              ? 'bg-[#43C37A] border-[#43C37A] text-white'
                              : 'border-slate-600 group-hover:border-slate-500'
                          }`}
                        >
                          {step.completed && <Check className="h-3 w-3" />}
                        </div>
                        <span
                          className={`text-xs ${
                            step.completed ? 'line-through text-slate-500' : 'text-slate-200'
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleCompleteTask}
              className="w-full mt-3 py-2 bg-[#43C37A] hover:bg-[#43C37A]/90 text-white rounded-xl font-bold text-xs transition-all shadow-md shadow-[#43C37A]/15 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Award className="h-3.5 w-3.5" />
              Complete Task & Earn 150 XP
            </button>
          </div>

          {/* Soundscapes Control Card */}
          <div className="bg-slate-800/30 border border-slate-700/40 p-4.5 rounded-xl space-y-3">
            <h4 className="text-[10px] font-semibold text-slate-300 uppercase tracking-widest">
              Ambient Focus Soundscape
            </h4>

            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={() => handleSoundChange('none')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  soundType === 'none'
                    ? 'bg-white text-slate-900 shadow-md font-bold'
                    : 'bg-slate-900/40 border border-slate-800 hover:bg-slate-900/80 text-slate-300'
                }`}
              >
                Silence
              </button>
              <button
                onClick={() => handleSoundChange('pink')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-center justify-center gap-0.5 ${
                  soundType === 'pink'
                    ? 'bg-[#4F7CFF] text-white shadow-md shadow-[#4F7CFF]/10 font-bold'
                    : 'bg-slate-900/40 border border-slate-800 hover:bg-slate-900/80 text-slate-300'
                }`}
              >
                <Disc className="h-3 w-3" />
                Pink
              </button>
              <button
                onClick={() => handleSoundChange('brown')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-center justify-center gap-0.5 ${
                  soundType === 'brown'
                    ? 'bg-[#4F7CFF] text-white shadow-md shadow-[#4F7CFF]/10 font-bold'
                    : 'bg-slate-900/40 border border-slate-800 hover:bg-slate-900/80 text-slate-300'
                }`}
              >
                <Moon className="h-3 w-3" />
                Brown
              </button>
              <button
                onClick={() => handleSoundChange('rain')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-center justify-center gap-0.5 ${
                  soundType === 'rain'
                    ? 'bg-[#4F7CFF] text-white shadow-md shadow-[#4F7CFF]/10 font-bold'
                    : 'bg-slate-900/40 border border-slate-800 hover:bg-slate-900/80 text-slate-300'
                }`}
              >
                <CloudRain className="h-3 w-3" />
                Rain
              </button>
            </div>

            {soundType !== 'none' && (
              <div className="flex items-center gap-2 pt-1.5">
                <Volume2 className="h-3.5 w-3.5 text-slate-400" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="flex-1 accent-[#4F7CFF]"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Guidance Banner */}
      <div className="max-w-4xl w-full mx-auto px-6 py-4">
        <div className="bg-[#4F7CFF]/10 border border-[#4F7CFF]/20 rounded-xl p-4 text-center flex items-center justify-center gap-2.5">
          <Bot className="h-5 w-5 text-[#63D5FF] animate-bounce shrink-0" />
          <AnimatePresence mode="wait">
            <motion.p
              key={quoteIdx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.4 }}
              className="text-xs font-medium text-slate-200"
            >
              "{ENCOURAGING_QUOTES[quoteIdx]}"
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
