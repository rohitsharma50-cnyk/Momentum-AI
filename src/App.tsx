/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import FocusWorkspace from './components/FocusWorkspace';
import { Task, Habit, UserProfile, TaskStep } from './types';
import confetti from 'canvas-confetti';
import { Sparkles, X } from 'lucide-react';

export default function App() {
  // Navigation states: 'landing' | 'auth' | 'dashboard' | 'focus'
  const [currentScreen, setCurrentScreen] = useState<'landing' | 'auth' | 'dashboard' | 'focus'>('landing');
  
  // User Profile
  const [user, setUser] = useState<UserProfile>({
    name: 'Rohit Sharma',
    email: 'rohitsharma950675@gmail.com',
    xp: 280,
    level: 3,
    stressLevel: 6,
    energyLevel: 7,
    focusStreakDays: 5
  });

  // Prepopulated Tasks for instant high-fidelity demonstration
  const [tasks, setTasks] = useState<Task[]>([]);

  // Prepopulated mindful habits
  const [habits, setHabits] = useState<Habit[]>([]);

  // Show Level Up banner
  const [showLevelUpAlert, setShowLevelUpAlert] = useState(false);

  useEffect(() => {
    // Generate dates relative to current local time (2026-06-29)
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const inFourDays = new Date();
    inFourDays.setDate(today.getDate() + 4);

    const initTasks: Task[] = [
      {
        id: 'task-1',
        title: 'CS Final Project Submission',
        description: 'Deploy full-stack React app on cloud container. Make sure express routes proxy the Gemini API and secure rules are hardened.',
        status: 'pending',
        deadline: tomorrow.toISOString().split('T')[0], // tomorrow!
        estimatedHours: 4,
        priorityScore: 92,
        category: 'Academics',
        energyRequired: 'high',
        importance: 'high',
        tags: ['Computer Science', 'React'],
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-2',
        title: 'Review Resume & Portfolio Draft',
        description: 'Update experience bullets, clean up about section, and deploy on custom subdomain.',
        status: 'pending',
        deadline: inFourDays.toISOString().split('T')[0],
        estimatedHours: 2,
        priorityScore: 54,
        category: 'Work',
        energyRequired: 'medium',
        importance: 'medium',
        tags: ['Career'],
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-3',
        title: '45-min Deep Stretch & Cardio',
        description: 'Incorporate 15 minutes of light jogging and full-body stretches to reduce screen sitting fatigue.',
        status: 'pending',
        deadline: today.toISOString().split('T')[0], // today
        estimatedHours: 1,
        priorityScore: 70,
        category: 'Health',
        energyRequired: 'medium',
        importance: 'low',
        tags: ['Wellbeing'],
        createdAt: new Date().toISOString()
      }
    ];

    const initHabits: Habit[] = [
      {
        id: 'habit-1',
        title: 'Review schedule & prioritize',
        frequency: 'daily',
        streak: 5,
        history: [
          { date: today.toISOString().split('T')[0], completed: false }
        ]
      },
      {
        id: 'habit-2',
        title: '15-min device-free walk',
        frequency: 'daily',
        streak: 3,
        history: []
      },
      {
        id: 'habit-3',
        title: '60 ounces of water intake',
        frequency: 'daily',
        streak: 12,
        history: []
      }
    ];

    setTasks(initTasks);
    setHabits(initHabits);
  }, []);

  // Focused task selection
  const [focusedTask, setFocusedTask] = useState<Task | null>(null);

  // Auth logins callback
  const handleLoginSuccess = (name: string, email: string) => {
    setUser((prev) => ({
      ...prev,
      name,
      email
    }));
    setCurrentScreen('dashboard');
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleLogout = () => {
    setCurrentScreen('landing');
  };

  // Task modifiers
  const handleAddTask = (newTask: Omit<Task, 'id' | 'createdAt' | 'priorityScore'> & { id?: string }) => {
    const taskToAdd: Task = {
      ...newTask,
      id: newTask.id || `task-${Date.now()}`,
      priorityScore: 50, // default, recalculated by AI
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [taskToAdd, ...prev]);
  };

  const handleUpdateTasks = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
  };

  const handleUpdateHabits = (updatedHabits: Habit[]) => {
    setHabits(updatedHabits);
  };

  // Gamification & XP Award engine
  const handleAwardXP = (xpPoints: number) => {
    setUser((prev) => {
      const nextXP = prev.xp + xpPoints;
      const currentLevel = prev.level;
      const nextLevel = Math.floor(nextXP / 500) + 1;

      if (nextLevel > currentLevel) {
        // LEVEL UP! Trigger amazing confetti and alert banner
        setTimeout(() => {
          setShowLevelUpAlert(true);
          // Triple wave of confetti
          confetti({ particleCount: 100, spread: 60, origin: { y: 0.5 } });
          setTimeout(() => confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } }), 300);
          setTimeout(() => confetti({ particleCount: 100, spread: 100, origin: { y: 0.5 } }), 600);
        }, 300);

        return {
          ...prev,
          xp: nextXP,
          level: nextLevel,
          focusStreakDays: prev.focusStreakDays + 1
        };
      }

      return {
        ...prev,
        xp: nextXP
      };
    });
  };

  const handleUpdateUserProfile = (updatedFields: Partial<UserProfile>) => {
    setUser((prev) => ({
      ...prev,
      ...updatedFields
    }));
  };

  const handleTriggerFocusRoom = (task: Task) => {
    setFocusedTask(task);
    setCurrentScreen('focus');
  };

  const handleUpdateTaskSteps = (taskId: string, steps: TaskStep[]) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, steps };
        }
        return t;
      })
    );
  };

  const handleTaskCompletedInFocus = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, status: 'completed' as const };
        }
        return t;
      })
    );
  };

  return (
    <div id="app-viewport" className="min-h-screen bg-[#F7F8FC] font-sans antialiased">
      {/* Level Up Banner Alert */}
      {showLevelUpAlert && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full px-4">
          <div className="bg-[#43C37A] text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-bounce">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-white animate-spin" />
              </div>
              <div>
                <p className="font-bold text-sm">Level Up Achieved!</p>
                <p className="text-xs text-white/90">You have advanced to Level {user.level}! Your momentum is unstoppable.</p>
              </div>
            </div>
            <button
              onClick={() => setShowLevelUpAlert(false)}
              className="h-8 w-8 hover:bg-white/20 rounded-full flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Screen Router */}
      {currentScreen === 'landing' && (
        <LandingPage onGetStarted={() => setCurrentScreen('auth')} />
      )}

      {currentScreen === 'auth' && (
        <AuthPage onLogin={handleLoginSuccess} />
      )}

      {currentScreen === 'dashboard' && (
        <Dashboard
          user={user}
          tasks={tasks}
          habits={habits}
          onAddTask={handleAddTask}
          onUpdateTasks={handleUpdateTasks}
          onUpdateHabits={handleUpdateHabits}
          onTriggerFocusMode={handleTriggerFocusRoom}
          onLogout={handleLogout}
          onAwardXP={handleAwardXP}
          onUpdateUserProfile={handleUpdateUserProfile}
        />
      )}

      {currentScreen === 'focus' && focusedTask && (
        <FocusWorkspace
          task={focusedTask}
          onExit={() => {
            setFocusedTask(null);
            setCurrentScreen('dashboard');
          }}
          onTaskCompleted={handleTaskCompletedInFocus}
          onUpdateTaskSteps={handleUpdateTaskSteps}
          onAwardXP={handleAwardXP}
        />
      )}
    </div>
  );
}
