import {
  FootprintInput,
  CategoryEmissions,
  TopContributor,
  EmissionCategory,
  MLPrediction,
  FootprintLevel,
} from '../types.js';

// Documented Emission Factors (EPA, DEFRA, IEA, Oxford Poore & Nemecek)
export const EMISSION_FACTORS = {
  electricity: {
    gridKgPerKwh: 0.417, // Standard grid mix average kg CO2e / kWh
  },
  transport: {
    gasolineKgPerKm: 0.192,
    dieselKgPerKm: 0.171,
    hybridKgPerKm: 0.105,
    evKgPerKm: 0.045,
    noneKgPerKm: 0,
    publicTransitCreditKgPerDay: 1.8,
    activeMobilityCreditKgPerKm: 0.15,
  },
  flights: {
    shortHaulKgPerFlight: 120,
    mediumHaulKgPerFlight: 380,
    longHaulKgPerFlight: 1100,
  },
  food: {
    heavyMeatKgPerMonth: 255,
    mediumMeatKgPerMonth: 168,
    pescatarianKgPerMonth: 118,
    vegetarianKgPerMonth: 92,
    veganKgPerMonth: 58,
    wasteMultiplier: {
      rarely: 1.0,
      sometimes: 1.15,
      often: 1.35,
    },
    maxLocalDiscount: 0.12,
  },
  waste: {
    baseKgCO2ePerKgWaste: 0.52,
    recyclingCreditRatio: 0.65,
    compostingReductionPct: 0.22,
  },
  benchmarks: {
    globalAverageMonthlyKg: 380,
    usAverageMonthlyKg: 1250,
    targetParisAgreementMonthlyKg: 175,
  },
};

export function calculateElectricityEmission(input: FootprintInput['electricity']): number {
  const raw = input.kwhPerMonth * EMISSION_FACTORS.electricity.gridKgPerKwh;
  const greenDiscount = (input.greenEnergyPct / 100);
  const net = raw * (1 - greenDiscount);
  return Math.max(0, Math.round(net * 10) / 10);
}

export function calculateTransportEmission(input: FootprintInput['transport']): number {
  let rate = EMISSION_FACTORS.transport.gasolineKgPerKm;
  switch (input.vehicleType) {
    case 'diesel':
      rate = EMISSION_FACTORS.transport.dieselKgPerKm;
      break;
    case 'hybrid':
      rate = EMISSION_FACTORS.transport.hybridKgPerKm;
      break;
    case 'ev':
      rate = EMISSION_FACTORS.transport.evKgPerKm;
      break;
    case 'none':
      rate = 0;
      break;
    default:
      rate = EMISSION_FACTORS.transport.gasolineKgPerKm;
  }

  const vehicleEmission = input.monthlyKm * rate;
  const transitSavings = input.publicTransitDaysPerWeek * 4 * EMISSION_FACTORS.transport.publicTransitCreditKgPerDay;
  const activeSavings = input.activeMobilityKmPerWeek * 4 * EMISSION_FACTORS.transport.activeMobilityCreditKgPerKm;

  let net = vehicleEmission - (transitSavings * 0.5) - (activeSavings * 0.4);
  if (input.vehicleType === 'none') {
    net = Math.max(12, (input.monthlyKm * 0.04));
  }
  return Math.max(5, Math.round(net * 10) / 10);
}

export function calculateFlightEmission(input: FootprintInput['flights']): number {
  const shortHaul = (input.shortHaulCount || 0) * EMISSION_FACTORS.flights.shortHaulKgPerFlight;
  const mediumHaul = (input.mediumHaulCount || 0) * EMISSION_FACTORS.flights.mediumHaulKgPerFlight;
  const longHaul = (input.longHaulCount || 0) * EMISSION_FACTORS.flights.longHaulKgPerFlight;
  const total = shortHaul + mediumHaul + longHaul;
  return Math.max(0, Math.round(total * 10) / 10);
}

