import React, { useState } from 'react';
import {
  Calendar,
  Target,
  Award,
  Download,
  Plus,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DashboardData } from '../types.js';
import { api } from '../services/api.js';

interface HistoryPageProps {
  dashboardData: DashboardData;
  onRefreshData: () => void;
  onNavigateToAssessment: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  dashboardData,
  onRefreshData,
  onNavigateToAssessment,
}) => {
  const { history, activeGoal, latestAssessment, metrics } = dashboardData;
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('Cut total monthly emissions to 150 kg');
  const [targetKg, setTargetKg] = useState<number>(150);
  const [targetDate, setTargetDate] = useState('2026-11-30');
  const [submittingGoal, setSubmittingGoal] = useState(false);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingGoal(true);
    try {
      await api.createGoal({
        title: goalTitle,
        targetKgCO2e: Number(targetKg),
        targetDate,
        baselineKgCO2e: latestAssessment?.totalKgCO2e || 240,
      });
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (e) {}
      setShowGoalModal(false);
      onRefreshData();
    } catch (err) {
      console.error('Failed to create goal:', err);
    } finally {
      setSubmittingGoal(false);
    }
  };

  const exportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ecoai-carbon-history-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Clock className="w-3.5 h-3.5" />
            Audit History & Target Tracking
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Historical Trajectory & Goals
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track your month-over-month verified progress toward Paris 1.5°C alignment.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportJSON}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export Data (.json)
          </button>
          <button
            onClick={() => setShowGoalModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm shadow-indigo-600/25 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Set New Target Goal
          </button>
        </div>
      </div>

      {/* Goal Status Hero Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Target className="w-3.5 h-3.5" />
              Active Milestone Objective
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {activeGoal ? activeGoal.title : 'Reach 175 kg CO2e Paris Agreement Target'}
            </h2>
            <p className="text-xs text-slate-400">
              Target Deadline: {activeGoal?.targetDate || 'December 2026'} &bull; Baseline: {activeGoal?.baselineKgCO2e || 240} kg
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-3xl sm:text-4xl font-black text-emerald-400 tabular-nums">
              {metrics.goalProgressPct}%
            </span>
            <p className="text-xs text-slate-400 font-medium">Trajectory Progress</p>
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-3.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-teal-400 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, Math.max(10, metrics.goalProgressPct))}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400 font-medium">
            <span>Baseline ({activeGoal?.baselineKgCO2e || 240} kg)</span>
            <span className="text-white font-bold">Current ({latestAssessment?.totalKgCO2e || 182} kg)</span>
            <span className="text-emerald-400 font-bold">Target ({activeGoal?.targetKgCO2e || 150} kg)</span>
          </div>
        </div>
      </div>

      {/* Historical Assessment Log Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Historical Assessment Logs</h2>
          <span className="text-xs text-slate-500 font-semibold px-2.5 py-1 rounded-full bg-slate-100">{history.length} logged cycles</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 font-bold text-slate-600">
                <th className="py-3 px-4 rounded-l-xl">Assessment Period</th>
                <th className="py-3 px-4">Total Footprint</th>
                <th className="py-3 px-4">Eco Score</th>
                <th className="py-3 px-4">Transport</th>
                <th className="py-3 px-4">Electricity</th>
                <th className="py-3 px-4">Food</th>
                <th className="py-3 px-4 rounded-r-xl">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((h, i) => (
                <tr key={h.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {h.monthLabel}
                    {i === 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                        Latest
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {h.totalKgCO2e} <span className="font-normal text-slate-400">kg CO2e</span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">
                    {h.ecoScore}/100
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{h.categoryEmissions.transport} kg</td>
                  <td className="py-3.5 px-4 text-slate-600">{h.categoryEmissions.electricity} kg</td>
                  <td className="py-3.5 px-4 text-slate-600">{h.categoryEmissions.food} kg</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {h.classification}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sustainability Achievements & Badges */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          Verified Sustainability Milestones
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900">Carbon Trajectory Reducer</h3>
            <p className="text-[11px] text-slate-500">Achieved continuous downward footprint trend across multiple months.</p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900">Eco Pioneer Class</h3>
            <p className="text-[11px] text-slate-500">Maintained Eco Score &gt; 75/100 through clean energy and active mobility.</p>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-100 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900">Zero Food Waste Champion</h3>
            <p className="text-[11px] text-slate-500">Active organic composting and local food sourcing habits checked.</p>
          </div>
        </div>
      </div>

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8">
            <h2 className="text-lg font-black text-slate-900 mb-1">Set New Reduction Target</h2>
            <p className="text-xs text-slate-500 mb-4">Define a quantitative monthly footprint goal.</p>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Goal Title</label>
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Monthly CO2e (kg)</label>
                <input
                  type="number"
                  min={50}
                  max={1000}
                  value={targetKg}
                  onChange={(e) => setTargetKg(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">Paris 1.5°C threshold is 175 kg CO2e.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowGoalModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingGoal}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
                >
                  {submittingGoal ? 'Saving...' : 'Save Target Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

