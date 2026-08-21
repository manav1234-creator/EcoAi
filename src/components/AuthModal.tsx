import React, { useState } from 'react';
import { X, Sparkles, User, Mail, MapPin, ArrowRight } from 'lucide-react';
import { api } from '../services/api.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (userData: any) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [goalPreference, setGoalPreference] = useState('Reduce carbon footprint by 20%');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        if (!name || !email) {
          setError('Please provide your name and email.');
          setLoading(false);
          return;
        }
        const data = await api.register({ name, email, location, goalPreference });
        onSuccess(data.user);
        onClose();
      } else {
        if (!email) {
          setError('Please enter your email.');
          setLoading(false);
          return;
        }
        const data = await api.login(email);
        onSuccess(data.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (persona: 'student' | 'suburban') => {
    setLoading(true);
    try {
      const data = await api.switchDemoPersona(persona);
      onSuccess(data.user);
      onClose();
    } catch {
      setError('Could not switch demo persona.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 relative">
        <button
          id="close-auth-modal"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {isRegister ? 'Create your EcoAI Account' : 'Welcome to EcoAI'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isRegister
              ? 'Start measuring, predicting, and reducing your carbon footprint.'
              : 'Sign in to access your sustainability intelligence dashboard.'}
          </p>
        </div>

        {/* Quick Demo Personas */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Instant Demo Profiles (1-Click)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="demo-persona-maya"
              type="button"
              onClick={() => handleQuickDemo('student')}
              className="p-3 rounded-xl bg-white border border-slate-200 text-left hover:border-indigo-500 hover:shadow-sm transition cursor-pointer"
            >
              <p className="text-xs font-bold text-slate-900">Maya Lin</p>
              <p className="text-[11px] text-emerald-600 font-bold">Eco Pioneer (182 kg)</p>
            </button>
            <button
              id="demo-persona-david"
              type="button"
              onClick={() => handleQuickDemo('suburban')}
              className="p-3 rounded-xl bg-white border border-slate-200 text-left hover:border-indigo-500 hover:shadow-sm transition cursor-pointer"
            >
              <p className="text-xs font-bold text-slate-900">David Brooks</p>
              <p className="text-[11px] text-amber-600 font-bold">Suburban (590 kg)</p>
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center mb-6">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-3 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
            Or continue with email
          </span>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="auth-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-indigo-500 outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="auth-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location / Country</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="auth-location-input"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. New York, USA"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Sustainability Goal</label>
                <select
                  id="auth-goal-select"
                  value={goalPreference}
                  onChange={(e) => setGoalPreference(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:border-indigo-500 outline-none bg-white"
                >
                  <option value="Reduce carbon footprint by 20%">Reduce carbon footprint by 20%</option>
                  <option value="Save household energy & bills">Save household energy & bills</option>
                  <option value="Transition to sustainable transportation">Transition to sustainable transportation</option>
                  <option value="Achieve zero food waste">Achieve zero food waste</option>
                  <option value="Reach top 10% Eco Score">Reach top 10% Eco Score</option>
                </select>
              </div>
            </>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Processing...' : isRegister ? 'Create Account & Continue' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center mt-4">
          <button
            id="toggle-auth-mode"
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-slate-500 hover:text-indigo-600 font-bold transition cursor-pointer"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register free"}
          </button>
        </div>
      </div>
    </div>
  );
};

