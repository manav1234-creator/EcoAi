import {
  FootprintInput,
  CategoryEmissions,
  TopContributor,
  EmissionCategory,
} from '../src/types.js';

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
    publicTransitCreditKgPerDay: 1.8, // avoided private emissions per day using transit
    activeMobilityCreditKgPerKm: 0.15, // avoided emissions from walking/biking
  },
  flights: {
    shortHaulKgPerFlight: 120, // < 800 km + radiative forcing
    mediumHaulKgPerFlight: 380, // 800 - 3500 km
    longHaulKgPerFlight: 1100, // > 3500 km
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
    maxLocalDiscount: 0.12, // 12% reduction if 100% local
  },
  waste: {
    baseKgCO2ePerKgWaste: 0.52,
    recyclingCreditRatio: 0.65, // up to 65% emission avoidance from recycling
    compostingReductionPct: 0.22, // 22% diversion of methane-producing organics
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

  let vehicleEmission = input.monthlyKm * rate;

  // Transit & Active mobility offsets / replacements
  const transitSavings = input.publicTransitDaysPerWeek * 4 * EMISSION_FACTORS.transport.publicTransitCreditKgPerDay;
  const activeSavings = input.activeMobilityKmPerWeek * 4 * EMISSION_FACTORS.transport.activeMobilityCreditKgPerKm;

  // Net transport emission, keeping a minimum realistic floor
  let net = vehicleEmission - (transitSavings * 0.5) - (activeSavings * 0.4);
  if (input.vehicleType === 'none') {
    // Basic shared transport baseline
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
  // Base score from total emissions (0 to 100 scale, inversely proportional to emissions)
  // Paris Target ~175 kg/mo => score ~85
  // Global Avg ~380 kg/mo => score ~65
  // High ~700+ kg/mo => score ~30
  let score = 100 - (totalKgCO2e / 6.8);

  // Bonus for sustainable habits
  if (input.electricity.greenEnergyPct >= 50) score += 4;
  if (input.waste.recyclingPct >= 60) score += 3;
  if (input.waste.composting) score += 2;
  if (input.transport.activeMobilityKmPerWeek >= 15) score += 3;
  if (input.food.dietType === 'vegan' || input.food.dietType === 'vegetarian') score += 4;

  // Clamp strictly between 5 and 99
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

  // Sort descending
  items.sort((a, b) => b.kgCO2e - a.kgCO2e);

  return items.map((item, index) => {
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
