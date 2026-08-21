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

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('ecoai_token') || 'demo-user-1';
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export const api = {
  // Auth
  async login(email: string): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error('Login failed');
    const data = await res.json();
    localStorage.setItem('ecoai_token', data.token);
    return data;
  },

  async register(payload: { name: string; email: string; location?: string; goalPreference?: string }): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Registration failed');
    const data = await res.json();
    localStorage.setItem('ecoai_token', data.token);
    return data;
  },

  async getMe(): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to get current user');
    return res.json();
  },

  async switchDemoPersona(persona: 'student' | 'suburban'): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE}/auth/demo-switch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ persona }),
    });
    if (!res.ok) throw new Error('Failed to switch persona');
    const data = await res.json();
    localStorage.setItem('ecoai_token', data.token);
    return data;
  },

  // Dashboard
  async getDashboard(): Promise<DashboardData> {
    const res = await fetch(`${API_BASE}/dashboard`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard data');
    return res.json();
  },

  // Footprint Calculation
  async calculateFootprint(input: FootprintInput): Promise<{ assessment: FootprintAssessment; message: string }> {
    const res = await fetch(`${API_BASE}/footprint/calculate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to calculate footprint');
    }
    return res.json();
  },

  async getHistory(): Promise<{ history: FootprintAssessment[] }> {
    const res = await fetch(`${API_BASE}/footprint/history`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch footprint history');
    return res.json();
  },

  async deleteAssessment(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/footprint/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete assessment');
  },

  // AI Assistant Chat
  async sendChatMessage(message: string): Promise<{ reply: ChatMessage; suggestedFollowUps: string[] }> {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error('Failed to communicate with AI Assistant');
    return res.json();
  },

  // AI Recommendations
  async refreshRecommendations(): Promise<{ recommendations: Recommendation[] }> {
    const res = await fetch(`${API_BASE}/ai/recommendations`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to refresh recommendations');
    return res.json();
  },

  async toggleRecommendation(id: string): Promise<{ recommendation: Recommendation }> {
    const res = await fetch(`${API_BASE}/recommendations/${id}/toggle`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to toggle recommendation');
    return res.json();
  },

  // AI 7-Day Plan
  async generateActionPlan(): Promise<{ plan: ActionPlan }> {
    const res = await fetch(`${API_BASE}/ai/plan`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to generate action plan');
    return res.json();
  },

  // Goals
  async getGoals(): Promise<{ goals: SustainabilityGoal[] }> {
    const res = await fetch(`${API_BASE}/goals`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to get goals');
    return res.json();
  },

  async createGoal(payload: {
    title?: string;
    targetReductionPct?: number;
    targetKgCO2e?: number;
    targetDate: string;
    categoryFocus?: string;
    baselineKgCO2e?: number;
  }): Promise<{ goal: SustainabilityGoal }> {
    const res = await fetch(`${API_BASE}/goals`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create goal');
    return res.json();
  },

  async deleteGoal(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/goals/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete goal');
  },

  // ML Notebook Metadata
  async getMLNotebook(): Promise<DataScienceNotebookData> {
    const res = await fetch(`${API_BASE}/ml/notebook`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load ML notebook');
    return res.json();
  },

  // Report
  async getReport(): Promise<any> {
    const res = await fetch(`${API_BASE}/report`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to generate report');
    return res.json();
  },
};
