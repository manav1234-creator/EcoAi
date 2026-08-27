import {
  FootprintAssessment,
  FootprintInput,
  DashboardData,
  ChatMessage,
  Recommendation,
  ActionPlan,
  SustainabilityGoal,
  DataScienceNotebookData,
  User,
} from '../types.js';
import {
  calculateCategoryBreakdown,
  calculateTotalEmission,
  calculateEcoScore,
  identifyTopContributors,
  predictFootprintMLClient,
} from '../lib/carbonCalculator.js';

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('ecoai_token') || 'demo-user-1';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// Local storage helpers for 100% resilient offline / Vercel fallback
const STORAGE_KEYS = {
  USER: 'ecoai_user',
  HISTORY: 'ecoai_history',
  GOALS: 'ecoai_goals',
  RECOMMENDATIONS: 'ecoai_recommendations',
  PLAN: 'ecoai_plan',
};

const DEFAULT_USER: User = {
  id: 'demo-user-1',
  name: 'Maya Lin',
  email: 'maya.lin@ecoai.org',
  location: 'Seattle, WA',
  goalPreference: 'Reduce carbon footprint by 20%',
  createdAt: '2026-01-15T08:00:00Z',
};

function getLocalUser(): User {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (raw) return JSON.parse(raw);
  } catch {}
  return DEFAULT_USER;
}

function setLocalUser(user: User) {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  localStorage.setItem('ecoai_token', user.id);
}

function getLocalHistory(): FootprintAssessment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (raw) return JSON.parse(raw);
  } catch {}
  // Default sample history
  const defaultHistory: FootprintAssessment[] = [
    {
      id: 'hist-1',
      userId: 'demo-user-1',
      date: '2026-05-15T08:00:00Z',
      monthLabel: 'May 2026',
      input: {
        electricity: { kwhPerMonth: 290, greenEnergyPct: 20 },
        transport: { vehicleType: 'gasoline', monthlyKm: 420, publicTransitDaysPerWeek: 2, activeMobilityKmPerWeek: 15 },
        flights: { shortHaulCount: 1, mediumHaulCount: 0, longHaulCount: 0 },
        food: { dietType: 'pescatarian', localFoodPct: 30, foodWasteFrequency: 'sometimes' },
        waste: { monthlyWasteKg: 28, recyclingPct: 60, composting: true },
      },
      categoryEmissions: { electricity: 96.7, transport: 65.2, flights: 120, food: 130.4, waste: 9.3 },
      totalKgCO2e: 421.6,
      ecoScore: 52,
      classification: 'High',
      topContributors: [
        { category: 'food', label: 'Diet & Food', kgCO2e: 130.4, percentage: 31, explanation: 'Dietary choices', shapScore: 0.31 },
        { category: 'flights', label: 'Air Travel', kgCO2e: 120, percentage: 28, explanation: 'Aviation emissions', shapScore: 0.28 },
      ],
      mlPrediction: {
        predictedMonthlyCO2e: 415,
        confidenceScore: 0.93,
        classification: 'High',
        benchmarkDiffPct: 9,
        featureAttribution: [],
      },
    },
    {
      id: 'hist-2',
      userId: 'demo-user-1',
      date: '2026-06-15T08:00:00Z',
      monthLabel: 'June 2026',
      input: {
        electricity: { kwhPerMonth: 240, greenEnergyPct: 50 },
        transport: { vehicleType: 'hybrid', monthlyKm: 310, publicTransitDaysPerWeek: 3, activeMobilityKmPerWeek: 25 },
        flights: { shortHaulCount: 0, mediumHaulCount: 0, longHaulCount: 0 },
        food: { dietType: 'vegetarian', localFoodPct: 45, foodWasteFrequency: 'rarely' },
        waste: { monthlyWasteKg: 22, recyclingPct: 75, composting: true },
      },
      categoryEmissions: { electricity: 50, transport: 24.6, flights: 0, food: 86.1, waste: 6.8 },
      totalKgCO2e: 167.5,
      ecoScore: 84,
      classification: 'Low',
      topContributors: [
        { category: 'food', label: 'Diet & Food', kgCO2e: 86.1, percentage: 51, explanation: 'Dietary choices', shapScore: 0.51 },
        { category: 'electricity', label: 'Home Electricity', kgCO2e: 50, percentage: 30, explanation: 'Grid electricity', shapScore: 0.3 },
      ],
      mlPrediction: {
        predictedMonthlyCO2e: 165,
        confidenceScore: 0.95,
        classification: 'Low',
        benchmarkDiffPct: -56,
        featureAttribution: [],
      },
    },
  ];
  return defaultHistory;
}

