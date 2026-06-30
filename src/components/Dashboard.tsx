/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Calendar, Plus, Bot, Clock, AlertTriangle, 
  Flame, BatteryCharging, Smile, Zap, Trash2, Check,
  Volume2, HelpCircle, User, ArrowRight, Lightbulb, Dumbbell,
  ShieldAlert, RefreshCw, BarChart2, Award, LogOut
} from 'lucide-react';
import { Task, Habit, ChatMessage, UserProfile, ProductivityStats, TaskStep } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import confetti from 'canvas-confetti';
import AICoach from './AICoach';

interface DashboardProps {
  user: UserProfile;
  tasks: Task[];
  habits: Habit[];
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'priorityScore'> & { id?: string }) => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onUpdateHabits: (habits: Habit[]) => void;
  onTriggerFocusMode: (task: Task) => void;
  onLogout: () => void;
  onAwardXP: (xp: number) => void;
  onUpdateUserProfile: (profile: Partial<UserProfile>) => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  Academics: '📚',
  Work: '💼',
  Personal: '🏠',
  Health: '🍎',
  Creative: '🎨'
};

const RANDOM_QUOTES = [
  "You still need around 2 hours to finish this. You are usually productive after 8 PM. Let's start with only 20 minutes.",
  "You've finished 3 tasks today! Your focus consistency is increasing.",
  "Don't worry about the final grade right now. Just focus on starting the introduction.",
  "Your energy matches your top tasks. This is a perfect window to finish the chemistry laboratory draft.",
];

