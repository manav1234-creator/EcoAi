import React from 'react';
import { X, Printer, ShieldCheck, Leaf } from 'lucide-react';
import { DashboardData } from '../types.js';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  dashboardData: DashboardData;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  dashboardData,
}) => {
  if (!isOpen) return null;

  const { user, latestAssessment, history, recommendations } = dashboardData;
  const total = latestAssessment?.totalKgCO2e || 0;
  const cats = latestAssessment?.categoryEmissions;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 sm:px-8 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Personal Sustainability Audit Report</h2>
              <p className="text-xs text-slate-500">Official carbon assessment summary & improvement roadmap</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="report-print-btn"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              id="close-report-modal"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-200/80 text-slate-600 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 sm:p-12 overflow-y-auto space-y-8 print:p-0 print:space-y-6 text-slate-800">
          {/* Document Title Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm uppercase tracking-widest mb-1">
                <Leaf className="w-4 h-4" />
                EcoAI Intelligence Platform
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Personal Carbon Footprint Audit
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Audit Reference ID: #ECO-{user.id.slice(-6).toUpperCase()}-{new Date().getFullYear()}
              </p>
            </div>

            <div className="sm:text-right text-xs text-slate-600 space-y-1">
              <p><strong className="text-slate-900">User:</strong> {user.name}</p>
              <p><strong className="text-slate-900">Location:</strong> {user.location || 'Global'}</p>
              <p><strong className="text-slate-900">Date Issued:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          {/* Executive Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-200">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total CO2e</span>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">{total} <span className="text-xs font-normal text-slate-500">kg/mo</span></p>
              <span className="text-[10px] text-slate-500">Per capita monthly</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Eco Score</span>
              <p className="text-2xl sm:text-3xl font-black text-indigo-600 mt-0.5">{latestAssessment?.ecoScore || 50}<span className="text-xs text-slate-400 font-normal">/100</span></p>
              <span className="text-[10px] text-indigo-600 font-bold">{latestAssessment?.classification} Impact</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Paris Target Diff</span>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
                {total > 175 ? `+${Math.round(((total - 175) / 175) * 100)}%` : `-${Math.round(((175 - total) / 175) * 100)}%`}
              </p>
              <span className="text-[10px] text-slate-500">Vs 175 kg threshold</span>
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Historical Progress</span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-0.5">
                {history.length >= 2 ? `${Math.round(((history[history.length-1].totalKgCO2e - history[0].totalKgCO2e)/history[0].totalKgCO2e)*100)}%` : 'Baseline'}
              </p>
              <span className="text-[10px] text-slate-500">{history.length} assessment cycles</span>
            </div>
          </div>

          {/* Activity Category Breakdown Table */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3">1. Detailed Category Emissions Breakdown</h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-bold text-slate-700">
                    <th className="py-3 px-4">Emission Category</th>
                    <th className="py-3 px-4">Monthly CO2e (kg)</th>
                    <th className="py-3 px-4">Share of Total</th>
                    <th className="py-3 px-4">Standard Reference Factor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">Transportation & Commuting</td>
                    <td className="py-3 px-4 font-bold text-indigo-600">{cats?.transport || 0} kg</td>
                    <td className="py-3 px-4">{total > 0 ? Math.round(((cats?.transport || 0) / total) * 100) : 0}%</td>
                    <td className="py-3 px-4 text-slate-500">EPA Light-Duty Vehicle LCA GHG Factor</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">Home Electricity & Utilities</td>
                    <td className="py-3 px-4 font-bold text-emerald-600">{cats?.electricity || 0} kg</td>
                    <td className="py-3 px-4">{total > 0 ? Math.round(((cats?.electricity || 0) / total) * 100) : 0}%</td>
                    <td className="py-3 px-4 text-slate-500">EPA eGRID 2024 Baseline & Green Tariff</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">Aviation & Air Travel</td>
                    <td className="py-3 px-4 font-bold text-sky-600">{cats?.flights || 0} kg</td>
                    <td className="py-3 px-4">{total > 0 ? Math.round(((cats?.flights || 0) / total) * 100) : 0}%</td>
                    <td className="py-3 px-4 text-slate-500">ICAO/DEFRA with 1.9x Radiative Forcing</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">Diet & Food Consumption</td>
                    <td className="py-3 px-4 font-bold text-amber-600">{cats?.food || 0} kg</td>
                    <td className="py-3 px-4">{total > 0 ? Math.round(((cats?.food || 0) / total) * 100) : 0}%</td>
                    <td className="py-3 px-4 text-slate-500">Oxford Poore & Nemecek Agri-Supply LCA</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-slate-900">Solid Waste & Landfill</td>
                    <td className="py-3 px-4 font-bold text-slate-600">{cats?.waste || 0} kg</td>
                    <td className="py-3 px-4">{total > 0 ? Math.round(((cats?.waste || 0) / total) * 100) : 0}%</td>
                    <td className="py-3 px-4 text-slate-500">IPCC MSW Methane Degradation Offset</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Prioritized Actions */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3">2. AI-Recommended Reduction Roadmap</h3>
            <div className="space-y-2.5 text-xs">
              {recommendations.slice(0, 3).map((rec, i) => (
                <div key={rec.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                        {i + 1}
                      </span>
                      {rec.title}
                    </p>
                    <p className="text-slate-600 mt-1">{rec.actionableStep}</p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[11px]">
                    -{rec.estimatedMonthlySavingKg} kg CO2e
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Goal & Audit Signature */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>Verified with EcoAI Carbon Calculation Engine & Random Forest ML Ensemble</span>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-900">EcoAI Sustainability Institute</p>
              <p className="text-[10px]">Document generated automatically</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