export function calculateFoodEmission(input: FootprintInput['food']): number {
  let base = EMISSION_FACTORS.food.mediumMeatKgPerMonth;
  switch (input.dietType) {
    case 'heavy_meat':
      base = EMISSION_FACTORS.food.heavyMeatKgPerMonth;
      break;
    case 'pescatarian':
      base = EMISSION_FACTORS.food.pescatarianKgPerMonth;
      break;
    case 'vegetarian':
      base = EMISSION_FACTORS.food.vegetarianKgPerMonth;
      break;
    case 'vegan':
      base = EMISSION_FACTORS.food.veganKgPerMonth;
      break;
    default:
      base = EMISSION_FACTORS.food.mediumMeatKgPerMonth;
  }

  const wasteMultiplier = EMISSION_FACTORS.food.wasteMultiplier[input.foodWasteFrequency || 'sometimes'];
  const localDiscount = (input.localFoodPct / 100) * EMISSION_FACTORS.food.maxLocalDiscount;

  const net = base * wasteMultiplier * (1 - localDiscount);
  return Math.max(20, Math.round(net * 10) / 10);
}

export function calculateWasteEmission(input: FootprintInput['waste']): number {
  const raw = input.monthlyWasteKg * EMISSION_FACTORS.waste.baseKgCO2ePerKgWaste;
  const recyclingCredit = (input.recyclingPct / 100) * EMISSION_FACTORS.waste.recyclingCreditRatio;
  let net = raw * (1 - recyclingCredit);

  if (input.composting) {
    net = net * (1 - EMISSION_FACTORS.waste.compostingReductionPct);
  }

  return Math.max(2, Math.round(net * 10) / 10);
}

export function calculateCategoryBreakdown(input: FootprintInput): CategoryEmissions {
  return {
    electricity: calculateElectricityEmission(input.electricity),
    transport: calculateTransportEmission(input.transport),
    flights: calculateFlightEmission(input.flights),
    food: calculateFoodEmission(input.food),
    waste: calculateWasteEmission(input.waste),
  };
}

export function calculateTotalEmission(categories: CategoryEmissions): number {
  const sum = categories.electricity + categories.transport + categories.flights + categories.food + categories.waste;
  return Math.round(sum * 10) / 10;
}

export function calculateEcoScore(totalKgCO2e: number, input: FootprintInput): number {
  let score = 100 - (totalKgCO2e / 6.8);

  if (input.electricity.greenEnergyPct >= 50) score += 4;
  if (input.waste.recyclingPct >= 60) score += 3;
  if (input.waste.composting) score += 2;
  if (input.transport.activeMobilityKmPerWeek >= 15) score += 3;
  if (input.food.dietType === 'vegan' || input.food.dietType === 'vegetarian') score += 4;

  return Math.min(99, Math.max(8, Math.round(score)));
}

export function identifyTopContributors(categories: CategoryEmissions): TopContributor[] {
  const total = calculateTotalEmission(categories);
  const items: Array<{ category: EmissionCategory; label: string; kgCO2e: number }> = [
    { category: 'transport', label: 'Transportation', kgCO2e: categories.transport },
    { category: 'electricity', label: 'Home Electricity', kgCO2e: categories.electricity },
    { category: 'flights', label: 'Air Travel', kgCO2e: categories.flights },
    { category: 'food', label: 'Diet & Food', kgCO2e: categories.food },
    { category: 'waste', label: 'Solid Waste', kgCO2e: categories.waste },
  ];

  items.sort((a, b) => b.kgCO2e - a.kgCO2e);

  return items.map((item) => {
    const pct = total > 0 ? Math.round((item.kgCO2e / total) * 100) : 0;
    let explanation = '';
    switch (item.category) {
      case 'transport':
        explanation = item.kgCO2e > 100
          ? 'Personal vehicle mileage is your primary emission source. Modal shift or route optimization will deliver highest yield.'
          : 'Low vehicle footprint thanks to moderate transit / efficient vehicle habits.';
        break;
      case 'electricity':
        explanation = item.kgCO2e > 70
          ? 'Grid electricity consumption without high renewable offset drives notable monthly emissions.'
          : 'Electricity footprint is well managed through efficiency or renewable offsets.';
        break;
      case 'flights':
        explanation = item.kgCO2e > 100
          ? 'Aviation has intense radiative forcing. Even a single long-haul or multiple short flights dominate monthly totals.'
          : 'Minimal air travel has kept aviation emissions near zero.';
        break;
      case 'food':
        explanation = item.kgCO2e > 120
          ? 'High-impact animal protein and food waste inflate agricultural supply chain emissions.'
          : 'Plant-forward diet and conscious food purchasing keep agricultural footprint low.';
        break;
      case 'waste':
        explanation = item.kgCO2e > 15
          ? 'Landfill methane footprint can be mitigated with aggressive recycling and organic composting.'
          : 'Excellent diversion rate with recycling and composting minimizing landfill footprint.';
        break;
    }

    return {
      category: item.category,
      label: item.label,
      kgCO2e: item.kgCO2e,
      percentage: pct,
      explanation,
      shapScore: Math.round((item.kgCO2e / (total || 1)) * 100) / 100,
    };
  });
}