export default function Dashboard({
  user,
  tasks,
  habits,
  onAddTask,
  onUpdateTasks,
  onUpdateHabits,
  onTriggerFocusMode,
  onLogout,
  onAwardXP,
  onUpdateUserProfile
}: DashboardProps) {
  // Input fields
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [taskCategory, setTaskCategory] = useState('Academics');
  const [taskEstHours, setTaskEstHours] = useState(1);
  const [taskImportance, setTaskImportance] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskEnergy, setTaskEnergy] = useState<'low' | 'medium' | 'high'>('medium');

  // Voice Assistant input
  const [voiceText, setVoiceText] = useState('');
  const [isParsingVoice, setIsParsingVoice] = useState(false);

  // AI loading indicators
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [isRescueRunning, setIsRescueRunning] = useState<string | null>(null);
  const [coachingAdvice, setCoachingAdvice] = useState<string>(
    "Welcome! Looks like you have a clear runway today. Adjust your stress and energy levels below to help me reorganize your day."
  );

  // Chat integration
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isCoachThinking, setIsCoachThinking] = useState(false);

  // Burnout report state
  const [burnoutRisk, setBurnoutRisk] = useState<{
    score: number;
    risk: string;
    suggestions: string[];
    message: string;
  }>({
    score: 15,
    risk: 'Low',
    suggestions: ['Take a 5-minute water break', 'Do 4-7-8 breathing'],
    message: 'You are working at a safe, healthy pace. Keep it up!'
  });

  // Calendar conflicts preview
  const [conflicts, setConflicts] = useState<string[]>([]);

  // Periodically run burnout evaluation and conflict checking
  useEffect(() => {
    evaluateBurnout();
    detectCalendarConflicts();
  }, [tasks, user.stressLevel, user.energyLevel]);

  // Initial prioritized greeting
  useEffect(() => {
    if (tasks.length > 0) {
      triggerAIPrioritize();
    }
  }, []);

  // AI PRIORITIZATION
  const triggerAIPrioritize = async () => {
    setIsPrioritizing(true);
    try {
      const response = await fetch('/api/ai/prioritize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks,
          stressLevel: user.stressLevel,
          energyLevel: user.energyLevel
        })
      });
      const data = await response.json();
      if (data.prioritizedTasks) {
        // Sync calculated priority scores and scheduled start times from AI
        const updated = tasks.map((t) => {
          const aiMatch = data.prioritizedTasks.find((pt: any) => pt.id === t.id);
          if (aiMatch) {
            return {
              ...t,
              priorityScore: aiMatch.priorityScore,
              scheduledStart: aiMatch.scheduledStart || t.scheduledStart
            };
          }
          return t;
        });
        onUpdateTasks(updated);
        setCoachingAdvice(data.coachingMessage);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsPrioritizing(false);
    }
  };

  // AI DEADLINE RESCUE MODE TRIGGER
  const triggerRescueMode = async (task: Task) => {
    setIsRescueRunning(task.id);
    try {
      const response = await fetch('/api/ai/rescue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task })
      });
      const data = await response.json();
      if (data.microSteps) {
        // Create full task steps list
        const generatedSteps: TaskStep[] = data.microSteps.map((step: string, index: number) => ({
          id: `step-${index}`,
          title: step,
          completed: false
        }));

        const updated = tasks.map((t) => {
          if (t.id === task.id) {
            return {
              ...t,
              steps: generatedSteps,
              rescuePlanActive: true
            };
          }
          return t;
        });

        onUpdateTasks(updated);
        setCoachingAdvice(`🚨 Rescue Mode activated for: ${task.title}. ${data.coachingTip} Distractions to block: ${data.distractionsToBlock.join(', ')}`);
        
        // Open focus mode directly on this task
        setTimeout(() => {
          onTriggerFocusMode({
            ...task,
            steps: generatedSteps,
            rescuePlanActive: true
          });
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRescueRunning(null);
    }
  };

  // AI VOICE / NATURAL LANGUAGE TRANSCRIBE
  const handleVoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voiceText.trim() || isParsingVoice) return;

    setIsParsingVoice(true);
    try {
      const response = await fetch('/api/ai/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ utterance: voiceText })
      });
      const data = await response.json();
      if (data.parsedTasks && data.parsedTasks.length > 0) {
        // Import parsed tasks
        data.parsedTasks.forEach((pt: any) => {
          // Calculate deadline date based on days from now
          const d = new Date();
          d.setDate(d.getDate() + pt.deadlineDaysFromNow);
          
          onAddTask({
            title: pt.title,
            description: pt.description || '',
            category: pt.category || 'Academics',
            estimatedHours: pt.estimatedHours || 1,
            deadline: d.toISOString().split('T')[0],
            importance: pt.importance || 'medium',
            energyRequired: pt.energyRequired || 'medium',
            tags: [pt.category || 'AI-Parsed'],
            status: 'pending'
          });
        });

        // Trigger confetti & reward
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
        onAwardXP(50); // XP for voice addition

        setCoachingAdvice(data.coachingGreeting);
        setVoiceText('');

        // Trigger priority recalculations
        setTimeout(() => {
          triggerAIPrioritize();
        }, 800);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsParsingVoice(false);
    }
  };

  // AI BURNOUT RISK INDEX CALCULATION
  const evaluateBurnout = async () => {
    try {
      const response = await fetch('/api/ai/burnout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks,
          stressLevel: user.stressLevel,
          energyLevel: user.energyLevel,
          hoursWorkedToday: 4.5 // Simulated for preview
        })
      });
      const data = await response.json();
      if (data.burnoutScore !== undefined) {
        setBurnoutRisk({
          score: data.burnoutScore,
          risk: data.riskLevel,
          suggestions: data.suggestions,
          message: data.warningMessage
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // CALENDAR CONFLICT DETECTION
  const detectCalendarConflicts = () => {
    const dates: Record<string, number> = {};
    const conflictList: string[] = [];

    tasks.forEach((t) => {
      const dStr = t.deadline.split('T')[0];
      if (t.status !== 'completed') {
        dates[dStr] = (dates[dStr] || 0) + t.estimatedHours;
      }
    });

    Object.entries(dates).forEach(([date, hours]) => {
      if (hours > 6) {
        conflictList.push(`Overbooked Alert: You have ${hours} hours of estimated work on ${date}.`);
      }
    });

    setConflicts(conflictList);
  };

  // AI AUTOSCHEDULER RESOLUTION (Moves low-priority items)
  const resolveConflictsWithAI = () => {
    // Shifts deadline of low-priority tasks forward by 1 day
    const updated = tasks.map((t) => {
      if (t.status !== 'completed' && t.priorityScore < 40) {
        const currentDeadline = new Date(t.deadline);
        currentDeadline.setDate(currentDeadline.getDate() + 1);
        return {
          ...t,
          deadline: currentDeadline.toISOString().split('T')[0]
        };
      }
      return t;
    });

    onUpdateTasks(updated);
    confetti({
      particleCount: 50,
      spread: 40
    });
    setCoachingAdvice("📅 Calendar resolved! I have moved lower priority work (Priority Score < 40) to tomorrow to protect your peace of mind.");
  };

  // Chat submit
  const handleSendCoachMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    const newMsgs = [...chatMessages, userMsg];
    setChatMessages(newMsgs);
    setIsCoachThinking(true);

    try {
      const response = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMsgs,
          currentTasks: tasks.filter((t) => t.status !== 'completed')
        })
      });
      const data = await response.json();
      if (data.text) {
        const coachMsg: ChatMessage = {
          id: `msg-coach-${Date.now()}`,
          role: 'model',
          text: data.text,
          timestamp: new Date().toISOString()
        };
        setChatMessages((prev) => [...prev, coachMsg]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCoachThinking(false);
    }
  };

  // Standard manual task creation
  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    onAddTask({
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      deadline: taskDeadline || new Date().toISOString().split('T')[0],
      category: taskCategory,
      estimatedHours: taskEstHours,
      importance: taskImportance,
      energyRequired: taskEnergy,
      tags: [taskCategory],
      status: 'pending'
    });

    // Reset inputs
    setTaskTitle('');
    setTaskDesc('');
    setTaskDeadline('');
    setTaskEstHours(1);

    confetti({
      particleCount: 30,
      spread: 30
    });
    onAwardXP(15);

    // Re-prioritize after adding
    setTimeout(() => {
      triggerAIPrioritize();
    }, 600);
  };

  // Complete task manually
  const completeTaskDirectly = (taskId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        return { ...t, status: 'completed' as const };
      }
      return t;
    });
    onUpdateTasks(updated);
    confetti({
      particleCount: 100,
      spread: 50
    });
    onAwardXP(100);
  };

  // Toggle habit check-in
  const toggleHabitComplete = (habitId: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const updated = habits.map((h) => {
      if (h.id === habitId) {
        const isDoneToday = h.lastCompleted === todayStr;
        let nextStreak = h.streak;
        let nextHistory = [...h.history];

        if (isDoneToday) {
          // Uncheck
          nextStreak = Math.max(0, h.streak - 1);
          nextHistory = h.history.filter((hist) => hist.date !== todayStr);
          return {
            ...h,
            streak: nextStreak,
            history: nextHistory,
            lastCompleted: undefined
          };
        } else {
          // Check
          nextStreak += 1;
          nextHistory.push({ date: todayStr, completed: true });
          confetti({
            particleCount: 40,
            colors: ['#4F7CFF', '#43C37A']
          });
          onAwardXP(20);
          return {
            ...h,
            streak: nextStreak,
            history: nextHistory,
            lastCompleted: todayStr
          };
        }
      }
      return h;
    });

    onUpdateHabits(updated);
  };

  // Delete task
  const deleteTask = (taskId: string) => {
    const filtered = tasks.filter((t) => t.id !== taskId);
    onUpdateTasks(filtered);
  };

  // Sort tasks by priority score (descending)
  const sortedTasks = [...tasks].sort((a, b) => b.priorityScore - a.priorityScore);
  const activeTasks = sortedTasks.filter((t) => t.status !== 'completed');
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;

  // Chart data calculation
  const productivityHistoryData = [
    { name: 'Mon', tasks: 1 },
    { name: 'Tue', tasks: 3 },
    { name: 'Wed', tasks: completedTasksCount + 1 },
    { name: 'Thu', tasks: completedTasksCount + 2 },
    { name: 'Fri', tasks: completedTasksCount + 4 },
    { name: 'Sat', tasks: completedTasksCount + 5 },
    { name: 'Sun', tasks: completedTasksCount + 6 }
  ];

  return (
    <div id="dashboard-wrapper" className="min-h-screen bg-[#F7F8FC] py-4 selection:bg-[#4F7CFF]/15">
      {/* Top Header */}
      <header className="max-w-7xl mx-auto px-4 mb-4 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#4F7CFF] flex items-center justify-center text-white shadow-md shadow-[#4F7CFF]/20">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1F2937]">Momentum OS</h1>
            <p className="text-[11px] text-[#6B7280]">Welcome back, {user.name} • Level {user.level} productivity architect</p>
          </div>
        </div>

        {/* Level up / XP badge */}
        <div className="flex items-center gap-3 bg-white border border-[#E6EAF2] p-2 rounded-xl shadow-sm">
          <div className="text-right">
            <span className="text-[9px] uppercase font-bold text-[#4F7CFF]">Level {user.level} Progress</span>
            <div className="w-28 bg-[#E6EAF2] h-1.5 rounded-full overflow-hidden mt-0.5">
              <div 
                className="bg-gradient-to-r from-[#4F7CFF] to-[#63D5FF] h-full rounded-full transition-all duration-500"
                style={{ width: `${(user.xp % 500) / 5}%` }}
              ></div>
            </div>
            <span className="text-[9px] text-[#6B7280] font-mono mt-0.5 block">{user.xp % 500} / 500 XP</span>
          </div>

          <button 
            onClick={onLogout}
            className="p-1.5 text-slate-400 hover:text-[#FF6B6B] border border-[#E6EAF2] hover:border-[#FF6B6B]/20 rounded-lg transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Column: Sliders, Today's Focus, Upcoming, Schedule, Forms (8 spans) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Wellness Inputs & AI Recommendations Header */}
          <div className="bg-white border border-[#E6EAF2] p-4 rounded-xl shadow-sm space-y-3.5">
            <div className="flex flex-col md:flex-row gap-3.5 items-center justify-between pb-3 border-b border-[#E6EAF2]">
              <div className="flex gap-4 w-full md:w-auto">
                {/* Stress Level slider */}
                <div className="flex-1 min-w-[120px]">
                  <label className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1">
                    <Smile className="h-3 w-3 text-[#FFB648]" />
                    Stress Level: {user.stressLevel}/10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={user.stressLevel}
                    onChange={(e) => onUpdateUserProfile({ stressLevel: parseInt(e.target.value) })}
                    className="w-full mt-1 accent-[#FFB648] cursor-pointer"
                  />
                </div>

                {/* Energy slider */}
                <div className="flex-1 min-w-[120px]">
                  <label className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-1">
                    <BatteryCharging className="h-3 w-3 text-[#4F7CFF]" />
                    User Energy: {user.energyLevel}/10
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={user.energyLevel}
                    onChange={(e) => onUpdateUserProfile({ energyLevel: parseInt(e.target.value) })}
                    className="w-full mt-1 accent-[#4F7CFF] cursor-pointer"
                  />
                </div>
              </div>

              <button
                onClick={triggerAIPrioritize}
                disabled={isPrioritizing}
                className="w-full md:w-auto px-3.5 py-1.5 bg-[#4F7CFF]/10 text-[#4F7CFF] hover:bg-[#4F7CFF] hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isPrioritizing ? (
                  <RefreshCw className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                AI Re-Prioritize
              </button>
            </div>

            {/* AI Quote Banner */}
            <div className="p-3 bg-[#4F7CFF]/5 border border-[#4F7CFF]/10 rounded-xl flex gap-2.5 items-start">
              <div className="h-7 w-7 rounded-lg bg-[#4F7CFF] flex items-center justify-center text-white shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] font-bold text-[#4F7CFF] uppercase tracking-widest">Empathetic Strategy Guidance</span>
                <p className="text-xs text-[#1F2937] leading-relaxed font-medium">
                  "{coachingAdvice}"
                </p>
              </div>
            </div>
          </div>

          {/* Today's Focus Box (Bento Main) */}
          <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 h-16 w-16 bg-[#4F7CFF]/5 rounded-bl-full pointer-events-none"></div>
            
            <div className="flex items-center justify-between">
              <span className="text-[9px] bg-[#4F7CFF]/10 text-[#4F7CFF] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                💡 Current Top Focus
              </span>
              {activeTasks.length > 0 && (
                <span className="text-[11px] text-[#6B7280] font-semibold flex items-center gap-1">
                  AI Priority Score: 
                  <span className="font-bold text-[#4F7CFF] bg-[#4F7CFF]/10 px-1.5 py-0.5 rounded font-mono">
                    {activeTasks[0].priorityScore || 85}
                  </span>
                </span>
              )}
            </div>

            {activeTasks.length > 0 ? (
              <div className="mt-3.5 space-y-3">
                <div>
                  <h3 className="text-lg font-bold text-[#1F2937] tracking-tight">{activeTasks[0].title}</h3>
                  <p className="text-xs text-[#6B7280] mt-0.5">{activeTasks[0].description || 'No description provided.'}</p>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-gray-500 pt-0.5">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#4F7CFF]" />
                    Est. {activeTasks[0].estimatedHours} hrs
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#4F7CFF]" />
                    Due {activeTasks[0].deadline}
                  </span>
                  <span className="bg-[#E6EAF2] text-[#1F2937] px-1.5 py-0.5 rounded text-[9px] font-semibold">
                    {activeTasks[0].category}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-[#E6EAF2] flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => onTriggerFocusMode(activeTasks[0])}
                    className="flex-1 py-2 px-3 bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Launch Focus Room
                  </button>
                  <button
                    onClick={() => triggerRescueMode(activeTasks[0])}
                    disabled={isRescueRunning === activeTasks[0].id}
                    className="py-2 px-3 bg-[#FF6B6B]/15 hover:bg-[#FF6B6B]/25 text-[#FF6B6B] border border-[#FF6B6B]/20 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isRescueRunning === activeTasks[0].id ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    )}
                    Activate Rescue Mode
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 py-6 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                <Smile className="h-8 w-8 text-gray-400 mx-auto mb-1.5" />
                <h4 className="font-semibold text-xs text-gray-800">Clear runway!</h4>
                <p className="text-xs text-gray-500 max-w-xs mx-auto mt-0.5">No pending tasks. Add a task below to let Momentum organize your focus.</p>
              </div>
            )}
          </div>

          {/* Urgent & Upcoming tasks */}
          <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm space-y-3">
            <h3 className="font-bold text-xs text-[#1F2937] flex items-center justify-between">
              <span>Upcoming & Urgent Tasks ({activeTasks.length})</span>
              <span className="text-[9px] text-[#6B7280] font-medium">Ranked by Priority Score</span>
            </h3>

            {activeTasks.length > 1 ? (
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {activeTasks.slice(1).map((task) => (
                  <div 
                    key={task.id}
                    className="p-3 bg-[#F7F8FC]/50 hover:bg-white border border-[#E6EAF2] rounded-xl transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#1F2937] group-hover:text-[#4F7CFF] transition-colors">
                          {task.title}
                        </span>
                        <span className="text-[8px] bg-white border border-[#E6EAF2] text-[#6B7280] px-1 py-0.2 rounded font-mono font-semibold">
                          PS: {task.priorityScore}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280] leading-snug line-clamp-1">{task.description}</p>
                      
                      <div className="flex items-center gap-2 text-[9px] text-gray-400 pt-1">
                        <span className="flex items-center gap-0.5">
                          <Clock className="h-2.5 w-2.5" />
                          {task.estimatedHours}h
                        </span>
                        <span>•</span>
                        <span>Due {task.deadline}</span>
                        <span>•</span>
                        <span className="font-semibold text-[#1F2937]">{CATEGORY_ICONS[task.category] || '📎'} {task.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => completeTaskDirectly(task.id)}
                        className="h-7 w-7 bg-white hover:bg-[#43C37A]/10 text-slate-400 hover:text-[#43C37A] border border-[#E6EAF2] hover:border-[#43C37A]/30 rounded-lg flex items-center justify-center transition-all cursor-pointer"
                        title="Complete task"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => triggerRescueMode(task)}
                        className="h-7 px-2 bg-white hover:bg-[#FF6B6B]/10 text-slate-400 hover:text-[#FF6B6B] border border-[#E6EAF2] hover:border-[#FF6B6B]/30 rounded-lg flex items-center justify-center text-[10px] font-semibold transition-all cursor-pointer"
                        title="Rescue mode"
                      >
                        Rescue
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="h-7 w-7 bg-white hover:bg-[#FF6B6B]/10 text-slate-400 hover:text-[#FF6B6B] border border-[#E6EAF2] hover:border-[#FF6B6B]/30 rounded-lg flex items-center justify-center transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                        title="Delete task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTasks.length <= 1 ? (
              <p className="text-xs text-[#6B7280] italic">No further upcoming tasks. Add more below!</p>
            ) : null}
          </div>

          {/* Calendar Slot Preview & Resolution */}
          <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-[#1F2937] flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#4F7CFF]" />
                Interactive Calendar Integration
              </h3>
              
              {conflicts.length > 0 && (
                <button
                  onClick={resolveConflictsWithAI}
                  className="px-2.5 py-1 bg-[#FF6B6B]/10 text-[#FF6B6B] hover:bg-[#FF6B6B] hover:text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                >
                  Resolve Conflicts with AI
                </button>
              )}
            </div>

            {conflicts.length > 0 && (
              <div className="p-2.5 bg-[#FF6B6B]/10 border border-[#FF6B6B]/20 rounded-xl text-[11px] text-[#FF6B6B] flex items-start gap-1.5 animate-pulse">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold">Overload Detected</p>
                  {conflicts.map((c, i) => <p key={i}>{c}</p>)}
                </div>
              </div>
            )}

            {/* Time schedule grids */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM'].map((timeSlot, idx) => {
                // Find task scheduled or fit
                const taskAtSlot = activeTasks[idx % Math.max(1, activeTasks.length)];
                return (
                  <div key={idx} className="p-2.5 bg-gray-50 rounded-xl border border-gray-100 flex flex-col justify-between h-20">
                    <span className="text-[9px] font-bold text-[#6B7280]">{timeSlot}</span>
                    {taskAtSlot ? (
                      <div className="bg-white border border-[#E6EAF2] p-1 rounded-lg">
                        <p className="text-[9px] font-bold text-[#1F2937] truncate">{taskAtSlot.title}</p>
                        <span className="text-[8px] bg-[#4F7CFF]/15 text-[#4F7CFF] font-semibold px-1 rounded block w-max mt-0.5">Focus</span>
                      </div>
                    ) : (
                      <span className="text-[9px] text-[#6B7280] italic">Free slot</span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[9px] text-gray-400 text-center">💡 Automatically synced. Syncs live with your Google Calendar API on demand.</p>
          </div>

          {/* Quick Add Forms & Voice Transcriber (Bento bottom) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Standard manual task form */}
            <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm space-y-3">
              <h3 className="font-bold text-xs text-[#1F2937] flex items-center gap-1">
                <Plus className="h-3.5 w-3.5 text-[#4F7CFF]" />
                Quick Task Add
              </h3>

              <form onSubmit={handleCreateTaskSubmit} className="space-y-2 text-xs">
                <div>
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Task Title (e.g., Biology Essay)"
                    className="w-full px-2.5 py-1.5 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg focus:outline-none focus:border-[#4F7CFF]"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="Brief description..."
                    className="w-full px-2.5 py-1.5 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg focus:outline-none focus:border-[#4F7CFF]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[8px] font-bold text-[#6B7280] uppercase block mb-0.5">Estimated Hours</label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={taskEstHours}
                      onChange={(e) => setTaskEstHours(parseInt(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg focus:outline-none focus:border-[#4F7CFF]"
                    />
                  </div>
                  <div>
                    <label className="text-[8px] font-bold text-[#6B7280] uppercase block mb-0.5">Due Date</label>
                    <input
                      type="date"
                      required
                      value={taskDeadline}
                      onChange={(e) => setTaskDeadline(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg focus:outline-none focus:border-[#4F7CFF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  <div>
                    <label className="text-[8px] font-bold text-[#6B7280] uppercase block mb-0.5">Importance</label>
                    <select 
                      value={taskImportance} 
                      onChange={(e) => setTaskImportance(e.target.value as any)}
                      className="w-full px-1.5 py-1 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg text-[11px]"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[8px] font-bold text-[#6B7280] uppercase block mb-0.5">Energy Req.</label>
                    <select 
                      value={taskEnergy} 
                      onChange={(e) => setTaskEnergy(e.target.value as any)}
                      className="w-full px-1.5 py-1 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg text-[11px]"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[8px] font-bold text-[#6B7280] uppercase block mb-0.5">Category</label>
                    <select 
                      value={taskCategory} 
                      onChange={(e) => setTaskCategory(e.target.value)}
                      className="w-full px-1.5 py-1 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg text-[11px]"
                    >
                      <option value="Academics">Academics</option>
                      <option value="Work">Work</option>
                      <option value="Personal">Personal</option>
                      <option value="Health">Health</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 text-white font-bold rounded-lg transition-all cursor-pointer text-xs"
                >
                  Create Task (+15 XP)
                </button>
              </form>
            </div>

            {/* Voice Assistant Plan Task */}
            <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-bold text-xs text-[#1F2937] flex items-center gap-1">
                  <Bot className="h-4 w-4 text-[#4F7CFF]" />
                  Natural Voice Scheduler
                </h3>
                <p className="text-[11px] text-[#6B7280] mt-0.5 leading-relaxed">
                  Tell Momentum what you need to plan. The AI parses the request, extracts tasks, categorizes complexity, and updates your slots!
                </p>
              </div>

              <form onSubmit={handleVoiceSubmit} className="space-y-2 mt-0.5 text-xs">
                <textarea
                  value={voiceText}
                  onChange={(e) => setVoiceText(e.target.value)}
                  placeholder='Try typing: "Plan my physics essay. It will take around 3 hours and is due by Friday. Make it high priority."'
                  className="w-full h-20 px-2.5 py-1.5 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg focus:outline-none focus:border-[#4F7CFF] resize-none text-xs"
                />

                <button
                  type="submit"
                  disabled={isParsingVoice || !voiceText.trim()}
                  className="w-full py-2 bg-[#4F7CFF]/10 hover:bg-[#4F7CFF] text-[#4F7CFF] hover:text-white border border-[#4F7CFF]/20 font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 text-xs"
                >
                  {isParsingVoice ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      Parsing and Scheduling...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Run Voice Plan (+50 XP)
                    </>
                  )}
                </button>
              </form>
            </div>

          </div>

        </div>

        {/* Right Column: Streaks, Habits, Burnout Index, AI Coach Sidebar (4 spans) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Burnout Risk Index Gauge */}
          <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-[#1F2937]">AI Burnout Risk Index</h3>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                burnoutRisk.risk === 'Low' ? 'bg-[#43C37A]/10 text-[#43C37A]' :
                burnoutRisk.risk === 'Moderate' ? 'bg-[#FFB648]/10 text-[#FFB648]' :
                'bg-[#FF6B6B]/10 text-[#FF6B6B]'
              }`}>
                {burnoutRisk.risk} Risk
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="relative w-16 h-16 shrink-0">
                {/* SVG circular gauge representation */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={
                      burnoutRisk.score < 35 ? 'text-[#43C37A]' :
                      burnoutRisk.score < 65 ? 'text-[#FFB648]' : 'text-[#FF6B6B]'
                    }
                    strokeWidth="3.5"
                    strokeDasharray={`${burnoutRisk.score}, 100`}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-bold text-[#1F2937] font-mono text-xs">
                  {burnoutRisk.score}%
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block">Fatigue Advice</span>
                <p className="text-[11px] text-[#1F2937] font-semibold leading-snug">{burnoutRisk.message}</p>
              </div>
            </div>

            <div className="space-y-1.5 pt-1.5 border-t border-[#E6EAF2]">
              <span className="text-[9px] font-bold text-[#6B7280] uppercase tracking-widest block mb-1">Restorative Suggestions</span>
              {burnoutRisk.suggestions.map((sug, idx) => (
                <div key={idx} className="flex gap-1.5 items-center text-[11px] text-[#1F2937] font-medium bg-[#F7F8FC] p-2 rounded-lg">
                  <Lightbulb className="h-3 w-3 text-[#FFB648] shrink-0" />
                  <span>{sug}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Productivity Trends Recharts */}
          <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-[#1F2937]">Weekly Growth</h3>
              <span className="text-[9px] text-[#4F7CFF] font-bold">100% On-Time</span>
            </div>

            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={productivityHistoryData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ fontSize: 10, borderRadius: 8, border: '1px solid #E6EAF2' }} />
                  <defs>
                    <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F7CFF" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="tasks" stroke="#4F7CFF" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTasks)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Habit Streak tracking */}
          <div className="bg-white border border-[#E6EAF2] p-4.5 rounded-xl shadow-sm space-y-3">
            <h3 className="font-bold text-xs text-[#1F2937] flex items-center justify-between">
              <span>Mindful Habits (+20 XP)</span>
              <span className="text-[11px] text-[#6B7280] font-bold flex items-center gap-0.5">
                <Flame className="h-3.5 w-3.5 text-[#FF6B6B]" />
                Streak: {user.focusStreakDays}d
              </span>
            </h3>

            <div className="space-y-2">
              {habits.map((habit) => {
                const todayStr = new Date().toISOString().split('T')[0];
                const isChecked = habit.lastCompleted === todayStr;

                return (
                  <div key={habit.id} className="flex items-center justify-between p-2.5 bg-[#F7F8FC] rounded-xl">
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-bold text-[#1F2937]">{habit.title}</p>
                      <p className="text-[9px] text-[#6B7280] font-mono">{habit.streak} days streak</p>
                    </div>

                    <button
                      onClick={() => toggleHabitComplete(habit.id)}
                      className={`h-6 px-2.5 rounded-lg text-[9px] font-bold transition-all flex items-center gap-0.5 cursor-pointer ${
                        isChecked 
                          ? 'bg-[#43C37A] text-white' 
                          : 'bg-white text-gray-700 border border-[#E6EAF2] hover:bg-gray-50'
                      }`}
                    >
                      {isChecked ? (
                        <>
                          <Check className="h-2.5 w-2.5" />
                          Done
                        </>
                      ) : (
                        'Complete'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Coach Assistant Window */}
          <AICoach
            currentTasks={tasks}
            messages={chatMessages}
            onSendMessage={handleSendCoachMessage}
            isThinking={isCoachThinking}
          />

        </div>

      </div>
    </div>
  );
}
