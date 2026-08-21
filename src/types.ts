export type DietType = 'heavy_meat' | 'medium_meat' | 'pescatarian' | 'vegetarian' | 'vegan';
export type VehicleType = 'gasoline' | 'diesel' | 'hybrid' | 'ev' | 'none';
export type FoodWasteFrequency = 'rarely' | 'sometimes' | 'often';
export type EmissionCategory = 'transport' | 'electricity' | 'flights' | 'food' | 'waste';
export type FootprintLevel = 'Low' | 'Moderate' | 'High';

export interface User {
  id: string;
  name: string;
  email: string;
  location?: string;
  goalPreference?: string;
  createdAt: string;
}

export type UserProfile = User;

export interface ElectricityInput {
  kwhPerMonth: number;
  greenEnergyPct: number; // 0 to 100
}

export interface TransportInput {
  vehicleType: VehicleType;
  monthlyKm: number;
  publicTransitDaysPerWeek: number; // 0 to 7
  activeMobilityKmPerWeek: number; // walking/cycling
}

export interface FlightsInput {
  shortHaulCount: number; // <3 hours (~800 km)
  mediumHaulCount: number; // 3-6 hours (~2,500 km)
  longHaulCount: number; // >6 hours (~7,000 km)
}

export interface FoodInput {
  dietType: DietType;
  localFoodPct: number; // 0 to 100
  foodWasteFrequency: FoodWasteFrequency;
}

export interface WasteInput {
  monthlyWasteKg: number;
  recyclingPct: number; // 0 to 100
  composting: boolean;
}

export interface FootprintInput {
  electricity: ElectricityInput;
  transport: TransportInput;
  flights: FlightsInput;
  food: FoodInput;
  waste: WasteInput;
}

export interface CategoryEmissions {
  electricity: number;
  transport: number;
  flights: number;
  food: number;
  waste: number;
}

export interface TopContributor {
  category: EmissionCategory;
  label: string;
  kgCO2e: number;
  percentage: number;
  explanation: string;
  shapScore: number;
}

export interface MLPrediction {
  predictedMonthlyCO2e: number;
  classification: FootprintLevel;
  confidenceScore: number;
  benchmarkDiffPct: number; // compared to global/regional average (e.g. 380 kg/month)
  featureAttribution: Array<{
    feature: string;
    weight: number;
    impact: 'increasing' | 'decreasing' | 'neutral';
  }>;
}

export interface FootprintAssessment {
  id: string;
  userId: string;
  date: string;
  monthLabel: string;
  input: FootprintInput;
  categoryEmissions: CategoryEmissions;
  totalKgCO2e: number;
  ecoScore: number; // 0 - 100
  classification: FootprintLevel;
  topContributors: TopContributor[];
  mlPrediction: MLPrediction;
  aiSummary?: string;
}

export interface SustainabilityGoal {
  id: string;
  userId: string;
  title: string;
  targetReductionPct: number;
  targetDate: string;
  baselineKgCO2e: number;
  currentKgCO2e: number;
  progressPct: number;
  status: 'in_progress' | 'achieved' | 'behind';
  categoryFocus: EmissionCategory | 'overall';
  createdAt: string;
}

export interface Recommendation {
  id: string;
  userId: string;
  title: string;
  category: EmissionCategory | 'lifestyle';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  actionableStep: string;
  estimatedMonthlySavingKg: number;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  completed: boolean;
  createdAt: string;
}

export interface ActionPlanDay {
  dayNumber: number;
  title: string;
  focusCategory: EmissionCategory | 'habits';
  task: string;
  tip: string;
  impactPotential: string;
}

export interface ActionPlan {
  id: string;
  userId: string;
  generatedAt: string;
  targetSavingsKg: number;
  focusSummary: string;
  days: ActionPlanDay[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedFollowUps?: string[];
}

export interface DashboardData {
  user: User;
  latestAssessment: FootprintAssessment | null;
  history: FootprintAssessment[];
  activeGoal: SustainabilityGoal | null;
  goals: SustainabilityGoal[];
  recommendations: Recommendation[];
  actionPlan: ActionPlan | null;
  metrics: {
    totalKgCO2e: number;
    ecoScore: number;
    monthlyChangePct: number;
    goalProgressPct: number;
    treesOffsetEquivalent: number;
    carMilesAvoidedEquivalent: number;
  };
}

export interface ModelMetricInfo {
  name: string;
  type: string;
  mae: number;
  rmse: number;
  r2: number;
  accuracy?: number;
  f1?: number;
  selected: boolean;
}

export interface DataScienceNotebookData {
  datasetInfo: {
    totalSamples: number;
    featureCount: number;
    features: string[];
    targetVariable: string;
    correlationHighlights: Array<{ pair: string; correlation: number }>;
  };
  models: ModelMetricInfo[];
  confusionMatrix: {
    labels: string[];
    matrix: number[][];
  };
  featureImportance: Array<{
    feature: string;
    importance: number;
    description: string;
  }>;
}
