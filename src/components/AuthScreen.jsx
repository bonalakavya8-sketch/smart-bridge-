import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, UserPlus, LogIn, PiggyBank, Sparkles, CircleAlert } from 'lucide-react';
import { motion } from 'motion/react';

export default function AuthScreen({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [necessaryExpenses, setNecessaryExpenses] = useState('');
  const [otherObligations, setOtherObligations] = useState('');
  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleQuickLogin = async (demoEmail) => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: 'password123' }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const url = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin 
      ? { email, password }
      : { 
          name, 
          email, 
          password, 
          monthlyIncome: Number(monthlyIncome) || 0,
          necessaryExpenses: Number(necessaryExpenses) || 0,
          otherObligations: Number(otherObligations) || 0
        };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center space-x-2 text-indigo-600">
          <ShieldCheck className="h-10 w-10 text-emerald-500" />
          <span className="font-sans text-2xl font-bold tracking-tight text-slate-900">
            Resilient<span className="text-emerald-600 font-semibold">Debt</span>
          </span>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
          {isLogin ? 'Sign in to financial recovery' : 'Create your secure account'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="font-medium text-emerald-600 hover:text-emerald-500 focus:outline-none focus:underline transition-colors animate-fade-in"
          >
            {isLogin ? 'start your financial recovery registration' : 'sign in to your existing account'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start space-x-2"
            >
              <CircleAlert className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="mt-1 block w-full px-4 py-2.5 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 block w-full px-4 py-2.5 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 block w-full px-4 py-2.5 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors text-sm"
              />
            </div>

            {!isLogin && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4 pt-4 border-t border-slate-100"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
                  <PiggyBank className="h-4 w-4 text-emerald-500" />
                  <span>Financial Stress Grounding (Monthly Parameters)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Monthly Take-Home Income
                    </label>
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">$</span>
                      <input
                        type="number"
                        required
                        value={monthlyIncome}
                        onChange={(e) => setMonthlyIncome(e.target.value)}
                        placeholder="5000"
                        className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Rent, Groceries, Utilities
                    </label>
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">$</span>
                      <input
                        type="number"
                        required
                        value={necessaryExpenses}
                        onChange={(e) => setNecessaryExpenses(e.target.value)}
                        placeholder="2200"
                        className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600">
                    Other Commitments (Excluding Current Loans)
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">$</span>
                    <input
                      type="number"
                      required
                      value={otherObligations}
                      onChange={(e) => setOtherObligations(e.target.value)}
                      placeholder="300"
                      className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-400 flex items-center space-x-1">
                    <Sparkles className="h-3 w-3 text-emerald-400" />
                    <span>These figures enable precise debt stress indices.</span>
                  </p>
                </div>
              </motion.div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center space-x-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
              >
                {loading ? (
                  <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In' : 'Register & Setup Recovery'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {isLogin && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-100 flex flex-col space-y-3">
                <div className="flex items-center space-x-2 text-xs font-semibold text-amber-800">
                  <Sparkles className="h-4 w-4 text-amber-500 animate-pulse shrink-0" />
                  <span>Quick Demo Access (No registration required)</span>
                </div>
                <div className="text-xs text-amber-700 space-y-2">
                  <p>Select a pre-seeded account to log in instantly with default data:</p>
                  <div className="grid grid-cols-1 gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('bonalakavya8@gmail.com')}
                      disabled={loading}
                      className="flex justify-between items-center px-3 py-2 bg-white hover:bg-amber-50 border border-amber-200 rounded-lg text-left text-xs font-medium text-slate-700 shadow-sm transition-all hover:scale-[1.01] cursor-pointer"
                    >
                      <div>
                        <span className="block font-semibold text-indigo-950">bonalakavya8@gmail.com</span>
                        <span className="text-[10px] text-slate-400">Password: <span className="font-mono bg-slate-100 px-1 rounded">password123</span></span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-amber-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('demo@example.com')}
                      disabled={loading}
                      className="flex justify-between items-center px-3 py-2 bg-white hover:bg-amber-50 border border-amber-200 rounded-lg text-left text-xs font-medium text-slate-700 shadow-sm transition-all hover:scale-[1.01] cursor-pointer"
                    >
                      <div>
                        <span className="block font-semibold text-indigo-950">demo@example.com</span>
                        <span className="text-[10px] text-slate-400">Password: <span className="font-mono bg-slate-100 px-1 rounded">password123</span></span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-amber-500" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-6">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start space-x-3 text-xs text-slate-500">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-700 block">Military-Grade Security & Encryption</span>
                All entered debt details, financial conditions, and generated communications are secured using state-level HMAC-SHA256 tokens and client isolation to comply strictly with consumer finance acts.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