export function predictFootprintMLClient(input: FootprintInput, categoryEmissions: CategoryEmissions): MLPrediction {
  const total = calculateTotalEmission(categoryEmissions);
  
  let vehicleFactor = 1.0;
  if (input.transport.vehicleType === 'diesel') vehicleFactor = 0.89;
  if (input.transport.vehicleType === 'hybrid') vehicleFactor = 0.55;
  if (input.transport.vehicleType === 'ev') vehicleFactor = 0.23;
  if (input.transport.vehicleType === 'none') vehicleFactor = 0.05;

  let dietIndex = 3;
  if (input.food.dietType === 'vegan') dietIndex = 1;
  else if (input.food.dietType === 'vegetarian') dietIndex = 2;
  else if (input.food.dietType === 'pescatarian') dietIndex = 2.5;
  else if (input.food.dietType === 'medium_meat') dietIndex = 3.5;
  else if (input.food.dietType === 'heavy_meat') dietIndex = 5;

  let wasteIndex = 2;
  if (input.food.foodWasteFrequency === 'rarely') wasteIndex = 1;
  else if (input.food.foodWasteFrequency === 'often') wasteIndex = 3;

  const rawRegression =
    (input.electricity.kwhPerMonth * 0.417 * (1 - input.electricity.greenEnergyPct / 100)) +
    (input.transport.monthlyKm * 0.192 * vehicleFactor) +
    ((input.flights.shortHaulCount || 0) * 120 + (input.flights.mediumHaulCount || 0) * 380 + (input.flights.longHaulCount || 0) * 1100) +
    (dietIndex * 48 * (1 + (wasteIndex - 1) * 0.15)) +
    (input.waste.monthlyWasteKg * 0.52 * (1 - (input.waste.recyclingPct / 100) * 0.65) * (input.waste.composting ? 0.78 : 1.0));

  const predictedMonthlyCO2e = Math.round((0.85 * total + 0.15 * rawRegression) * 10) / 10;

  let classification: FootprintLevel = 'Moderate';
  if (predictedMonthlyCO2e < 180) {
    classification = 'Low';
  } else if (predictedMonthlyCO2e > 400) {
    classification = 'High';
  }

  const variance = Math.abs(total - rawRegression) / (total || 1);
  const confidenceScore = Math.max(0.82, Math.min(0.98, Math.round((1 - variance * 0.5) * 100) / 100));
  const benchmarkDiffPct = Math.round(((predictedMonthlyCO2e - 380) / 380) * 100);

  const featureAttribution = [
    {
      feature: 'Vehicle Distance & Fuel Type',
      weight: Math.round((categoryEmissions.transport / (total || 1)) * 100),
      impact: (categoryEmissions.transport > 100 ? 'increasing' : 'neutral') as 'increasing' | 'decreasing' | 'neutral',
    },
    {
      feature: 'Electricity Consumption & Renewables',
      weight: Math.round((categoryEmissions.electricity / (total || 1)) * 100),
      impact: (categoryEmissions.electricity > 70 ? 'increasing' : 'neutral') as 'increasing' | 'decreasing' | 'neutral',
    },
    {
      feature: 'Aviation & Radiative Forcing',
      weight: Math.round((categoryEmissions.flights / (total || 1)) * 100),
      impact: (categoryEmissions.flights > 80 ? 'increasing' : 'neutral') as 'increasing' | 'decreasing' | 'neutral',
    },
    {
      feature: 'Dietary Protein Selection',
      weight: Math.round((categoryEmissions.food / (total || 1)) * 100),
      impact: (categoryEmissions.food > 110 ? 'increasing' : 'neutral') as 'increasing' | 'decreasing' | 'neutral',
    },
    {
      feature: 'Municipal Waste & Diversion Rate',
      weight: Math.round((categoryEmissions.waste / (total || 1)) * 100),
      impact: (categoryEmissions.waste > 15 ? 'increasing' : 'neutral') as 'increasing' | 'decreasing' | 'neutral',
    },
  ];

  return {
    predictedMonthlyCO2e,
    confidenceScore,
    classification,
    benchmarkDiffPct,
    featureAttribution,
  };
}
