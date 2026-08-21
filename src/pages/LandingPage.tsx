import React, { useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  Calculator,
  BrainCircuit,
  Bot,
  Target,
  FileCheck,
  Zap,
  TrendingDown,
  CheckCircle2,
} from 'lucide-react';

interface LandingPageProps {
  onStartAssessment: () => void;
  onExploreDashboard: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartAssessment,
  onExploreDashboard,
}) => {
  // Mini interactive slider for quick engagement
  const [drivingKm, setDrivingKm] = useState(400);
  const [electricityKwh, setElectricityKwh] = useState(250);
  const estimatedKg = Math.round(drivingKm * 0.192 + electricityKwh * 0.417 + 120);

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500 selection:text-white">
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 lg:pt-28 lg:pb-32 overflow-hidden">
        {/* Subtle Ambient Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-indigo-600/20 via-slate-800/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              Next-Gen Sustainability Intelligence
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.1]">
              Understand Your Impact.{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                Change Your Future.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto">
              Measure your estimated carbon footprint, discover your biggest emission sources with
              Explainable ML, and get AI-powered recommendations for a sustainable lifestyle.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
              <button
                id="hero-start-assessment-btn"
                onClick={onStartAssessment}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
              >
                Calculate My Footprint
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-explore-dashboard-btn"
                onClick={onExploreDashboard}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-base shadow-sm transition cursor-pointer flex items-center justify-center gap-2"
              >
                Explore Live Demo Dashboard
              </button>
            </div>

            {/* Quick Micro-Preview Card */}
            <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl max-w-xl mx-auto text-left">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" /> Instant Footprint Estimator
                </span>
                <span className="text-xs text-slate-400 font-medium">Quick Preview</span>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                    <span>Monthly Driving: <strong>{drivingKm} km</strong></span>
                    <span>~{Math.round(drivingKm * 0.192)} kg CO2e</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1500}
                    step={25}
                    value={drivingKm}
                    onChange={(e) => setDrivingKm(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
                    <span>Electricity Draw: <strong>{electricityKwh} kWh</strong></span>
                    <span>~{Math.round(electricityKwh * 0.417)} kg CO2e</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={800}
                    step={25}
                    value={electricityKwh}
                    onChange={(e) => setElectricityKwh(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                  />
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Estimated Total (w/ Baseline Diet)</p>
                    <p className="text-2xl sm:text-3xl font-black text-white">{estimatedKg} <span className="text-sm font-normal text-slate-400">kg CO2e/mo</span></p>
                  </div>
                  <button
                    onClick={onStartAssessment}
                    className="px-4 py-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-500/30 transition cursor-pointer"
                  >
                    Complete Full Assessment →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Workflow: Calculate -> Explain -> Predict -> Recommend -> Track */}
      <section className="py-20 bg-slate-900/60 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">
              Beyond Simple Calculators
            </h2>
            <h3 className="text-3xl font-black text-white tracking-tight">
              An End-to-End Sustainability Intelligence Loop
            </h3>
            <p className="text-sm text-slate-400 mt-2">
              Most tools show you one number and stop. EcoAI guides you through continuous quantification and actionable reduction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { step: '01', title: 'Calculate', desc: 'Precise multi-vector assessment across electricity, transport, flights, diet & waste.', icon: Calculator },
              { step: '02', title: 'Explain', desc: 'SHAP-inspired feature attribution highlights your top emission drivers mathematically.', icon: BrainCircuit },
              { step: '03', title: 'Predict', desc: 'Random Forest ML model projects next-month emissions and categorizes risk levels.', icon: TrendingDown },
              { step: '04', title: 'Recommend', desc: 'Generative AI creates tailored reduction actions and a custom 7-day routine.', icon: Bot },
              { step: '05', title: 'Track', desc: 'Set quantitative goals, monitor trajectory, and generate official audit reports.', icon: Target },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.step}
                  className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition duration-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-indigo-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-600">{card.step}</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1.5">{card.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Platform Features */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">
            Intelligence Stack
          </h2>
          <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Built for Real-World Environmental Impact
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white">Machine Learning & Explainable AI</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Trained on 5,200 comparative lifecycle samples. Uses Random Forest & Gradient Boosted models with an R² of 0.96 to quantify feature importance and sensitivity.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Multi-class footprint classification (Low/Mod/High)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-400" /> SHAP-like feature importance attribution
              </li>
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white">Generative AI Sustainability Assistant</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Powered by Gemini GenAI. Evaluates your live footprint context to generate tailored recommendations, customized 7-day action routines, and answers lifestyle questions.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Contextual multi-turn chat assistant
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Adaptive 7-day weekly sustainability routines
              </li>
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white">Audit Reports & Goal Tracking</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Document your progress with printable official audit reports based on documented EPA eGRID, DEFRA, and Oxford University lifecycle assessment factors.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400" /> One-click printable PDF audit documentation
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400" /> Quantitative target goals and milestone tracking
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Global Impact & Benchmark Context */}
      <section className="py-16 bg-slate-900/40 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
              <p className="text-3xl font-black text-emerald-400">175 kg</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Paris Agreement Monthly Target</p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
              <p className="text-3xl font-black text-indigo-400">380 kg</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Global Average per Capita / Mo</p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
              <p className="text-3xl font-black text-white">0.96 R²</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Machine Learning Model Fit</p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
              <p className="text-3xl font-black text-emerald-400">100%</p>
              <p className="text-xs text-slate-400 font-medium mt-1">Actionable Personalized Plans</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Call to Action */}
      <section className="py-20 text-center max-w-4xl mx-auto px-4">
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
          Ready to measure and minimize your carbon footprint?
        </h2>
        <p className="text-slate-400 max-w-xl mx-auto mb-8 text-sm">
          Join conscious individuals making verifiable reductions with EcoAI's intelligence platform.
        </p>
        <button
          onClick={onStartAssessment}
          className="px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition transform hover:-translate-y-0.5 cursor-pointer"
        >
          Start Your Free Assessment Now
        </button>
      </section>
    </div>
  );
};

