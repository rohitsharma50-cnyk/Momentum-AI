/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, TaskStep } from '../types';

/**
 * Fallback prioritizer if Gemini API is offline, rate-limited (429), or key is missing.
 */
export function fallbackPrioritize(
  tasks: Task[],
  stressLevel: number,
  energyLevel: number
) {
  const prioritizedTasks = tasks.map((task, index) => {
    let score = 50;

    // 1. Deadline proximity
    const daysLeft = Math.ceil(
      (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    if (isNaN(daysLeft)) {
      score += 10;
    } else if (daysLeft <= 0) {
      score += 40; // Extremely urgent
    } else if (daysLeft === 1) {
      score += 30; // Tomorrow
    } else if (daysLeft === 2) {
      score += 25;
    } else if (daysLeft <= 5) {
      score += 15;
    } else if (daysLeft <= 10) {
      score += 5;
    }

    // 2. Importance matching
    if (task.importance === 'high') {
      score += 20;
    } else if (task.importance === 'medium') {
      score += 10;
    } else {
      score -= 10;
    }

    // 3. Energy levels matching state
    if (stressLevel >= 7) {
      // High stress: Boost low energy tasks to make starting easier
      if (task.energyRequired === 'low') {
        score += 15;
      } else if (task.energyRequired === 'high') {
        score -= 15;
      }
    } else if (energyLevel >= 7) {
      // High energy: Perfect time to tackle high-energy tasks
      if (task.energyRequired === 'high') {
        score += 15;
      }
    } else if (energyLevel <= 3) {
      // Low energy: Penalize high-energy tasks, boost low-energy ones
      if (task.energyRequired === 'high') {
        score -= 20;
      } else if (task.energyRequired === 'low') {
        score += 20;
      }
    }

    // Cap the score
    const finalScore = Math.max(15, Math.min(98, score));

    // Generate a scheduled start in the next 48 hours
    const startHour = 9 + (index * 2) % 8; // Spread between 9 AM and 5 PM
    const startDay = index >= 4 ? 1 : 0; // Move later tasks to tomorrow
    const date = new Date();
    date.setDate(date.getDate() + startDay);
    date.setHours(startHour, 0, 0, 0);

    // Dynamic supportive reason
    let reason = "Scheduled to protect your peace of mind and build momentum.";
    if (task.importance === 'high' && daysLeft <= 2) {
      reason = "High impact and near deadline. Let's tackle this soon with a quick 20-minute focus burst.";
    } else if (task.energyRequired === 'low' && energyLevel <= 4) {
      reason = "Selected because it matches your current low energy. Easy win to get you started!";
    } else if (task.energyRequired === 'high' && energyLevel >= 7) {
      reason = "Your energy is high! Perfect window to strike down this heavy, demanding item.";
    } else if (stressLevel >= 7 && task.energyRequired === 'low') {
      reason = "Lower friction task designed to alleviate overwhelming work pressure.";
    }

    return {
      id: task.id,
      priorityScore: finalScore,
      scheduledStart: date.toISOString(),
      reason,
    };
  });

  // Sort prioritized outputs
  prioritizedTasks.sort((a, b) => b.priorityScore - a.priorityScore);

  // Supportive empathetic coaching note
  let coachingMessage = "I've carefully sorted your runway today. Let's take a single small step together.";
  if (stressLevel >= 8) {
    coachingMessage = "I see things are feeling heavy right now. Breathe deeply. I have pushed demanding tasks down and prioritized small, low-friction wins. Let's spend just 10 minutes on your first focus item.";
  } else if (energyLevel <= 3) {
    coachingMessage = "Your energy battery is running a bit low, which is completely natural. No need to force giant strides today. Let's complete a single easy win and then give yourself permission to recharge.";
  } else if (energyLevel >= 8 && stressLevel <= 3) {
    coachingMessage = "You are in an exceptional state today! Energy is high, stress is low. This is the perfect zone to conquer your highest priority, high-energy projects early.";
  } else if (tasks.length > 5) {
    coachingMessage = "Your plate is quite full today. To prevent overload, let's pick just the top focus item, close all unrelated tabs, and let me manage the rest of the schedule for you.";
  }

  return {
    prioritizedTasks,
    coachingMessage,
  };
}

/**
 * Fallback rescue plan generator
 */
export function fallbackRescue(task: any) {
  const title = (task.title || '').toLowerCase();
  let microSteps: string[] = [];
  let coachingTip = "Focus is simply dividing big mountains into tiny pebbles. Let's do just the first step together.";
  let distractionsToBlock = ["Social media timelines", "Mobile notifications", "Unused browser tabs"];

  if (title.includes('essay') || title.includes('write') || title.includes('paper') || title.includes('report')) {
    microSteps = [
      "Open your drafting document and close all other tabs (5m)",
      "Write down 3 simple bullet points for your core arguments (15m)",
      "Draft a rough, messy introduction paragraph—no editing allowed (20m)",
      "Write 4 sentences expanding your first body point (20m)",
      "Take a 3-minute physical stretch break (3m)",
      "Polishing check: correct spelling and save draft (10m)"
    ];
    coachingTip = "Don't write and edit at the same time. Write a messy draft first; we'll refine the grammar together later.";
    distractionsToBlock = ["Word count anxiety", "The thesaurus tab", "Background noise"];
  } else if (title.includes('study') || title.includes('exam') || title.includes('test') || title.includes('quiz') || title.includes('read') || title.includes('review')) {
    microSteps = [
      "Gather your study notes and clear everything else off your desk (5m)",
      "Perform active recall testing on 5 main glossary terms or flashcards (20m)",
      "Rest your eyes and drink a glass of water (5m)",
      "Review the absolute hardest concept or formula you missed last time (25m)",
      "Summarize the lesson in a single paragraph in your own words (15m)"
    ];
    coachingTip = "Active recall is 3x more effective than passive re-reading. Test yourself instead of just reading.";
    distractionsToBlock = ["Cell phone vibrations", "Open messaging clients", "Background video streams"];
  } else if (title.includes('code') || title.includes('program') || title.includes('debug') || title.includes('build') || title.includes('dev') || title.includes('app')) {
    microSteps = [
      "Open your code editor and split screen to show your current bug description (5m)",
      "Add print logs or breakpoints directly around the failing function (15m)",
      "Draft a pseudocode outline of how you intend to solve the logic (15m)",
      "Implement the fix and run a single manual compiler test (20m)",
      "Clean up temporary logs and commit the branch safely (10m)"
    ];
    coachingTip = "Isolate the problem first. If the bug is large, write down the step-by-step logic in human words first.";
    distractionsToBlock = ["StackOverflow infinite scroll", "Music with lyrics", "Instant messaging apps"];
  } else if (title.includes('clean') || title.includes('room') || title.includes('chore') || title.includes('organize') || title.includes('pack')) {
    microSteps = [
      "Set a loud, energetic music track and gather trash bins (5m)",
      "Clear off only the single flat surface in front of you (15m)",
      "Sort items into 'Keep', 'Donate', and 'Trash' piles (15m)",
      "Vacuum or sweep the core walking pathway (10m)",
      "Reward yourself with a cool beverage and admire the space (5m)"
    ];
    coachingTip = "You don't need to clean the entire house. Just clear a single 3x3 foot square first.";
    distractionsToBlock = ["Looking at childhood photos", "Rearranging entire bookshelves", "Unnecessary folding"];
  } else {
    microSteps = [
      "Minimize background windows and place your phone in another room (5m)",
      "Write down a single concrete definition of what 'done' looks like for this (10m)",
      "Focus exclusively on drafting the easiest 20% of this task (20m)",
      "Stand up and do 3 deep diaphragmatic breaths (3m)",
      "Spend 15 minutes adding details to complete the core outline (15m)"
    ];
  }

  return {
    microSteps,
    coachingTip,
    distractionsToBlock,
  };
}

/**
 * Fallback conversational Coach response
 */
export function fallbackCoach(messages: any[], currentTasks: any[]) {
  const lastMsg = (messages[messages.length - 1]?.text || '').toLowerCase();
  
  // Clean, warm response strings
  let text = "I hear you, and I am right here with you. Let's slow things down and focus on a single manageable win. What's one tiny thing we can clear off your plate in the next 15 minutes?";

  if (lastMsg.includes('hello') || lastMsg.includes('hi ') || lastMsg.includes('hey') || lastMsg.includes('greet')) {
    text = "Hey there! It's so nice to sync up with you. I'm here as your supportive productivity partner. How is your energy holding up right now? Let's check in or organize your schedule.";
  } else if (lastMsg.includes('overwhelmed') || lastMsg.includes('stress') || lastMsg.includes('anxious') || lastMsg.includes('anxiety') || lastMsg.includes('panic') || lastMsg.includes('scared')) {
    text = "Please take a deep breath with me. In for 4 seconds, hold for 4, out for 4. Stress is just our body trying to protect us, but we don't have to carry it all. Let's ignore the master to-do list. Let's pick just ONE single, simple task and hide the rest. How does that sound?";
  } else if (lastMsg.includes('procrastinate') || lastMsg.includes('start') || lastMsg.includes('lazy') || lastMsg.includes('stuck') || lastMsg.includes('focus')) {
    text = "Starting is the absolute hardest part of any journey! Our brains experience friction like a cold engine. Let's try the '2-Minute Rule': just open the document or task, read one sentence, and if you want to stop, you can. Usually, once the wheels turn, momentum takes care of the rest. Want to try it?";
  } else if (lastMsg.includes('burnout') || lastMsg.includes('exhausted') || lastMsg.includes('tired') || lastMsg.includes('sleep') || lastMsg.includes('energy')) {
    text = "That level of exhaustion is a direct signal from your nervous system. I highly advise pausing. Remember, rest is not a reward for work—it is the fuel that makes work possible. Give yourself permission to do a 5-minute offline stretch, or wrap up for today. Your wellness is always priority #1.";
  } else if (lastMsg.includes('congrat') || lastMsg.includes('finished') || lastMsg.includes('done') || lastMsg.includes('completed') || lastMsg.includes('success')) {
    text = "Look at you go! Huge congratulations on crossing that off! Let's take a brief moment to celebrate this success—even small victories release dopamine and build a positive loop. Would you like to check our next high-priority target, or take a well-deserved breathing break first?";
  } else if (lastMsg.includes('task') || lastMsg.includes('add') || lastMsg.includes('calendar') || lastMsg.includes('schedule')) {
    const taskCount = currentTasks?.length || 0;
    text = `You currently have ${taskCount} active tasks scheduled on your runway. I've mapped them out sequentially to avoid conflicts. If you'd like to shift things around, just say the word or run the AI Re-Prioritizer!`;
  } else if (lastMsg.includes('help') || lastMsg.includes('what can you do') || lastMsg.includes('features')) {
    text = "As your productivity companion, I can: \n1. **Empathetically Prioritize** your tasks based on stress and energy.\n2. Create **Deadline Rescue Plans** with bite-sized micro-steps.\n3. Keep you grounded with an **Interactive Soundscape**.\n4. Monitor your **Burnout Index** and share restorative advice.\n\nWhat would you like support with right now?";
  }

  return { text };
}

/**
 * Fallback Burnout Risk Gauge
 */
export function fallbackBurnout(
  tasks: any[],
  stressLevel: number,
  energyLevel: number,
  hoursWorkedToday: number = 4.5
) {
  // Stress scales directly, energy scales inversely
  const stressWeight = stressLevel * 5.5; // up to 55
  const energyWeight = (10 - energyLevel) * 3.5; // up to 35
  const hoursWeight = Math.min(10, hoursWorkedToday) * 1.5; // up to 15

  const rawScore = Math.round(stressWeight + energyWeight + hoursWeight);
  const score = Math.max(8, Math.min(96, rawScore));

  let riskLevel = "Low";
  let warningMessage = "Pacing yourself perfectly. Your cognitive load is highly balanced.";
  let suggestions = [
    "Hydration: Drink a glass of water and rest your eyes from blue light.",
    "Physical: Stand up and do a quick 2-minute shoulder stretch.",
    "Environmental: Step away from your computer and look out a window."
  ];

  if (score >= 80) {
    riskLevel = "Critical";
    warningMessage = "Severe exhaustion alert. Please stop working, dim your screen, and close your eyes. Your health is more important than any assignment.";
    suggestions = [
      "Absolute Shutdown: Turn off all screens for at least 30 minutes.",
      "Vagus Nerve: Splashing cold water on your face to slow heart rate.",
      "Restorative Sleep: Call it a day and get premium sleep tonight."
    ];
  } else if (score >= 60) {
    riskLevel = "High";
    warningMessage = "Significant overload detected. We suggest pausing your active Pomodoro timer and doing a brief mindfulness exercise.";
    suggestions = [
      "4-7-8 Breathing: Breathe in for 4s, hold for 7s, exhale for 8s.",
      "Gentle Walk: Walk around your room or outside for 5 minutes.",
      "Task Pruning: Shift 1 non-urgent task to tomorrow's runway."
    ];
  } else if (score >= 35) {
    riskLevel = "Moderate";
    warningMessage = "Mild stress detected. Take structured micro-breaks every 25 minutes to protect your energy levels.";
    suggestions = [
      "The 20-20-20 Rule: Every 20 mins, look at something 20 feet away for 20 seconds.",
      "Greenery: Grab a quick tea/coffee and sit near natural light.",
      "Mindful Checklist: Mark off completed micro-steps to release dopamine."
    ];
  }

  return {
    burnoutScore: score,
    riskLevel,
    suggestions,
    warningMessage,
  };
}

/**
 * Fallback Natural Language scheduling parser
 */
export function fallbackVoice(utterance: string) {
  const normalized = utterance.toLowerCase();
  const parsedTasks: any[] = [];

  // Look for keywords
  if (normalized.includes('essay') || normalized.includes('write') || normalized.includes('paper') || normalized.includes('report')) {
    parsedTasks.push({
      title: "Write Draft Section",
      description: `Drafting assignment based on voice note: "${utterance}"`,
      estimatedHours: 2,
      deadlineDaysFromNow: 2,
      importance: "high",
      energyRequired: "high",
      category: "Academics"
    });
  }
  
  if (normalized.includes('exam') || normalized.includes('study') || normalized.includes('test') || normalized.includes('biology') || normalized.includes('chemistry') || normalized.includes('history')) {
    parsedTasks.push({
      title: "Focused Study Block",
      description: `Active recall study prep for upcoming exam/test mentioned in voice note.`,
      estimatedHours: 1.5,
      deadlineDaysFromNow: 3,
      importance: "high",
      energyRequired: "high",
      category: "Academics"
    });
  }

  if (normalized.includes('gym') || normalized.includes('workout') || normalized.includes('exercise') || normalized.includes('run')) {
    parsedTasks.push({
      title: "Cardio & Strength Reset",
      description: "Active physical reset to clear mind and reduce stress hormones.",
      estimatedHours: 1,
      deadlineDaysFromNow: 1,
      importance: "medium",
      energyRequired: "high",
      category: "Health"
    });
  }

  if (normalized.includes('call') || normalized.includes('meet') || normalized.includes('sync') || normalized.includes('email')) {
    parsedTasks.push({
      title: "Comms and Synchronization",
      description: "Send status updates and align on pending deliverables.",
      estimatedHours: 1,
      deadlineDaysFromNow: 1,
      importance: "medium",
      energyRequired: "medium",
      category: "Work"
    });
  }

  // If no tasks matched, make a default parsed task from the utterance
  if (parsedTasks.length === 0) {
    const cleanTitle = utterance.length > 35 ? utterance.slice(0, 32) + '...' : utterance;
    parsedTasks.push({
      title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
      description: `Created via voice input: "${utterance}"`,
      estimatedHours: 1.5,
      deadlineDaysFromNow: 2,
      importance: "medium",
      energyRequired: "medium",
      category: "Personal"
    });
  }

  const coachingGreeting = `I have successfully analyzed your voice command! I drafted ${parsedTasks.length} task(s) and placed them on your runway. I'll make sure they are scheduled to avoid calendar conflicts!`;

  return {
    parsedTasks,
    coachingGreeting,
  };
}
