/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Mail, Lock, ArrowRight, Github } from 'lucide-react';

interface AuthPageProps {
  onLogin: (name: string, email: string) => void;
}

export default function AuthPage({ onLogin }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API authorization delay
    setTimeout(() => {
      setIsLoading(false);
      onLogin(name || 'Rohit Sharma', email || 'rohitsharma950675@gmail.com');
    }, 1200);
  };

  const handleQuickDemo = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin('Rohit Sharma', 'rohitsharma950675@gmail.com');
    }, 800);
  };

  return (
    <div id="auth-page-container" className="min-h-screen bg-[#F7F8FC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto flex items-center justify-center h-12 w-12 rounded-2xl bg-[#4F7CFF] text-white shadow-lg shadow-[#4F7CFF]/20"
        >
          <Sparkles className="h-6 w-6" />
        </motion.div>
        
        <h2 id="auth-main-title" className="mt-6 text-3xl font-bold tracking-tight text-[#1F2937]">
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </h2>
        <p className="mt-2 text-sm text-[#6B7280]">
          Or{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="font-medium text-[#4F7CFF] hover:text-[#4F7CFF]/80 transition-colors"
          >
            {isSignUp ? 'sign in to your existing account' : 'start free for 14 days'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white py-8 px-4 shadow-sm border border-[#E6EAF2] rounded-xl sm:px-10"
        >
          <form className="space-y-5" onSubmit={handleSubmit}>
            {isSignUp && (
              <div>
                <label className="block text-sm font-medium text-[#1F2937]">Full Name</label>
                <div className="mt-1 relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    className="block w-full px-4 py-3 bg-[#F7F8FC] border border-[#E6EAF2] rounded-xl text-[#1F2937] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F7CFF]/20 focus:border-[#4F7CFF] text-sm transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#1F2937]">Email address</label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="block w-full pl-10 pr-4 py-3 bg-[#F7F8FC] border border-[#E6EAF2] rounded-xl text-[#1F2937] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F7CFF]/20 focus:border-[#4F7CFF] text-sm transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2937]">Password</label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-4 py-3 bg-[#F7F8FC] border border-[#E6EAF2] rounded-xl text-[#1F2937] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4F7CFF]/20 focus:border-[#4F7CFF] text-sm transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 text-[#4F7CFF] focus:ring-[#4F7CFF] border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs text-[#6B7280]">
                  Remember me
                </label>
              </div>

              <div className="text-xs">
                <a href="#" className="font-medium text-[#4F7CFF] hover:text-[#4F7CFF]/80">
                  Forgot password?
                </a>
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-[#4F7CFF] hover:bg-[#4F7CFF]/95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4F7CFF] transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isSignUp ? 'Create free account' : 'Sign in'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-y-0 flex items-center w-full">
                <div className="w-full border-t border-[#E6EAF2]"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                id="auth-google-btn"
                type="button"
                onClick={handleQuickDemo}
                className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-[#E6EAF2] rounded-xl bg-white text-sm font-medium text-[#1F2937] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
                Google
              </button>

              <button
                id="auth-github-btn"
                type="button"
                onClick={handleQuickDemo}
                className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-[#E6EAF2] rounded-xl bg-white text-sm font-medium text-[#1F2937] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <Github className="h-5 w-5 mr-2 text-gray-800" />
                GitHub
              </button>
            </div>
          </div>

          <div className="mt-6 bg-[#4F7CFF]/5 border border-[#4F7CFF]/10 rounded-xl p-4 text-center">
            <p className="text-xs text-[#6B7280] leading-relaxed">
              💡 <span className="font-semibold text-[#4F7CFF]">Hackathon Reviewer Mode:</span> Click Google, GitHub, or the submit button to instantly log in with pre-configured dashboard tasks, calendar events, habits, and streak metrics!
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
