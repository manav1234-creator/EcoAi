import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Calendar,
  Zap,
  Car,
  Utensils,
  Trash2,
  Plane,
  RefreshCw,
  TrendingDown,
  Loader2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DashboardData, Recommendation, ActionPlan } from '../types.js';
import { api } from '../services/api.js';

interface RecommendationsPageProps {
  dashboardData: DashboardData;
  onRefreshData: () => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  dashboardData,
  onRefreshData,
}) => {
  const { user, latestAssessment, recommendations: initialRecs, actionPlan } = dashboardData;
  const [activeTab, setActiveTab] = useState<'recommendations' | 'plan'>('recommendations');
  const [recs, setRecs] = useState<Recommendation[]>(initialRecs);
  const [currentPlan, setCurrentPlan] = useState<ActionPlan | null>(actionPlan);
  const [loadingAI, setLoadingAI] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const handleToggleRec = async (id: string) => {
    try {
      const res = await api.toggleRecommendation(id);
      setRecs((prev) =>
        prev.map((r) => (r.id === id ? res.recommendation : r))
      );
      if (res.recommendation.completed) {
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 },
          });
        } catch (e) {}
      }
    } catch (err) {
      console.error('Failed to toggle recommendation:', err);
    }
  };

  const handleRegenerateRecs = async () => {
    setLoadingAI(true);
    try {
      const res = await api.refreshRecommendations();
      setRecs(res.recommendations);
    } catch (err) {
      console.error('Failed to refresh recommendations:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleRegeneratePlan = async () => {
    setLoadingAI(true);
    try {
      const res = await api.generateActionPlan();
      setCurrentPlan(res.plan);
    } catch (err) {
      console.error('Failed to generate action plan:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const filteredRecs = recs.filter((r) => {
    if (filterCategory === 'all') return true;
    return r.category === filterCategory;
  });

  const completedCount = recs.filter((r) => r.completed).length;
  const totalSavingsPotential = recs.reduce((acc, r) => acc + r.estimatedMonthlySavingKg, 0);
  const activeSavingsAchieved = recs
    .filter((r) => r.completed)
    .reduce((acc, r) => acc + r.estimatedMonthlySavingKg, 0);

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'transport':
        return <Car className="w-4 h-4 text-indigo-600" />;
      case 'electricity':
        return <Zap className="w-4 h-4 text-emerald-600" />;
      case 'food':
        return <Utensils className="w-4 h-4 text-amber-600" />;
      case 'waste':
        return <Trash2 className="w-4 h-4 text-slate-600" />;
      case 'flights':
        return <Plane className="w-4 h-4 text-sky-600" />;
      default:
        return <Sparkles className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Carbon Reduction Roadmap
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Personalized Sustainability Actions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Calibrated specifically for {user.name}'s biggest emission sources.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-semibold">
          <button
            id="tab-recs"
            onClick={() => setActiveTab('recommendations')}
            className={`px-4 py-2 rounded-xl transition cursor-pointer ${
              activeTab === 'recommendations'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Action Cards ({recs.length})
          </button>
          <button
            id="tab-plan"
            onClick={() => setActiveTab('plan')}
            className={`px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'plan'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            7-Day Action Plan
          </button>
        </div>
      </div>

      {/* Progress & Impact Overview Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 rounded-3xl bg-slate-900 text-white shadow-xl">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Active Habits Completed
          </span>
          <p className="text-3xl font-black text-indigo-400">
            {completedCount} <span className="text-xs text-slate-400 font-normal">of {recs.length} actions</span>
          </p>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${recs.length > 0 ? (completedCount / recs.length) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Verified Monthly Savings
          </span>
          <p className="text-3xl font-black text-emerald-400">
            {activeSavingsAchieved} <span className="text-xs text-slate-400 font-normal">kg CO2e / mo saved</span>
          </p>
          <p className="text-[11px] text-slate-400">From checked completed habits</p>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Total Potential Impact
          </span>
          <p className="text-3xl font-black text-white">
            -{totalSavingsPotential} <span className="text-xs text-slate-400 font-normal">kg CO2e / mo</span>
          </p>
          <p className="text-[11px] text-indigo-300">Achieves ~{Math.round((totalSavingsPotential / (latestAssessment?.totalKgCO2e || 200)) * 100)}% total footprint drop</p>
        </div>
      </div>

      {/* Recommendations View */}
      {activeTab === 'recommendations' && (
        <div className="space-y-6">
          {/* Filter Bar & AI Refresh */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { id: 'all', label: 'All Categories' },
                { id: 'transport', label: 'Transportation' },
                { id: 'electricity', label: 'Electricity' },
                { id: 'food', label: 'Food & Diet' },
                { id: 'waste', label: 'Waste' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilterCategory(f.id)}
                  className={`px-3.5 py-1.5 rounded-xl border text-xs transition cursor-pointer ${
                    filterCategory === f.id
                      ? 'bg-slate-900 border-slate-900 text-white font-bold shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              onClick={handleRegenerateRecs}
              disabled={loadingAI}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50 shadow-sm"
            >
              {loadingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Regenerate with Gemini
            </button>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRecs.map((rec) => {
              const isDone = rec.completed;
              return (
                <div
                  key={rec.id}
                  className={`p-6 sm:p-8 rounded-3xl border transition-all duration-200 flex flex-col justify-between ${
                    isDone
                      ? 'bg-slate-50 border-slate-200 opacity-80'
                      : 'bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                          {getCategoryIcon(rec.category)}
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {rec.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            rec.priority === 'HIGH'
                              ? 'bg-rose-50 text-rose-700'
                              : rec.priority === 'MEDIUM'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {rec.priority} PRIORITY
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                          {rec.difficulty}
                        </span>
                      </div>
                    </div>

                    <h3 className={`text-base font-bold text-slate-900 mb-1.5 ${isDone ? 'line-through text-slate-400' : ''}`}>
                      {rec.title}
                    </h3>

                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                      {rec.description}
                    </p>

                    <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100/80 text-xs text-slate-900 mb-4">
                      <strong className="block text-[10px] uppercase tracking-wider text-indigo-700 mb-0.5 font-bold">
                        Practical Next Step:
                      </strong>
                      {rec.actionableStep}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <TrendingDown className="w-4 h-4" />
                      Save ~{rec.estimatedMonthlySavingKg} kg CO2e/mo
                    </span>

                    <button
                      id={`toggle-rec-${rec.id}`}
                      onClick={() => handleToggleRec(rec.id)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Done
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" /> Mark Completed
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7-Day Plan View */}
      {activeTab === 'plan' && currentPlan && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-indigo-50/70 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wider mb-1">
                <Calendar className="w-4 h-4" />
                7-Day Adaptive Sustainability Sprint
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Weekly Routine Tailored to Your Carbon Drivers
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                {currentPlan.focusSummary}
              </p>
            </div>

            <button
              onClick={handleRegeneratePlan}
              disabled={loadingAI}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm shadow-indigo-600/25 transition cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              {loadingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Re-calculate Plan
            </button>
          </div>

          <div className="space-y-3">
            {currentPlan.days.map((day) => (
              <div
                key={day.dayNumber}
                className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white font-black flex items-center justify-center shrink-0 text-sm">
                    D{day.dayNumber}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {day.focusCategory}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{day.title}</h3>
                    </div>
                    <p className="text-xs text-slate-600 mb-1">{day.task}</p>
                    <p className="text-[11px] text-slate-400 italic">Tip: {day.tip}</p>
                  </div>
                </div>

                <div className="shrink-0 text-right md:border-l md:border-slate-100 md:pl-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    {day.impactPotential}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

