import React from 'react';
import { Sparkles, ArrowRight, BrainCircuit, ShieldCheck, Flame } from 'lucide-react';
import { FootprintAssessment } from '../types.js';

interface AIInsightBannerProps {
  assessment: FootprintAssessment;
  onViewRecommendations: () => void;
  onOpenAssistant: () => void;
}

export const AIInsightBanner: React.FC<AIInsightBannerProps> = ({
  assessment,
  onViewRecommendations,
  onOpenAssistant,
}) => {
  const top = assessment.topContributors[0];
  const ml = assessment.mlPrediction;

  return (
    <div id="ai-insight-banner" className="p-6 sm:p-8 rounded-3xl bg-indigo-950 text-white shadow-xl border border-indigo-900/60 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              AI Sustainability Intelligence
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-slate-200 border border-white/10">
              <BrainCircuit className="w-3.5 h-3.5 text-indigo-300" />
              ML Confidence: {Math.round(ml.confidenceScore * 100)}%
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            {top ? `${top.label} is currently your largest carbon driver (${top.percentage}%)` : 'AI Analysis Ready'}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {top?.explanation ||
              'Our machine learning ensemble evaluated your consumption vectors against 5,200 comparative lifestyle baselines.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-indigo-200/90 pt-1">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Predicted Next Month: <strong>{ml.predictedMonthlyCO2e} kg CO2e</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" />
              Benchmark: <strong>{ml.benchmarkDiffPct > 0 ? `+${ml.benchmarkDiffPct}% vs Global` : `${Math.abs(ml.benchmarkDiffPct)}% below Global`}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <button
            id="banner-recommendations-btn"
            onClick={onViewRecommendations}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition cursor-pointer"
          >
            View Recommendations
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            id="banner-assistant-btn"
            onClick={onOpenAssistant}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold backdrop-blur-sm transition cursor-pointer"
          >
            Chat with AI Advisor
          </button>
        </div>
      </div>
    </div>
  );
};
