import React from 'react';
import {
  Leaf,
  Target,
  Sparkles,
  TrendingDown,
  Calculator,
  FileText,
  TreeDeciduous,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { DashboardData } from '../types.js';
import { StatCard } from '../components/StatCard.js';
import { DonutBreakdownChart } from '../components/DonutBreakdownChart.js';
import { MonthlyTrendChart } from '../components/MonthlyTrendChart.js';
import { CategoryBarChart } from '../components/CategoryBarChart.js';
import { AIInsightBanner } from '../components/AIInsightBanner.js';

interface DashboardPageProps {
  data: DashboardData;
  onNavigate: (view: string) => void;
  onOpenReport: () => void;
  onRefresh: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  data,
  onNavigate,
  onOpenReport,
  onRefresh,
}) => {
  const { user, latestAssessment, history, activeGoal, metrics } = data;

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (!latestAssessment) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Calculator className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No Carbon Assessments Yet</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Complete your first 2-minute lifestyle assessment to generate your personalized footprint analytics, ML predictions, and AI recommendations.
        </p>
        <button
          onClick={() => onNavigate('assessment')}
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/25 transition cursor-pointer"
        >
          Start First Assessment
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Sustainability Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {getTimeGreeting()}, {user.name} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Here is your carbon footprint breakdown and AI sustainability strategy for {latestAssessment.monthLabel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="dash-new-assessment-btn"
            onClick={() => onNavigate('assessment')}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5 text-indigo-600" />
            Update Assessment
          </button>

          <button
            id="dash-open-report-btn"
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm shadow-indigo-600/25 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Generate Report
          </button>
        </div>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-card-total-co2e"
          title="Total Carbon Footprint"
          value={metrics.totalKgCO2e}
          unit="kg CO2e"
          subtitle="This monthly cycle"
          icon={Leaf}
          trend={{
            value: metrics.monthlyChangePct,
            label: metrics.monthlyChangePct < 0 ? 'decrease' : 'change',
            isPositiveGood: false,
          }}
        />

        <StatCard
          id="stat-card-eco-score"
          title="Eco Score"
          value={metrics.ecoScore}
          unit="/100"
          subtitle={`Impact rating: ${latestAssessment.classification}`}
          icon={ShieldCheck}
          trend={{
            value: metrics.ecoScore >= 75 ? 12 : 5,
            label: 'vs baseline',
            isPositiveGood: true,
          }}
        />

        <StatCard
          id="stat-card-monthly-change"
          title="Monthly Reduction"
          value={metrics.monthlyChangePct < 0 ? `-${Math.abs(metrics.monthlyChangePct)}%` : `${metrics.monthlyChangePct}%`}
          subtitle={history.length >= 2 ? 'Compared with last month' : 'Initial baseline cycle'}
          icon={TrendingDown}
        />

        <StatCard
          id="stat-card-goal-progress"
          title="Goal Progress"
          value={`${metrics.goalProgressPct}%`}
          subtitle={activeGoal ? activeGoal.title : 'Target reduction goal'}
          icon={Target}
          onClick={() => onNavigate('history')}
        />
      </div>

      {/* Tangible Equivalent Metric Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 rounded-3xl bg-indigo-50/50 border border-indigo-100 text-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-600/20">
            <TreeDeciduous className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">
              Equivalent to {metrics.treesOffsetEquivalent} Mature Trees Absorbing Carbon
            </p>
            <p className="text-slate-600 mt-0.5">Your footprint savings compared to regional baseline offsets ~{metrics.treesOffsetEquivalent * 21} kg/yr.</p>
          </div>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-600/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">
              {metrics.carMilesAvoidedEquivalent} Motorized Car Miles Avoided
            </p>
            <p className="text-slate-600 mt-0.5">Achieved through active transit, hybrid commuting, and dietary reduction choices.</p>
          </div>
        </div>
      </div>

      {/* Explainable AI Insight Banner */}
      <AIInsightBanner
        assessment={latestAssessment}
        onViewRecommendations={() => onNavigate('recommendations')}
        onOpenAssistant={() => onNavigate('assistant')}
      />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DonutBreakdownChart
          categoryEmissions={latestAssessment.categoryEmissions}
          totalKgCO2e={latestAssessment.totalKgCO2e}
        />

        <MonthlyTrendChart history={history} />
      </div>

      {/* Category Bar Comparison + Goal Tracker Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CategoryBarChart categoryEmissions={latestAssessment.categoryEmissions} />
        </div>

        {/* Goal Tracker Card */}
        <div id="dashboard-active-goal-card" className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Active Target
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                In Progress
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              {activeGoal ? activeGoal.title : 'Reduce Footprint by 20% in 3 Months'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Baseline: {activeGoal?.baselineKgCO2e || 241} kg &rarr; Current: {latestAssessment.totalKgCO2e} kg CO2e
            </p>

            {/* Progress Bar */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Progress</span>
                <span className="text-indigo-600 font-bold">{metrics.goalProgressPct}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(8, metrics.goalProgressPct))}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2">
            <button
              onClick={() => onNavigate('recommendations')}
              className="w-full py-3 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              View Action Plan Roadmap
            </button>
            <button
              onClick={() => onNavigate('history')}
              className="w-full py-2.5 rounded-xl text-slate-600 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
            >
              Manage &amp; Set New Goals
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
