import {
  User,
  FootprintAssessment,
  SustainabilityGoal,
  Recommendation,
  ActionPlan,
  ChatMessage,
  FootprintInput,
} from '../src/types.js';
import {
  calculateCategoryBreakdown,
  calculateTotalEmission,
  calculateEcoScore,
  identifyTopContributors,
} from './carbon_calculator.js';
import { predictFootprintML } from './ml_service.js';

// In-Memory Database store with pre-seeded personas and full CRUD
class Database {
  private users: Map<string, User> = new Map();
  private assessments: Map<string, FootprintAssessment[]> = new Map(); // userId -> assessments
  private goals: Map<string, SustainabilityGoal[]> = new Map(); // userId -> goals
  private recommendations: Map<string, Recommendation[]> = new Map(); // userId -> recommendations
  private actionPlans: Map<string, ActionPlan> = new Map(); // userId -> actionPlan
  private chatHistories: Map<string, ChatMessage[]> = new Map(); // userId -> chat messages

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // Demo User 1: Maya Lin (Eco Conscious Student & Urban Commuter)
    const demoUser1: User = {
      id: 'demo-user-1',
      name: 'Maya Lin',
      email: 'maya.lin@ecoai.org',
      location: 'San Francisco, CA',
      goalPreference: 'Reduce carbon footprint by 25%',
      createdAt: '2026-05-10T08:00:00.000Z',
    };
    this.users.set(demoUser1.id, demoUser1);

    // History: 3 months of progressive improvements
    const inputJune: FootprintInput = {
      electricity: { kwhPerMonth: 280, greenEnergyPct: 20 },
      transport: { vehicleType: 'gasoline', monthlyKm: 650, publicTransitDaysPerWeek: 1, activeMobilityKmPerWeek: 5 },
      flights: { shortHaulCount: 1, mediumHaulCount: 0, longHaulCount: 0 },
      food: { dietType: 'medium_meat', localFoodPct: 20, foodWasteFrequency: 'sometimes' },
      waste: { monthlyWasteKg: 35, recyclingPct: 40, composting: false },
    };
    const catsJune = calculateCategoryBreakdown(inputJune);
    const totalJune = calculateTotalEmission(catsJune);
    const scoreJune = calculateEcoScore(totalJune, inputJune);
    const assessmentJune: FootprintAssessment = {
      id: 'assess-june-1',
      userId: demoUser1.id,
      date: '2026-06-15T10:00:00.000Z',
      monthLabel: 'June 2026',
      input: inputJune,
      categoryEmissions: catsJune,
      totalKgCO2e: totalJune,
      ecoScore: scoreJune,
      classification: 'Moderate',
      topContributors: identifyTopContributors(catsJune),
      mlPrediction: predictFootprintML(inputJune, catsJune),
    };

    const inputJuly: FootprintInput = {
      electricity: { kwhPerMonth: 240, greenEnergyPct: 40 },
      transport: { vehicleType: 'gasoline', monthlyKm: 480, publicTransitDaysPerWeek: 3, activeMobilityKmPerWeek: 12 },
      flights: { shortHaulCount: 0, mediumHaulCount: 0, longHaulCount: 0 },
      food: { dietType: 'pescatarian', localFoodPct: 40, foodWasteFrequency: 'sometimes' },
      waste: { monthlyWasteKg: 28, recyclingPct: 60, composting: true },
    };
    const catsJuly = calculateCategoryBreakdown(inputJuly);
    const totalJuly = calculateTotalEmission(catsJuly);
    const scoreJuly = calculateEcoScore(totalJuly, inputJuly);
    const assessmentJuly: FootprintAssessment = {
      id: 'assess-july-1',
      userId: demoUser1.id,
      date: '2026-07-15T10:00:00.000Z',
      monthLabel: 'July 2026',
      input: inputJuly,
      categoryEmissions: catsJuly,
      totalKgCO2e: totalJuly,
      ecoScore: scoreJuly,
      classification: 'Moderate',
      topContributors: identifyTopContributors(catsJuly),
      mlPrediction: predictFootprintML(inputJuly, catsJuly),
    };

