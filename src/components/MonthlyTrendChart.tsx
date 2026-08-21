import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { FootprintAssessment } from '../types.js';

interface MonthlyTrendChartProps {
  history: FootprintAssessment[];
  targetGoalKg?: number;
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({
  history,
  targetGoalKg = 175,
}) => {
  const data = history.map((item) => ({
    month: item.monthLabel.split(' ')[0],
    total: item.totalKgCO2e,
    ecoScore: item.ecoScore,
    transport: item.categoryEmissions.transport,
    electricity: item.categoryEmissions.electricity,
    food: item.categoryEmissions.food,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl border border-slate-800 text-xs">
          <p className="font-semibold text-slate-300 mb-1">{label} Assessment</p>
          <p className="text-indigo-400 font-bold text-base">
            {point.total} <span className="text-xs font-normal text-slate-300">kg CO2e</span>
          </p>
          <div className="mt-2.5 pt-2 border-t border-slate-800 space-y-1 text-[11px] text-slate-400">
            <div className="flex justify-between gap-4">
              <span>Eco Score:</span>
              <span className="text-white font-semibold">{point.ecoScore}/100</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Transport:</span>
              <span className="text-white">{point.transport} kg</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Electricity:</span>
              <span className="text-white">{point.electricity} kg</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="monthly-trend-card" className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Monthly Carbon Trajectory</h3>
          <p className="text-xs text-slate-500">Historical emission trajectory and Paris target threshold</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-slate-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
            Actual Emissions
          </span>
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-3 h-0.5 border-b-2 border-dashed border-emerald-500"></span>
            Paris Target (175 kg)
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="indigoGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={targetGoalKg}
              stroke="#10b981"
              strokeDasharray="4 4"
              label={{ value: 'Target 175 kg', position: 'insideTopRight', fill: '#059669', fontSize: 11 }}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#4f46e5"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#indigoGradient)"
              activeDot={{ r: 6, fill: '#4f46e5', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{data.length} recorded assessment cycles</span>
        <span className="font-semibold text-emerald-700">
          {data.length >= 2 ? `Trajectory is downward (-${Math.abs(Math.round(((data[data.length-1].total - data[0].total)/data[0].total)*100))}%)` : 'Baseline established'}
        </span>
      </div>
    </div>
  );
};