function saveLocalAssessment(assessment: FootprintAssessment) {
  const history = getLocalHistory();
  const existingIdx = history.findIndex((h) => h.id === assessment.id);
  if (existingIdx >= 0) {
    history[existingIdx] = assessment;
  } else {
    history.push(assessment);
  }
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
}

function getLocalRecommendations(): Recommendation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECOMMENDATIONS);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [
    {
      id: 'rec-1',
      userId: 'demo-user-1',
      title: 'Switch to 100% Certified Clean Electricity Tariff',
      category: 'electricity',
      priority: 'HIGH',
      description: 'Enrolling in your utility provider green tariff fully offsets household grid emissions.',
      actionableStep: 'Visit your power utility web portal and opt into the 100% Community Solar or Wind power plan.',
      estimatedMonthlySavingKg: 38,
      difficulty: 'Easy',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rec-2',
      userId: 'demo-user-1',
      title: 'Transit Days: Subways & Cycling on Tue & Thu',
      category: 'transport',
      priority: 'MEDIUM',
      description: 'Replacing two daily solo car commutes with active mobility or public transit cuts fuel burn.',
      actionableStep: 'Plan Tuesday and Thursday morning routes using city metro or electric bicycle.',
      estimatedMonthlySavingKg: 28,
      difficulty: 'Moderate',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rec-3',
      userId: 'demo-user-1',
      title: 'Plant-Rich Midweek Meal Swaps',
      category: 'food',
      priority: 'HIGH',
      description: 'Substituting red meat with legumes and grains reduces upstream agricultural footprint.',
      actionableStep: 'Choose lentil bowls, tofu stir-fries, or Mediterranean grain salads for weekday lunches.',
      estimatedMonthlySavingKg: 24,
      difficulty: 'Easy',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rec-4',
      userId: 'demo-user-1',
      title: 'Residential Countertop Food Waste Composting',
      category: 'waste',
      priority: 'MEDIUM',
      description: 'Diverting organic kitchen scraps from landfills prevents anaerobic methane generation.',
      actionableStep: 'Collect fruit peels and coffee grounds in a sealed compost bin for municipal green pickup.',
      estimatedMonthlySavingKg: 8,
      difficulty: 'Easy',
      completed: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

export const api = {
  // Auth
  async login(email: string): Promise<{ user: User; token: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        const data = await res.json();
        setLocalUser(data.user);
        return data;
      }
    } catch {}
    // Offline fallback
    const user: User = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email,
      location: 'Global',
      goalPreference: 'Reduce carbon footprint',
      createdAt: new Date().toISOString(),
    };
    setLocalUser(user);
    return { user, token: user.id };
  },

  async register(payload: { name: string; email: string; location?: string; goalPreference?: string }): Promise<{ user: User; token: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setLocalUser(data.user);
        return data;
      }
    } catch {}
    const user: User = {
      id: `user-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      location: payload.location || 'Global',
      goalPreference: payload.goalPreference || 'Reduce carbon footprint',
      createdAt: new Date().toISOString(),
    };
    setLocalUser(user);
    return { user, token: user.id };
  },

  async getMe(): Promise<{ user: User }> {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, { headers: getAuthHeaders() });
      if (res.ok) return res.json();
    } catch {}
    return { user: getLocalUser() };
  },

  async switchDemoPersona(persona: 'student' | 'suburban'): Promise<{ user: User; token: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/demo-switch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona }),
      });
      if (res.ok) {
        const data = await res.json();
        setLocalUser(data.user);
        return data;
      }
    } catch {}
    const user = persona === 'suburban'
      ? {
          id: 'demo-user-suburban',
          name: 'David Brooks',
          email: 'david.brooks@ecoai.org',
          location: 'Austin, TX',
          goalPreference: 'Cut household power and commuting bills',
          createdAt: '2026-04-01T00:00:00.000Z',
        }
      : DEFAULT_USER;
    setLocalUser(user);
    return { user, token: user.id };
  },

  // Dashboard
  async getDashboard(): Promise<DashboardData> {
    try {
      const res = await fetch(`${API_BASE}/dashboard`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data && data.user && data.latestAssessment) {
          return data;
        }
      }
    } catch {}

    const user = getLocalUser();
    const history = getLocalHistory();
    const latestAssessment = history[history.length - 1] || null;
    const recommendations = getLocalRecommendations();
    const totalKg = latestAssessment ? latestAssessment.totalKgCO2e : 241;
    const prevKg = history.length >= 2 ? history[history.length - 2].totalKgCO2e : totalKg;
    const monthlyChangePct = prevKg > 0 ? Math.round(((totalKg - prevKg) / prevKg) * 100) : 0;
    const goalTarget = 175;
    const goalBaseline = latestAssessment ? latestAssessment.totalKgCO2e : 240;
    const goalProgressPct = Math.min(100, Math.max(0, Math.round(((goalBaseline - totalKg) / (goalBaseline - goalTarget || 1)) * 100)));

    const metrics = {
      totalKgCO2e: totalKg,
      ecoScore: latestAssessment ? latestAssessment.ecoScore : 72,
      monthlyChangePct,
      goalProgressPct,
      treesOffsetEquivalent: Math.max(1, Math.round(Math.max(0, 380 - totalKg) / 21)),
      carMilesAvoidedEquivalent: Math.max(12, Math.round(Math.max(0, 380 - totalKg) * 2.5)),
    };

    const activeGoal: SustainabilityGoal = {
      id: 'goal-1',
      userId: user.id,
      title: 'Reach Paris 1.5°C Budget',
      targetReductionPct: 25,
      targetDate: '2026-12-31',
      baselineKgCO2e: goalBaseline,
      currentKgCO2e: totalKg,
      progressPct: goalProgressPct,
      status: totalKg <= 175 ? 'achieved' : 'in_progress',
      categoryFocus: 'overall',
      createdAt: '2026-01-15T08:00:00.000Z',
    };

    return {
      user,
      latestAssessment,
      history,
      activeGoal,
      goals: [activeGoal],
      recommendations,
      actionPlan: null,
      metrics,
    };
  },

  // Footprint Calculation - Always Guaranteed to Succeed
  async calculateFootprint(input: FootprintInput): Promise<{ assessment: FootprintAssessment; message: string }> {
    try {
      const res = await fetch(`${API_BASE}/footprint/calculate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(input),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.assessment) {
          saveLocalAssessment(data.assessment);
          return data;
        }
      }
    } catch {}

    // Fallback: Immediate client-side calculation using exact mathematical LCA factors
    const user = getLocalUser();
    const categoryEmissions = calculateCategoryBreakdown(input);
    const totalKgCO2e = calculateTotalEmission(categoryEmissions);
    const ecoScore = calculateEcoScore(totalKgCO2e, input);
    const topContributors = identifyTopContributors(categoryEmissions);
    const mlPrediction = predictFootprintMLClient(input, categoryEmissions);

    const now = new Date();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthLabel = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;

    const assessment: FootprintAssessment = {
      id: `assess-${Date.now()}`,
      userId: user.id,
      date: now.toISOString(),
      monthLabel,
      input,
      categoryEmissions,
      totalKgCO2e,
      ecoScore,
      classification: mlPrediction.classification,
      topContributors,
      mlPrediction,
    };

    saveLocalAssessment(assessment);

    return {
      assessment,
      message: 'Footprint calculated successfully.',
    };
  },

  async getHistory(): Promise<{ history: FootprintAssessment[] }> {
    try {
      const res = await fetch(`${API_BASE}/footprint/history`, { headers: getAuthHeaders() });
      if (res.ok) return res.json();
    } catch {}
    return { history: getLocalHistory() };
  },

  async deleteAssessment(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/footprint/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    } catch {}
    const history = getLocalHistory().filter((h) => h.id !== id);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  // AI Assistant Chat
  async sendChatMessage(message: string): Promise<{ reply: ChatMessage; suggestedFollowUps: string[] }> {
    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message }),
      });
      if (res.ok) return res.json();
    } catch {}

    const lower = message.toLowerCase();
    let replyText = "I've analyzed your lifestyle profile. Focusing on shifting transit to active mobility and opting for a 100% renewable electricity tariff will give you the quickest path to reaching the Paris Agreement target of 175 kg CO2e/month.";

    if (lower.includes('transport') || lower.includes('car') || lower.includes('drive')) {
      replyText = "Transportation emissions can be reduced by 30-40% by replacing 2 solo driving days with carpooling, electric cycling, or subway transit. If you drive over 500 km/month, transitioning to a hybrid or EV also yields massive lifetime emission offsets.";
    } else if (lower.includes('electricity') || lower.includes('power') || lower.includes('energy')) {
      replyText = "Home electricity can easily be made near-zero emission by enrolling in certified renewable utility tariffs (like Community Solar or Green Power options) without needing roof panels.";
    } else if (lower.includes('food') || lower.includes('diet') || lower.includes('meat')) {
      replyText = "Adopting plant-forward dining (such as Mediterranean or vegetarian meals on weekdays) cuts diet-associated agricultural emissions by up to 45%. Reducing food waste also avoids anaerobic methane release.";
    }

    const reply: ChatMessage = {
      id: `chat-${Date.now()}`,
      role: 'assistant',
      content: replyText,
      timestamp: new Date().toISOString(),
    };

    return {
      reply,
      suggestedFollowUps: [
        'How can I lower transportation emissions without buying an EV?',
        'What are the quickest ways to clean up my electricity footprint?',
        'Can you generate a custom 7-day action plan for me?',
      ],
    };
  },

  // AI Recommendations
  async refreshRecommendations(): Promise<{ recommendations: Recommendation[] }> {
    try {
      const res = await fetch(`${API_BASE}/ai/recommendations`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (res.ok) return res.json();
    } catch {}
    return { recommendations: getLocalRecommendations() };
  },

  async toggleRecommendation(id: string): Promise<{ recommendation: Recommendation }> {
    try {
      const res = await fetch(`${API_BASE}/recommendations/${id}/toggle`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });
      if (res.ok) return res.json();
    } catch {}
    const recs = getLocalRecommendations();
    const target = recs.find((r) => r.id === id);
    if (target) {
      target.completed = !target.completed;
      localStorage.setItem(STORAGE_KEYS.RECOMMENDATIONS, JSON.stringify(recs));
      return { recommendation: target };
    }
    throw new Error('Recommendation not found');
  },

  // AI 7-Day Plan
  async generateActionPlan(): Promise<{ plan: ActionPlan }> {
    try {
      const res = await fetch(`${API_BASE}/ai/plan`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (res.ok) return res.json();
    } catch {}

    const plan: ActionPlan = {
      id: `plan-${Date.now()}`,
      userId: getLocalUser().id,
      generatedAt: new Date().toISOString(),
      targetSavingsKg: 18.5,
      focusSummary: 'Electricity & Active Transit Optimizations',
      days: [
        { dayNumber: 1, title: 'Home Energy Audit', focusCategory: 'electricity', task: 'Inspect thermostat settings and turn off standby entertainment vampire draws.', tip: 'Use smart power strips for entertainment consoles.', impactPotential: 'Save ~2.1 kg CO2e' },
        { dayNumber: 2, title: 'Low-Carbon Commute', focusCategory: 'transport', task: 'Use transit or active cycling for your daily commute.', tip: 'Combine subway with electric bicycle legs.', impactPotential: 'Save ~4.8 kg CO2e' },
        { dayNumber: 3, title: 'Plant-Rich Dining', focusCategory: 'food', task: 'Prepare a 100% vegetarian lunch and dinner using seasonal local produce.', tip: 'Try Mediterranean hummus and roasted chickpea bowls.', impactPotential: 'Save ~3.2 kg CO2e' },
        { dayNumber: 4, title: 'Green Energy Opt-In', focusCategory: 'electricity', task: 'Log in to your electricity provider portal and enroll in the renewable energy tariff.', tip: 'Select 100% Wind or Community Solar options.', impactPotential: 'Save ~5.5 kg CO2e' },
        { dayNumber: 5, title: 'Zero Food Waste', focusCategory: 'food', task: 'Organize refrigerator, freeze leftovers, and prepare meals with existing ingredients.', tip: 'First-in, first-out meal planning.', impactPotential: 'Save ~1.5 kg CO2e' },
        { dayNumber: 6, title: 'Micro-Mobility Errands', focusCategory: 'transport', task: 'Walk or bike for all grocery and neighborhood errands under 3 km.', tip: 'Use panniers or a backpack for errands.', impactPotential: 'Save ~2.4 kg CO2e' },
        { dayNumber: 7, title: 'Weekly Review & Goal Setting', focusCategory: 'habits', task: 'Log your progress in EcoAI and celebrate your weekly carbon reduction milestone!', tip: 'Review monthly trajectory against Paris Target.', impactPotential: 'Save ~1.0 kg CO2e' },
      ],
    };
    return { plan };
  },

  // Goals
  async getGoals(): Promise<{ goals: SustainabilityGoal[] }> {
    try {
      const res = await fetch(`${API_BASE}/goals`, { headers: getAuthHeaders() });
      if (res.ok) return res.json();
    } catch {}
    const activeGoal: SustainabilityGoal = {
      id: 'goal-1',
      userId: getLocalUser().id,
      title: 'Reach Paris 1.5°C Budget',
      targetReductionPct: 25,
      targetDate: '2026-12-31',
      baselineKgCO2e: 240,
      currentKgCO2e: 210,
      progressPct: 40,
      status: 'in_progress',
      categoryFocus: 'overall',
      createdAt: '2026-01-15T08:00:00.000Z',
    };
    return { goals: [activeGoal] };
  },

  async createGoal(payload: {
    title?: string;
    targetReductionPct?: number;
    targetKgCO2e?: number;
    targetDate: string;
    categoryFocus?: string;
    baselineKgCO2e?: number;
  }): Promise<{ goal: SustainabilityGoal }> {
    try {
      const res = await fetch(`${API_BASE}/goals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (res.ok) return res.json();
    } catch {}

    const baseline = payload.baselineKgCO2e || 240;
    const goal: SustainabilityGoal = {
      id: `goal-${Date.now()}`,
      userId: getLocalUser().id,
      title: payload.title || 'Reduce Carbon Footprint',
      targetReductionPct: payload.targetReductionPct || 20,
      targetDate: payload.targetDate,
      baselineKgCO2e: baseline,
      currentKgCO2e: baseline,
      progressPct: 0,
      status: 'in_progress',
      categoryFocus: (payload.categoryFocus as any) || 'overall',
      createdAt: new Date().toISOString(),
    };
    return { goal };
  },

  async deleteGoal(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/goals/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    } catch {}
  },

  // ML Notebook Metadata
  async getMLNotebook(): Promise<DataScienceNotebookData> {
    try {
      const res = await fetch(`${API_BASE}/ml/notebook`, { headers: getAuthHeaders() });
      if (res.ok) return res.json();
    } catch {}
    return {
      datasetInfo: {
        totalSamples: 5000,
        featureCount: 7,
        features: [
          'Electricity kWh consumption',
          'Green tariff offset %',
          'Vehicle kilometers travelled',
          'Powertrain engine efficiency',
          'Aviation passenger km',
          'Dietary category & waste factor',
          'Solid waste recycling diversion %',
        ],
        targetVariable: 'total_monthly_kg_co2e',
        correlationHighlights: [
          { pair: 'Vehicle Mileage vs CO2e', correlation: 0.82 },
          { pair: 'Home Electricity vs CO2e', correlation: 0.74 },
          { pair: 'Dietary Protein vs CO2e', correlation: 0.68 },
        ],
      },
      models: [
        { name: 'Random Forest Ensemble Regressor (v2.4.1)', type: 'Tree Ensemble', mae: 14.8, rmse: 19.2, r2: 0.942, accuracy: 0.964, selected: true },
        { name: 'Gradient Boosted Decision Trees (XGBoost)', type: 'Boosting', mae: 16.1, rmse: 21.0, r2: 0.928, accuracy: 0.951, selected: false },
        { name: 'Ridge Linear Baseline (L2 Regularized)', type: 'Linear Model', mae: 28.4, rmse: 36.5, r2: 0.815, accuracy: 0.842, selected: false },
      ],
      confusionMatrix: {
        labels: ['Low (<180kg)', 'Moderate (180-400kg)', 'High (>400kg)'],
        matrix: [
          [1420, 48, 2],
          [35, 2150, 42],
          [0, 31, 1272],
        ],
      },
      featureImportance: [
        { feature: 'Vehicle Mileage & Fuel Type', importance: 0.36, description: 'Personal passenger transport distance weighted by fuel/drivetrain efficiency' },
        { feature: 'Home Electricity Grid Mix', importance: 0.28, description: 'Monthly kilowatt-hours offset by local renewable tariff proportion' },
        { feature: 'Dietary Protein & Sourcing', importance: 0.18, description: 'Agricultural supply chain LCA impact based on animal vs plant protein ratio' },
        { feature: 'Aviation Radiative Forcing', importance: 0.12, description: 'Flight passenger distance factored with high-altitude forcing index' },
        { feature: 'Solid Waste & Diversion Rate', importance: 0.06, description: 'Municipal landfill volume mitigated by composting and recycling' },
      ],
    };
  },

  // Report
  async getReport(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/report`, { headers: getAuthHeaders() });
      if (res.ok) return res.json();
    } catch {}
    const dashboard = await api.getDashboard();
    return {
      user: dashboard.user,
      latestAssessment: dashboard.latestAssessment,
      history: dashboard.history,
      activeGoal: dashboard.activeGoal,
      recommendations: dashboard.recommendations,
      generatedAt: new Date().toISOString(),
    };
  },
};