    const inputAugust: FootprintInput = {
      electricity: { kwhPerMonth: 190, greenEnergyPct: 75 },
      transport: { vehicleType: 'hybrid', monthlyKm: 320, publicTransitDaysPerWeek: 4, activeMobilityKmPerWeek: 18 },
      flights: { shortHaulCount: 0, mediumHaulCount: 0, longHaulCount: 0 },
      food: { dietType: 'vegetarian', localFoodPct: 60, foodWasteFrequency: 'rarely' },
      waste: { monthlyWasteKg: 22, recyclingPct: 80, composting: true },
    };
    const catsAugust = calculateCategoryBreakdown(inputAugust);
    const totalAugust = calculateTotalEmission(catsAugust);
    const scoreAugust = calculateEcoScore(totalAugust, inputAugust);
    const assessmentAugust: FootprintAssessment = {
      id: 'assess-august-1',
      userId: demoUser1.id,
      date: '2026-08-18T14:30:00.000Z',
      monthLabel: 'August 2026',
      input: inputAugust,
      categoryEmissions: catsAugust,
      totalKgCO2e: totalAugust,
      ecoScore: scoreAugust,
      classification: 'Low',
      topContributors: identifyTopContributors(catsAugust),
      mlPrediction: predictFootprintML(inputAugust, catsAugust),
    };

    this.assessments.set(demoUser1.id, [assessmentJune, assessmentJuly, assessmentAugust]);

    // Active Goal
    const goal1: SustainabilityGoal = {
      id: 'goal-1',
      userId: demoUser1.id,
      title: 'Reduce Monthly Emissions to Sub-180 kg CO2e',
      targetReductionPct: 25,
      targetDate: '2026-09-30',
      baselineKgCO2e: assessmentJune.totalKgCO2e,
      currentKgCO2e: assessmentAugust.totalKgCO2e,
      progressPct: 76,
      status: 'in_progress',
      categoryFocus: 'transport',
      createdAt: '2026-06-16T12:00:00.000Z',
    };
    this.goals.set(demoUser1.id, [goal1]);

    // Recommendations
    const recs: Recommendation[] = [
      {
        id: 'rec-init-1',
        userId: demoUser1.id,
        title: 'Maintain 4x Weekly Public Transit Commute',
        category: 'transport',
        priority: 'HIGH',
        description: 'Avoiding private car commute trips continues to deliver your biggest individual carbon savings.',
        actionableStep: 'Keep monthly transit pass active and log bike commutes.',
        estimatedMonthlySavingKg: 38,
        difficulty: 'Moderate',
        completed: true,
        createdAt: '2026-07-01T00:00:00.000Z',
      },
      {
        id: 'rec-init-2',
        userId: demoUser1.id,
        title: 'Upgrade Remaining Grid Electricity to 100% Green Tariff',
        category: 'electricity',
        priority: 'HIGH',
        description: 'You are currently at 75% clean energy. Closing the final 25% will eliminate ~20 kg CO2e monthly.',
        actionableStep: 'Switch to municipal clean power 100% tier.',
        estimatedMonthlySavingKg: 20,
        difficulty: 'Easy',
        completed: false,
        createdAt: '2026-08-01T00:00:00.000Z',
      },
      {
        id: 'rec-init-3',
        userId: demoUser1.id,
        title: 'Batch Food Prep to Maintain Zero Organic Waste',
        category: 'food',
        priority: 'MEDIUM',
        description: 'Zero food waste habits have already lowered your food supply footprint by 15%.',
        actionableStep: 'Continue weekly Sunday batch cooking and freezing surplus.',
        estimatedMonthlySavingKg: 14,
        difficulty: 'Easy',
        completed: true,
        createdAt: '2026-08-05T00:00:00.000Z',
      },
      {
        id: 'rec-init-4',
        userId: demoUser1.id,
        title: 'Install Smart Power Strips in Home Workspace',
        category: 'electricity',
        priority: 'LOW',
        description: 'Prevent workstation peripherals from drawing phantom energy when turned off.',
        actionableStep: 'Use an auto-sensing power strip for dual monitors and charger hub.',
        estimatedMonthlySavingKg: 9,
        difficulty: 'Easy',
        completed: false,
        createdAt: '2026-08-10T00:00:00.000Z',
      },
    ];
    this.recommendations.set(demoUser1.id, recs);

