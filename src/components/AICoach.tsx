/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, Smile, Bot, User, HelpCircle, CheckCircle } from 'lucide-react';
import { ChatMessage, Task } from '../types';

interface AICoachProps {
  currentTasks: Task[];
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isThinking: boolean;
}

const PRESET_PROMPTS = [
  "I'm overwhelmed.",
  "I have only 2 hours left.",
  "Help me finish.",
  "Create a quick break plan.",
];

export default function AICoach({ currentTasks, messages, onSendMessage, isThinking }: AICoachProps) {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isThinking) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handlePresetClick = (prompt: string) => {
    if (isThinking) return;
    onSendMessage(prompt);
  };

  return (
    <div id="ai-coach-panel" className="bg-white border border-[#E6EAF2] rounded-xl h-[460px] flex flex-col shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-[#4F7CFF]/5 to-[#63D5FF]/5 border-b border-[#E6EAF2] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-[#4F7CFF] flex items-center justify-center text-white shadow-sm">
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>
          <div>
            <h3 id="ai-coach-title" className="font-bold text-gray-900 text-xs">Momentum AI Coach</h3>
            <p className="text-[10px] text-[#6B7280]">"Don't just remind me. Help me finish."</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-[#4F7CFF]/10 text-[#4F7CFF] text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
          <span className="h-1 w-1 bg-[#4F7CFF] rounded-full animate-ping"></span>
          Online Support
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-3">
            <Bot className="h-10 w-10 text-[#4F7CFF]/40 mb-2" />
            <h4 className="font-bold text-gray-800 text-xs">Empathetic Coaching Support</h4>
            <p className="text-[11px] text-[#6B7280] max-w-xs mt-0.5 leading-relaxed">
              I'm here to listen, prioritize, and structure your workload so you can breathe easier. Ask me anything or choose a preset below.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-2 max-w-[85%] ${
                msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div
                className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-[#4F7CFF] text-white'
                    : 'bg-white border border-[#E6EAF2] text-[#4F7CFF]'
                }`}
              >
                {msg.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </div>

              <div
                className={`rounded-xl px-3 py-2 text-xs leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-[#4F7CFF] text-white rounded-tr-none font-medium'
                    : 'bg-white border border-[#E6EAF2] text-[#1F2937] rounded-tl-none'
                }`}
              >
                {msg.text.split('\n').map((line, idx) => (
                  <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
                    {line}
                  </p>
                ))}
                <span
                  className={`block text-[8px] mt-1 text-right ${
                    msg.role === 'user' ? 'text-white/70' : 'text-[#6B7280]'
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isThinking && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-2 mr-auto max-w-[85%]"
          >
            <div className="h-7 w-7 rounded-lg bg-white border border-[#E6EAF2] text-[#4F7CFF] flex items-center justify-center shrink-0">
              <Sparkles className="h-3.5 w-3.5 animate-spin" />
            </div>
            <div className="bg-white border border-[#E6EAF2] rounded-xl rounded-tl-none px-3 py-2 shadow-sm">
              <div className="flex gap-1 items-center justify-center h-3 py-0.5">
                <span className="w-1.5 h-1.5 bg-[#4F7CFF] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-[#4F7CFF] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-[#4F7CFF] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Preset Prompts */}
      <div className="px-4 py-1.5 bg-gray-50/50 border-t border-[#E6EAF2]">
        <div className="flex gap-1 overflow-x-auto py-1 scrollbar-none scroll-smooth">
          {PRESET_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handlePresetClick(prompt)}
              disabled={isThinking}
              className="text-[10px] px-2.5 py-1 whitespace-nowrap bg-white hover:bg-[#4F7CFF]/5 hover:text-[#4F7CFF] border border-[#E6EAF2] hover:border-[#4F7CFF]/30 text-gray-600 rounded-full transition-all duration-200 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="p-2.5 bg-white border-t border-[#E6EAF2] flex gap-1.5">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isThinking ? 'Thinking of supportive advice...' : 'Talk with your productivity companion...'}
          disabled={isThinking}
          className="flex-1 px-3 py-1.5 bg-[#F7F8FC] border border-[#E6EAF2] rounded-lg text-xs text-[#1F2937] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F7CFF]/15 focus:border-[#4F7CFF] transition-all disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isThinking}
          className="h-8 w-8 rounded-lg bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 flex items-center justify-center text-white shadow-sm transition-all disabled:bg-[#E6EAF2] disabled:text-[#6B7280]"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
