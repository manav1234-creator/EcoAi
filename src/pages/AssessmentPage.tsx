import React, { useState } from 'react';
import {
  Zap,
  Car,
  Plane,
  Utensils,
  Trash2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Info,
  Calculator,
  Loader2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  FootprintInput,
  DietType,
  VehicleType,
  FoodWasteFrequency,
} from '../types.js';
import { api } from '../services/api.js';

interface AssessmentPageProps {
  onAssessmentCompleted: () => void;
  initialData?: FootprintInput;
}

export const AssessmentPage: React.FC<AssessmentPageProps> = ({
  onAssessmentCompleted,
  initialData,
}) => {
  const [step, setStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState<FootprintInput>(
    initialData || {
      electricity: {
        kwhPerMonth: 260,
        greenEnergyPct: 30,
      },
      transport: {
        vehicleType: 'gasoline',
        monthlyKm: 450,
        publicTransitDaysPerWeek: 2,
        activeMobilityKmPerWeek: 10,
      },
      flights: {
        shortHaulCount: 1,
        mediumHaulCount: 0,
        longHaulCount: 0,
      },
      food: {
        dietType: 'medium_meat',
        localFoodPct: 30,
        foodWasteFrequency: 'sometimes',
      },
      waste: {
        monthlyWasteKg: 30,
        recyclingPct: 50,
        composting: true,
      },
    }
  );

  // Live footprint preview estimate calculation
  const liveElectricity = Math.round(
    formData.electricity.kwhPerMonth * 0.417 * (1 - formData.electricity.greenEnergyPct / 100)
  );

  let vehicleRate = 0.192;
  if (formData.transport.vehicleType === 'diesel') vehicleRate = 0.171;
  if (formData.transport.vehicleType === 'hybrid') vehicleRate = 0.105;
  if (formData.transport.vehicleType === 'ev') vehicleRate = 0.045;
  if (formData.transport.vehicleType === 'none') vehicleRate = 0;
  const liveTransport = Math.max(
    5,
    Math.round(
      formData.transport.monthlyKm * vehicleRate -
        formData.transport.publicTransitDaysPerWeek * 3.6 -
        formData.transport.activeMobilityKmPerWeek * 0.6
    )
  );

  const liveFlights = Math.round(
    formData.flights.shortHaulCount * 120 +
      formData.flights.mediumHaulCount * 380 +
      formData.flights.longHaulCount * 1100
  );

  let dietBase = 168;
  if (formData.food.dietType === 'heavy_meat') dietBase = 255;
  if (formData.food.dietType === 'pescatarian') dietBase = 118;
  if (formData.food.dietType === 'vegetarian') dietBase = 92;
  if (formData.food.dietType === 'vegan') dietBase = 58;
  const liveFood = Math.round(
    dietBase * (formData.food.foodWasteFrequency === 'often' ? 1.35 : formData.food.foodWasteFrequency === 'sometimes' ? 1.15 : 1.0) *
      (1 - (formData.food.localFoodPct / 100) * 0.12)
  );

  const liveWaste = Math.round(
    formData.waste.monthlyWasteKg * 0.52 * (1 - (formData.waste.recyclingPct / 100) * 0.65) * (formData.waste.composting ? 0.78 : 1.0)
  );

  const liveTotal = liveElectricity + liveTransport + liveFlights + liveFood + liveWaste;

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      await api.calculateFootprint(formData);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // ignore confetti errors
      }
      onAssessmentCompleted();
    } catch (err: any) {
      setError(err.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 1, title: 'Electricity', icon: Zap },
    { id: 2, title: 'Transport', icon: Car },
    { id: 3, title: 'Air Travel', icon: Plane },
    { id: 4, title: 'Food & Diet', icon: Utensils },
    { id: 5, title: 'Solid Waste', icon: Trash2 },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2">
          <Calculator className="w-3.5 h-3.5" />
          Comprehensive Carbon Assessment
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Measure Your Lifestyle Footprint
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto mt-1">
          Complete the 5 guided sections below to calculate your footprint and calibrate your ML intelligence profile.
        </p>
      </div>

      {/* Step Stepper */}
      <div className="flex items-center justify-between mb-8 p-3 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        {steps.map((s) => {
          const isDone = step > s.id;
          const isCurrent = step === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
                isCurrent
                  ? 'bg-slate-900 text-white font-semibold shadow-sm'
                  : isDone
                  ? 'text-indigo-600 hover:bg-slate-50'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                  isCurrent
                    ? 'bg-indigo-600 text-white'
                    : isDone
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.id}
              </div>
              <span className="text-xs">{s.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Step Form Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          {/* Step 1: Electricity */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Home Electricity Consumption</h2>
                    <p className="text-xs text-slate-500">Power draw for heating, cooling, lighting, and appliances</p>
                  </div>
                </div>
              </div>

              {/* Quick kWh Presets */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Average Monthly Consumption (kWh)
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { label: 'Studio (~150 kWh)', val: 150 },
                    { label: 'Apartment (~280 kWh)', val: 280 },
                    { label: 'House (~550 kWh)', val: 550 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          electricity: { ...formData.electricity, kwhPerMonth: preset.val },
                        })
                      }
                      className={`p-3 rounded-xl border text-xs text-center transition cursor-pointer ${
                        formData.electricity.kwhPerMonth === preset.val
                          ? 'border-indigo-600 bg-indigo-50/70 font-bold text-indigo-900 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm font-semibold text-slate-900 mb-1">
                  <span>Custom Slider</span>
                  <span className="text-indigo-600 tabular-nums">{formData.electricity.kwhPerMonth} kWh / month</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1200}
                  step={10}
                  value={formData.electricity.kwhPerMonth}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      electricity: { ...formData.electricity, kwhPerMonth: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
              </div>

              {/* Green Energy % */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>Renewable / Green Energy Share</span>
                  <span className="text-emerald-700 font-bold tabular-nums">{formData.electricity.greenEnergyPct}% Clean</span>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  Percentage of electricity sourced from solar panels or certified utility green tariffs.
                </p>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={formData.electricity.greenEnergyPct}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      electricity: { ...formData.electricity, greenEnergyPct: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>0% (Standard Grid)</span>
                  <span>50%</span>
                  <span>100% (Full Clean Power)</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Transport */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Personal Mobility &amp; Transportation</h2>
                    <p className="text-xs text-slate-500">Commutes, vehicle powertrain, and transit displacement</p>
                  </div>
                </div>
              </div>

              {/* Vehicle Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Primary Passenger Vehicle
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'gasoline', label: 'Gasoline Car', sub: '0.19 kg/km' },
                    { id: 'diesel', label: 'Diesel Car', sub: '0.17 kg/km' },
                    { id: 'hybrid', label: 'Hybrid (HEV/PHEV)', sub: '0.10 kg/km' },
                    { id: 'ev', label: 'Electric (EV)', sub: '0.04 kg/km' },
                    { id: 'none', label: 'No Personal Car', sub: 'Transit / Bike' },
                  ].map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          transport: { ...formData.transport, vehicleType: v.id as VehicleType },
                        })
                      }
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        formData.transport.vehicleType === v.id
                          ? 'border-indigo-600 bg-indigo-50/70 font-bold text-indigo-950 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <p className="text-xs font-semibold">{v.label}</p>
                      <p className="text-[10px] text-slate-500">{v.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Monthly Distance */}
              {formData.transport.vehicleType !== 'none' && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Estimated Monthly Driving Distance</span>
                    <span className="text-indigo-600 font-bold tabular-nums">
                      {formData.transport.monthlyKm} km (~{Math.round(formData.transport.monthlyKm * 0.62)} miles)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2500}
                    step={25}
                    value={formData.transport.monthlyKm}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        transport: { ...formData.transport, monthlyKm: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                  />
                </div>
              )}

              {/* Transit & Active Mobility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Public Transit Frequency (Days/Wk)
                  </label>
                  <select
                    value={formData.transport.publicTransitDaysPerWeek}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        transport: { ...formData.transport, publicTransitDaysPerWeek: Number(e.target.value) },
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white"
                  >
                    <option value={0}>0 days (Never)</option>
                    <option value={1}>1-2 days / week</option>
                    <option value={3}>3-4 days / week</option>
                    <option value={5}>5+ days (Daily commuter)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Walking / Cycling (Km/Wk)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={150}
                    value={formData.transport.activeMobilityKmPerWeek}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        transport: { ...formData.transport, activeMobilityKmPerWeek: Number(e.target.value) },
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    placeholder="e.g. 15 km"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Flights */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Plane className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Aviation &amp; Flight Travel</h2>
                    <p className="text-xs text-slate-500">Commercial passenger flights taken over typical month / yearly average</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Short-Haul Flights (&lt; 3 Hours)</p>
                    <p className="text-[11px] text-slate-500">Regional flights under 800 km (~120 kg CO2e each)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          flights: { ...formData.flights, shortHaulCount: Math.max(0, formData.flights.shortHaulCount - 1) },
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-sm tabular-nums">{formData.flights.shortHaulCount}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          flights: { ...formData.flights, shortHaulCount: formData.flights.shortHaulCount + 1 },
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Medium-Haul Flights (3 to 6 Hours)</p>
                    <p className="text-[11px] text-slate-500">Continental flights 800-3,500 km (~380 kg CO2e each)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          flights: { ...formData.flights, mediumHaulCount: Math.max(0, formData.flights.mediumHaulCount - 1) },
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-sm tabular-nums">{formData.flights.mediumHaulCount}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          flights: { ...formData.flights, mediumHaulCount: formData.flights.mediumHaulCount + 1 },
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Long-Haul Flights (&gt; 6 Hours)</p>
                    <p className="text-[11px] text-slate-500">Intercontinental flights &gt; 3,500 km (~1,100 kg CO2e each)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          flights: { ...formData.flights, longHaulCount: Math.max(0, formData.flights.longHaulCount - 1) },
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-sm tabular-nums">{formData.flights.longHaulCount}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          flights: { ...formData.flights, longHaulCount: formData.flights.longHaulCount + 1 },
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Food & Diet */}
          {step === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Diet &amp; Food Consumption</h2>
                    <p className="text-xs text-slate-500">Agricultural supply chain and dietary protein footprint</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Dietary Pattern
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'heavy_meat', label: 'Meat in Most Meals', sub: 'High ruminant beef/lamb (~255 kg/mo)' },
                    { id: 'medium_meat', label: 'Average Omnivore', sub: 'Meat 3-4x weekly (~168 kg/mo)' },
                    { id: 'pescatarian', label: 'Pescatarian', sub: 'Fish & seafood, no meat (~118 kg/mo)' },
                    { id: 'vegetarian', label: 'Vegetarian', sub: 'Dairy & eggs, no meat (~92 kg/mo)' },
                    { id: 'vegan', label: 'Vegan (100% Plant)', sub: 'Zero animal products (~58 kg/mo)' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          food: { ...formData.food, dietType: d.id as DietType },
                        })
                      }
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        formData.food.dietType === d.id
                          ? 'border-indigo-600 bg-indigo-50/70 font-bold text-indigo-950 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <p className="text-xs font-semibold">{d.label}</p>
                      <p className="text-[10px] text-slate-500">{d.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Food Waste Frequency
                  </label>
                  <select
                    value={formData.food.foodWasteFrequency}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        food: { ...formData.food, foodWasteFrequency: e.target.value as FoodWasteFrequency },
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium bg-white"
                  >
                    <option value="rarely">Rarely (Eat almost everything)</option>
                    <option value="sometimes">Sometimes (Moderate leftovers thrown)</option>
                    <option value="often">Often (Frequent spoiled food)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Locally Sourced Food</span>
                    <span className="text-emerald-700 font-bold">{formData.food.localFoodPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={10}
                    value={formData.food.localFoodPct}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        food: { ...formData.food, localFoodPct: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Solid Waste */}
          {step === 5 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Solid Waste &amp; Recycling Diversion</h2>
                    <p className="text-xs text-slate-500">Landfill methane emissions and material diversion</p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Monthly Solid Waste</span>
                  <span className="text-indigo-600 font-bold tabular-nums">{formData.waste.monthlyWasteKg} kg / month</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={formData.waste.monthlyWasteKg}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      waste: { ...formData.waste, monthlyWasteKg: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">Average household produces ~35-50 kg waste monthly.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Recycling Rate</span>
                    <span className="text-emerald-700 font-bold">{formData.waste.recyclingPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={10}
                    value={formData.waste.recyclingPct}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        waste: { ...formData.waste, recyclingPct: Number(e.target.value) },
                      })
                    }
                    className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-xs font-bold text-slate-900">Organic Composting</p>
                    <p className="text-[10px] text-slate-500">Diverts kitchen food scraps from landfill methane</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.waste.composting}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        waste: { ...formData.waste, composting: e.target.checked },
                      })
                    }
                    className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Form Action Controls */}
          <div className="flex items-center justify-between pt-8 mt-8 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Previous
              </button>
            ) : (
              <div />
            )}

            <button
              id="assessment-next-submit-btn"
              type="button"
              onClick={handleNext}
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Calculating Footprint &amp; ML Inference...
                </>
              ) : step === 5 ? (
                <>
                  Calculate Final Footprint
                  <CheckCircle2 className="w-4 h-4" />
                </>
              ) : (
                <>
                  Next Section
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Estimator Sidebar Preview */}
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Live Calculation
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <div>
              <p className="text-xs text-slate-400">Estimated Monthly Carbon</p>
              <p className="text-3xl font-black text-white tabular-nums tracking-tight">
                {liveTotal} <span className="text-sm font-normal text-slate-400">kg CO2e</span>
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Electricity:</span>
                <span className="font-semibold text-amber-400">{liveElectricity} kg</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Transportation:</span>
                <span className="font-semibold text-emerald-400">{liveTransport} kg</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Air Travel:</span>
                <span className="font-semibold text-sky-400">{liveFlights} kg</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Food &amp; Diet:</span>
                <span className="font-semibold text-orange-400">{liveFood} kg</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Solid Waste:</span>
                <span className="font-semibold text-slate-400">{liveWaste} kg</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 text-[11px] text-slate-300">
              <p className="font-semibold text-indigo-300 mb-0.5">Paris Agreement Benchmark</p>
              <p>Target is &le; 175 kg CO2e/month to limit global warming to 1.5°C.</p>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-indigo-50/70 border border-indigo-100 text-xs text-slate-800">
            <div className="flex items-center gap-1.5 font-bold mb-1 text-indigo-900">
              <Info className="w-4 h-4 text-indigo-700" />
              Scientific Methodology
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Factors calibrated on EPA eGRID 2024, DEFRA Aviation GHG standards, and Oxford University's agricultural LCA.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