    // Initial Chat History
    const initialChat: ChatMessage[] = [
      {
        id: 'msg-init-1',
        role: 'assistant',
        content: `Hello Maya! 👋 I've analyzed your latest August assessment. 

Your footprint has dropped from **241 kg to 182 kg CO2e/month** (-24.5% reduction!), elevating your Eco Score to **76/100 (Low Footprint)**.

Your biggest winning habit was shifting transit modes from single-occupant driving to hybrid transit and active mobility. How would you like to optimize your strategy next?`,
        timestamp: '2026-08-18T14:32:00.000Z',
        suggestedFollowUps: [
          'How can I reach an Eco Score above 85?',
          'What are the next best steps for electricity?',
          'Generate a personalized 7-day sustainability plan',
        ],
      },
    ];
    this.chatHistories.set(demoUser1.id, initialChat);
  }

  // User methods
  public getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  public getUserByEmail(email: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === email.toLowerCase()) {
        return user;
      }
    }
    return undefined;
  }

  public createUser(user: User): User {
    this.users.set(user.id, user);
    this.assessments.set(user.id, []);
    this.goals.set(user.id, []);
    this.recommendations.set(user.id, []);
    this.chatHistories.set(user.id, [
      {
        id: `msg-welcome-${Date.now()}`,
        role: 'assistant',
        content: `Welcome to EcoAI, ${user.name}! 🌍 I am your AI Sustainability Intelligence Assistant. 

To get started, take your first 2-minute carbon assessment. I will break down your emissions across Electricity, Transportation, Flights, Food, and Waste, predict your trajectory with Machine Learning, and give you an actionable plan to reach your goals.`,
        timestamp: new Date().toISOString(),
        suggestedFollowUps: [
          'What data do I need for my assessment?',
          'How does EcoAI calculate my footprint?',
          'What is a good Eco Score?',
        ],
      },
    ]);
    return user;
  }

  // Assessments
  public getAssessments(userId: string): FootprintAssessment[] {
    return this.assessments.get(userId) || [];
  }

  public getLatestAssessment(userId: string): FootprintAssessment | null {
    const list = this.getAssessments(userId);
    return list.length > 0 ? list[list.length - 1] : null;
  }

  public addAssessment(assessment: FootprintAssessment): FootprintAssessment {
    const list = this.getAssessments(assessment.userId);
    list.push(assessment);
    this.assessments.set(assessment.userId, list);

    // Update goals if any
    const goals = this.getGoals(assessment.userId);
    goals.forEach((g) => {
      if (g.status === 'in_progress') {
        g.currentKgCO2e = assessment.totalKgCO2e;
        const baseline = g.baselineKgCO2e || (assessment.totalKgCO2e * 1.2);
        const actualReductionPct = Math.max(0, ((baseline - assessment.totalKgCO2e) / baseline) * 100);
        g.progressPct = Math.min(100, Math.round((actualReductionPct / g.targetReductionPct) * 100));
        if (g.progressPct >= 100) {
          g.status = 'achieved';
        }
      }
    });

    return assessment;
  }

  public deleteAssessment(userId: string, assessmentId: string): boolean {
    const list = this.getAssessments(userId);
    const filtered = list.filter((a) => a.id !== assessmentId);
    this.assessments.set(userId, filtered);
    return true;
  }

  // Goals
  public getGoals(userId: string): SustainabilityGoal[] {
    return this.goals.get(userId) || [];
  }

  public addGoal(goal: SustainabilityGoal): SustainabilityGoal {
    const list = this.getGoals(goal.userId);
    list.unshift(goal);
    this.goals.set(goal.userId, list);
    return goal;
  }

  public updateGoal(userId: string, goalId: string, updates: Partial<SustainabilityGoal>): SustainabilityGoal | null {
    const list = this.getGoals(userId);
    const goal = list.find((g) => g.id === goalId);
    if (!goal) return null;
    Object.assign(goal, updates);
    return goal;
  }

  public deleteGoal(userId: string, goalId: string): boolean {
    const list = this.getGoals(userId);
    const filtered = list.filter((g) => g.id !== goalId);
    this.goals.set(userId, filtered);
    return true;
  }

  // Recommendations
  public getRecommendations(userId: string): Recommendation[] {
    return this.recommendations.get(userId) || [];
  }

  public setRecommendations(userId: string, recs: Recommendation[]): void {
    this.recommendations.set(userId, recs);
  }

  public toggleRecommendation(userId: string, recId: string): Recommendation | null {
    const list = this.getRecommendations(userId);
    const rec = list.find((r) => r.id === recId);
    if (!rec) return null;
    rec.completed = !rec.completed;
    return rec;
  }

  // Action Plan
  public getActionPlan(userId: string): ActionPlan | null {
    return this.actionPlans.get(userId) || null;
  }

  public setActionPlan(userId: string, plan: ActionPlan): void {
    this.actionPlans.set(userId, plan);
  }

  // Chat History
  public getChatHistory(userId: string): ChatMessage[] {
    return this.chatHistories.get(userId) || [];
  }

  public addChatMessage(userId: string, message: ChatMessage): void {
    const list = this.getChatHistory(userId);
    list.push(message);
    this.chatHistories.set(userId, list);
  }
}

export const db = new Database();
