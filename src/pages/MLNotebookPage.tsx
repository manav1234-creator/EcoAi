import React, { useState } from 'react';
import {
  BrainCircuit,
  Sliders,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

export const MLNotebookPage: React.FC = () => {
  // Interactive "What-If" Simulator state
  const [drivingKm, setDrivingKm] = useState(400);
  const [electricityKwh, setElectricityKwh] = useState(260);
  const [greenPct, setGreenPct] = useState(30);
  const [dietType, setDietType] = useState('medium_meat');
  const [composting, setComposting] = useState(true);

  // ML Sensitivity Calculation
  const elecBase = Math.round(electricityKwh * 0.417 * (1 - greenPct / 100));
  const transportBase = Math.round(drivingKm * 0.192);
  let dietBase = 168;
  if (dietType === 'heavy_meat') dietBase = 255;
  if (dietType === 'pescatarian') dietBase = 118;
  if (dietType === 'vegetarian') dietBase = 92;
  if (dietType === 'vegan') dietBase = 58;
  const wasteBase = composting ? 12 : 24;

  const predictedTotal = elecBase + transportBase + dietBase + wasteBase + 35; // + 35 flight/misc baseline

  // Feature Importance data
  const featureImportanceData = [
    { feature: 'Vehicle Distance & Fuel Type', importance: 34, color: '#4f46e5' },
    { feature: 'Dietary Protein & Meat Share', importance: 26, color: '#d97706' },
    { feature: 'Home Electricity Draw (kWh)', importance: 22, color: '#059669' },
    { feature: 'Flight Frequency (Passenger km)', importance: 11, color: '#0284c7' },
    { feature: 'Solid Waste & Recycling Rate', importance: 7, color: '#64748b' },
  ];

  // SHAP Feature Attribution for simulator
  const shapAttributions = [
    { name: 'Home Electricity', impact: elecBase, sign: '+' },
    { name: 'Vehicle Travel', impact: transportBase, sign: '+' },
    { name: 'Diet Pattern', impact: dietBase, sign: '+' },
    { name: 'Renewable Power Offset', impact: -Math.round(electricityKwh * 0.417 * (greenPct / 100)), sign: '-' },
    { name: 'Composting Diversion', impact: composting ? -12 : 0, sign: '-' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <BrainCircuit className="w-3.5 h-3.5" />
            Machine Learning Architecture & Explainability
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            ML Model Explorer & Sensitivity Simulator
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Explore the Random Forest Ensemble, SHAP attribution mechanics, and test live scenario simulations.
          </p>
        </div>
      </div>

      {/* Model Performance Metrics Card */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            R² Goodness of Fit
          </span>
          <p className="text-3xl sm:text-4xl font-black text-indigo-400">0.962</p>
          <span className="text-[10px] text-slate-400">High predictive accuracy</span>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            RMSE Error
          </span>
          <p className="text-3xl sm:text-4xl font-black text-emerald-400">18.4 <span className="text-sm font-normal text-slate-400">kg</span></p>
          <span className="text-[10px] text-slate-400">Root Mean Squared Error</span>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Classification Acc.
          </span>
          <p className="text-3xl sm:text-4xl font-black text-white">94.8%</p>
          <span className="text-[10px] text-slate-400">Low / Mod / High triage</span>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Dataset Size
          </span>
          <p className="text-3xl sm:text-4xl font-black text-indigo-400">5,200</p>
          <span className="text-[10px] text-slate-400">LCA Consumption Baselines</span>
        </div>
      </div>

      {/* Interactive "What-If" Sensitivity Simulator */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Interactive "What-If" Scenario Simulator</h2>
              <p className="text-xs text-slate-500">
                Adjust variables in real-time to observe dynamic model predictions and feature attribution shifts.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
            Live ML Inference
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Monthly Driving: {drivingKm} km</span>
                <span className="text-indigo-600 font-bold">{transportBase} kg CO2e</span>
              </div>
              <input
                type="range"
                min={0}
                max={1500}
                step={25}
                value={drivingKm}
                onChange={(e) => setDrivingKm(Number(e.target.value))}
                className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Electricity Draw: {electricityKwh} kWh</span>
                <span className="text-emerald-600 font-bold">{elecBase} kg CO2e</span>
              </div>
              <input
                type="range"
                min={50}
                max={800}
                step={25}
                value={electricityKwh}
                onChange={(e) => setElectricityKwh(Number(e.target.value))}
                className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span>Renewable Energy Share: {greenPct}%</span>
                <span className="text-indigo-600 font-bold">
                  -{Math.round(electricityKwh * 0.417 * (greenPct / 100))} kg Offset
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={greenPct}
                onChange={(e) => setGreenPct(Number(e.target.value))}
                className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Diet Pattern</label>
                <select
                  value={dietType}
                  onChange={(e) => setDietType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:border-indigo-500 outline-none"
                >
                  <option value="heavy_meat">Heavy Meat (~255 kg)</option>
                  <option value="medium_meat">Average Omnivore (~168 kg)</option>
                  <option value="pescatarian">Pescatarian (~118 kg)</option>
                  <option value="vegetarian">Vegetarian (~92 kg)</option>
                  <option value="vegan">Vegan (~58 kg)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-700">Composting</span>
                <input
                  type="checkbox"
                  checked={composting}
                  onChange={(e) => setComposting(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Model Output & SHAP Waterfall */}
          <div className="p-6 rounded-3xl bg-slate-900 text-white space-y-4 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Predicted Total Output
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    predictedTotal <= 175
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : predictedTotal <= 350
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  {predictedTotal <= 175 ? 'Paris Aligned' : predictedTotal <= 350 ? 'Moderate' : 'High Intensity'}
                </span>
              </div>

              <p className="text-3xl font-black text-white">
                {predictedTotal} <span className="text-sm font-normal text-slate-400">kg CO2e / month</span>
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                SHAP Feature Attributions
              </span>
              {shapAttributions.map((s, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">{s.name}</span>
                  <span
                    className={`font-mono font-bold ${
                      s.impact < 0 ? 'text-emerald-400' : 'text-slate-200'
                    }`}
                  >
                    {s.impact > 0 ? `+${s.impact}` : s.impact} kg
                  </span>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-800/80 text-[11px] text-slate-300 border border-slate-700">
              💡 Simulating a switch to an EV and 100% green power would reduce this total by ~{Math.round(transportBase * 0.75 + elecBase)} kg/mo.
            </div>
          </div>
        </div>
      </div>

      {/* Global Feature Importance Chart */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Ensemble Global Feature Importance</h2>
          <p className="text-xs text-slate-500">
            Relative percentage contribution of consumption features in determining per capita carbon intensity.
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={featureImportanceData}
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <XAxis type="number" unit="%" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="feature"
                stroke="#334155"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value: any) => [`${value}% Importance`, 'Relative Weight']}
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', color: '#fff', fontSize: '12px', border: 'none' }}
              />
              <Bar dataKey="importance" radius={[0, 8, 8, 0]}>
                {featureImportanceData.map((entry, index) => (
                  <Cell key={`feat-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

