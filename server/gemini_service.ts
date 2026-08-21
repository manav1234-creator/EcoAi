import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import {
  FootprintAssessment,
  Recommendation,
  ActionPlan,
  User,
  ChatMessage,
} from '../src/types.js';

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

/**
 * Resilient helper that attempts inference across supported models
 * with automatic retries on transient capacity/demand (503/429) errors.
 */
async function generateWithModelFallback(
  client: GoogleGenAI,
  prompt: string,
  baseConfig: any = {}
): Promise<{ text: string } | null> {
  const modelCandidates = ['gemini-3.7-flash', 'gemini-3.1-flash-lite'];

  for (const model of modelCandidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const config = { ...baseConfig };
        // Apply low thinking level on 3.7 to reduce latency and token demand
        if (model === 'gemini-3.7-flash') {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        }

        const response = await client.models.generateContent({
          model,
          contents: prompt,
          config,
        });

        if (response && response.text) {
          return { text: response.text };
        }
      } catch (err: any) {
        const isDemandSpike =
          err?.status === 'UNAVAILABLE' ||
          err?.code === 503 ||
          err?.status === 503 ||
          err?.status === 429 ||
          (typeof err?.message === 'string' &&
            (err.message.includes('503') ||
              err.message.includes('demand') ||
              err.message.includes('UNAVAILABLE') ||
              err.message.includes('quota')));

        if (isDemandSpike && attempt < 2) {
          // Brief exponential backoff
          await new Promise((resolve) => setTimeout(resolve, 350 * attempt));
          continue;
        }
        // Try next fallback model
        break;
      }
    }
  }

  return null;
}

export async function chatWithSustainabilityAI(
  userMessage: string,
  history: ChatMessage[],
  context: {
    user: User;
    latestAssessment: FootprintAssessment | null;
    goalTitle?: string;
  }
): Promise<{ text: string; suggestedFollowUps: string[] }> {
  const client = getGeminiClient();

  const assessmentSummary = context.latestAssessment
    ? `
User Total Monthly Carbon Footprint: ${context.latestAssessment.totalKgCO2e} kg CO2e
Eco Score: ${context.latestAssessment.ecoScore}/100 (Level: ${context.latestAssessment.classification})
Category Breakdown:
- Transportation: ${context.latestAssessment.categoryEmissions.transport} kg CO2e
- Home Electricity: ${context.latestAssessment.categoryEmissions.electricity} kg CO2e
- Flights: ${context.latestAssessment.categoryEmissions.flights} kg CO2e
- Diet & Food: ${context.latestAssessment.categoryEmissions.food} kg CO2e
- Solid Waste: ${context.latestAssessment.categoryEmissions.waste} kg CO2e
Top Emitting Factor: ${context.latestAssessment.topContributors[0]?.label || 'Transportation'} (${context.latestAssessment.topContributors[0]?.percentage || 0}%)
Active Goal: ${context.goalTitle || 'Reduce overall carbon footprint by 20%'}
`
    : 'No carbon assessment has been submitted yet by this user.';

  const systemInstruction = `You are EcoAI, a world-class Sustainability Intelligence & Carbon Strategy Assistant.
You provide encouraging, scientifically grounded, highly actionable, and empathetic guidance to individuals wanting to lower their environmental impact.
Always use the user's specific footprint metrics provided in the context to ground your explanations.
Avoid generic fluff. Provide realistic numbers, specific habits, and clear trade-offs.
Keep answers concise, well-structured with clear bullet points where helpful.
Also output 2-3 logical short follow-up questions the user might want to ask next.`;

  if (client) {
    try {
      const formattedHistory = history
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n\n');

      const prompt = `Context Information:\n${assessmentSummary}\n\nRecent Conversation:\n${formattedHistory}\n\nUser Question: ${userMessage}\n\nPlease provide your helpful expert response. At the very end, provide exactly 2 or 3 suggested follow-up questions formatted as:
FOLLOW_UPS:
- Question 1
- Question 2
- Question 3`;

      const result = await generateWithModelFallback(client, prompt, {
        systemInstruction,
        temperature: 0.7,
      });

      if (result && result.text) {
        const fullText = result.text;
        const followUpSplit = fullText.split('FOLLOW_UPS:');
        const text = (followUpSplit[0] || '').trim();
        const followUps = followUpSplit[1]
          ? followUpSplit[1]
              .split('\n')
              .map((s) => s.replace(/^[-*•\d.]\s*/, '').trim())
              .filter((s) => s.length > 5)
              .slice(0, 3)
          : [
              'How can I reduce my transportation emissions faster?',
              'What are easy high-impact changes for my electricity use?',
              'Can you build me a custom 7-day sustainability routine?',
            ];

        return {
          text:
            text ||
            "I've analyzed your sustainability metrics. How can I help you take action today?",
          suggestedFollowUps: followUps,
        };
      }
    } catch {
      // Quiet fallback
    }
  }

  // Domain-specific intelligent fallback
  return getFallbackChatResponse(userMessage, context.latestAssessment);
}

function getFallbackChatResponse(
  message: string,
  assessment: FootprintAssessment | null
): { text: string; suggestedFollowUps: string[] } {
  const lower = message.toLowerCase();
  const total = assessment ? assessment.totalKgCO2e : 214;
  const top = assessment?.topContributors[0]?.label || 'Transportation';

  if (lower.includes('plan') || lower.includes('7-day') || lower.includes('schedule')) {
    return {
      text: `Here is a high-impact 7-day reduction plan customized to your ${top} and electricity profile:

• **Day 1 (Audit)**: Identify daily motorized trips under 3 km that can be walked or cycled.
• **Day 2 (Energy)**: Adjust thermostat by 1°C and switch unused phantom electronics off at the strip (~8 kg CO2e/mo saved).
• **Day 3 (Transit Shift)**: Replace one single-occupant car trip with public transit or carpooling.
• **Day 4 (Plant-Forward)**: Prepare two completely plant-based meals today (avoids ~4.2 kg CO2e).
• **Day 5 (Waste Diversion)**: Set up a dedicated organic compost/food waste bin to divert methane.
• **Day 6 (Cold Wash)**: Switch laundry cycle to cold water (30°C) and air-dry laundry.
• **Day 7 (Review)**: Re-calculate your footprint in EcoAI to log your verified progress.`,
      suggestedFollowUps: [
        'How much CO2e does switching to cold wash actually save?',
        'What are the best food swaps for lowering my carbon footprint?',
        'How does my score compare to national benchmarks?',
      ],
    };
  }

  if (lower.includes('transport') || lower.includes('car') || lower.includes('driving')) {
    return {
      text: `Your transportation currently accounts for ${assessment?.categoryEmissions.transport || 103} kg CO2e/month. 

Key strategies to cut this by 30-50%:
1. **Combine Errands ("Trip Chaining")**: Cold engine starts consume up to 40% more fuel during the first 5 minutes.
2. **Transit & Active Mobility**: Replacing just 2 commuting days per week with public transit saves ~32 kg CO2e monthly.
3. **Smooth Acceleration & Tire Pressure**: Keeping tires at nominal PSI improves fuel economy by 3-4%.`,
      suggestedFollowUps: [
        'How much carbon does an Electric Vehicle save in my region?',
        'What is the emission factor for trains vs flights?',
        'Can I set a transportation reduction goal?',
      ],
    };
  }

  if (lower.includes('electricity') || lower.includes('energy') || lower.includes('power')) {
    return {
      text: `Your home electricity footprint is ${assessment?.categoryEmissions.electricity || 58} kg CO2e/month.

**Highest ROI Energy Reductions:**
• **Opt into Green Tariff**: Many utilities offer 100% renewable opt-ins for just $2-5/month, immediately dropping electricity emissions by 80-100%.
• **Smart Power Strips**: Phantom loads account for 5-10% of residential energy draw.
• **LED & Temperature Optimization**: Setting your cooling to 24°C (75°F) or heating to 20°C (68°F) reduces HVAC load by ~7% per degree.`,
      suggestedFollowUps: [
        'How do I switch my utility provider to 100% clean energy?',
        'What appliances consume the most electricity at home?',
        'How is Eco Score calculated?',
      ],
    };
  }

  return {
    text: `Based on your latest assessment, your total footprint is **${total} kg CO2e/month**, giving you an **Eco Score of ${assessment?.ecoScore || 76}/100**.

Your largest single emission driver is **${top}**, representing **${assessment?.topContributors[0]?.percentage || 48}%** of your total footprint.

Focusing initial efforts on ${top.toLowerCase()} and switching to renewable electricity will provide the largest quantitative carbon reductions with the lowest lifestyle friction.`,
    suggestedFollowUps: [
      'What are my top 3 quickest carbon reductions?',
      'Generate a 7-day sustainability plan for me',
      'Explain how my ML prediction was calculated',
    ],
  };
}

export async function generateAIRecommendations(
  assessment: FootprintAssessment,
  user: User
): Promise<Recommendation[]> {
  const client = getGeminiClient();

  if (client) {
    try {
      const prompt = `Generate 5 highly tailored, realistic personal carbon reduction recommendations for ${user.name || 'User'}.
User Footprint Data:
Total: ${assessment.totalKgCO2e} kg CO2e / month
Breakdown:
- Transportation: ${assessment.categoryEmissions.transport} kg CO2e
- Home Electricity: ${assessment.categoryEmissions.electricity} kg CO2e
- Flights: ${assessment.categoryEmissions.flights} kg CO2e
- Diet: ${assessment.categoryEmissions.food} kg CO2e
- Waste: ${assessment.categoryEmissions.waste} kg CO2e
Top Driver: ${assessment.topContributors[0]?.label} (${assessment.topContributors[0]?.percentage}%)

Format the output strictly as a JSON array of objects with:
- title: string
- category: one of ["transport", "electricity", "flights", "food", "waste", "lifestyle"]
- priority: one of ["HIGH", "MEDIUM", "LOW"]
- description: string (concise explanation of why this matters)
- actionableStep: string (exact practical action the user should take)
- estimatedMonthlySavingKg: number (realistic kg CO2e saved per month, between 5 and 60)
- difficulty: one of ["Easy", "Moderate", "Challenging"]`;

      const result = await generateWithModelFallback(client, prompt, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              category: { type: Type.STRING },
              priority: { type: Type.STRING },
              description: { type: Type.STRING },
              actionableStep: { type: Type.STRING },
              estimatedMonthlySavingKg: { type: Type.NUMBER },
              difficulty: { type: Type.STRING },
            },
            required: [
              'title',
              'category',
              'priority',
              'description',
              'actionableStep',
              'estimatedMonthlySavingKg',
              'difficulty',
            ],
          },
        },
      });

      if (result && result.text) {
        const parsed = JSON.parse(result.text.trim());
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => ({
            id: `rec-ai-${Date.now()}-${idx}`,
            userId: user.id,
            title: item.title,
            category: item.category as any,
            priority: item.priority as any,
            description: item.description,
            actionableStep: item.actionableStep,
            estimatedMonthlySavingKg: Math.round(item.estimatedMonthlySavingKg),
            difficulty: item.difficulty as any,
            completed: false,
            createdAt: new Date().toISOString(),
          }));
        }
      }
    } catch {
      // Quiet fallback
    }
  }

  // Fallback high-impact recommendations calibrated to the user's top categories
  const recs: Recommendation[] = [
    {
      id: `rec-${Date.now()}-1`,
      userId: user.id,
      title: 'Shift 2 Weekly Commutes to Transit or Cycling',
      category: 'transport',
      priority: assessment.categoryEmissions.transport > 80 ? 'HIGH' : 'MEDIUM',
      description: 'Single-occupant passenger vehicle travel is your primary emission source.',
      actionableStep:
        'Choose subway, train, or cycling on Tuesdays & Thursdays to reduce weekly fuel burn.',
      estimatedMonthlySavingKg: 34,
      difficulty: 'Moderate',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: `rec-${Date.now()}-2`,
      userId: user.id,
      title: 'Opt-in to 100% Clean Electricity Grid Tariff',
      category: 'electricity',
      priority: assessment.input.electricity.greenEnergyPct < 50 ? 'HIGH' : 'LOW',
      description:
        'Switching provider supply to certified wind/solar eliminates residential grid emissions.',
      actionableStep:
        'Check your electricity utility portal and enroll in their green renewable power option.',
      estimatedMonthlySavingKg: 42,
      difficulty: 'Easy',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: `rec-${Date.now()}-3`,
      userId: user.id,
      title: 'Adopt 2 Plant-Based Days per Week',
      category: 'food',
      priority: assessment.input.food.dietType === 'heavy_meat' ? 'HIGH' : 'MEDIUM',
      description: 'Ruminant meat has high supply chain and methane emissions per calorie.',
      actionableStep:
        'Replace red meat with nutrient-dense legumes, tofu, or grains on Mondays & Wednesdays.',
      estimatedMonthlySavingKg: 22,
      difficulty: 'Easy',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: `rec-${Date.now()}-4`,
      userId: user.id,
      title: 'Divert Food Waste with Home Organic Composting',
      category: 'waste',
      priority: !assessment.input.waste.composting ? 'MEDIUM' : 'LOW',
      description: 'Organic matter trapped in landfills decomposes anaerobically into potent methane.',
      actionableStep:
        'Use a municipal green bin or countertop compost bin for all vegetable scraps and coffee grounds.',
      estimatedMonthlySavingKg: 8,
      difficulty: 'Easy',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: `rec-${Date.now()}-5`,
      userId: user.id,
      title: 'Eliminate Phantom Standby Appliance Draw',
      category: 'electricity',
      priority: 'LOW',
      description:
        'Idling home entertainment systems and chargers silently consume baseline energy 24/7.',
      actionableStep:
        'Plug television, consoles, and desktop peripherals into a smart switchable master power strip.',
      estimatedMonthlySavingKg: 12,
      difficulty: 'Easy',
      completed: false,
      createdAt: new Date().toISOString(),
    },
  ];

  return recs;
}

export async function generateAIActionPlan(
  assessment: FootprintAssessment,
  user: User
): Promise<ActionPlan> {
  const top = assessment.topContributors[0]?.label || 'Transportation';
  const planDays = [
    {
      dayNumber: 1,
      title: 'Micro-Mobility Audit',
      focusCategory: 'transport' as any,
      task: 'Map out your routine errands. Identify all trips under 3 km that can be replaced by walking or cycling.',
      tip: 'Walking trips under 2 km take only 15-20 minutes and burn zero fossil fuels.',
      impactPotential: 'Save ~4.5 kg CO2e / week',
    },
    {
      dayNumber: 2,
      title: 'Home Vampire Power Sweep',
      focusCategory: 'electricity' as any,
      task: 'Unplug idle chargers, set your TV/display to eco standby, and lower water heater temperature to 50°C (120°F).',
      tip: 'Water heaters and idle electronics make up ~18% of residential utility bills.',
      impactPotential: 'Save ~8.0 kg CO2e / month',
    },
    {
      dayNumber: 3,
      title: 'Plant-Protein Meal Prep',
      focusCategory: 'food' as any,
      task: 'Cook a batch of hearty lentil chili or chickpea curry for lunch instead of purchasing deli meats.',
      tip: 'Legumes produce 90% fewer greenhouse emissions per gram of protein than beef.',
      impactPotential: 'Save ~3.2 kg CO2e / meal',
    },
    {
      dayNumber: 4,
      title: 'Multi-Modal Commute Trial',
      focusCategory: 'transport' as any,
      task: 'Leave the personal car parked today. Take the bus, train, or carpool with a colleague.',
      tip: 'Use transit time productively for reading or listening to your favorite podcast.',
      impactPotential: 'Save ~6.8 kg CO2e / day',
    },
    {
      dayNumber: 5,
      title: 'Zero Food Waste Refrigerator Reset',
      focusCategory: 'food' as any,
      task: 'Audit produce crisper drawers and prepare an "eat-first" stir-fry or soup before groceries expire.',
      tip: 'The average household throws away 25% of purchased produce untouched.',
      impactPotential: 'Save ~5.0 kg CO2e / week',
    },
    {
      dayNumber: 6,
      title: 'Cold-Water Laundry Shift',
      focusCategory: 'habits' as any,
      task: 'Wash all laundry loads using cold water cycle (30°C / 85°F) and air-dry heavy garments.',
      tip: '90% of a washing machine energy goes entirely into heating the water.',
      impactPotential: 'Save ~2.5 kg CO2e / load',
    },
    {
      dayNumber: 7,
      title: 'EcoAI Progress Re-assessment',
      focusCategory: 'habits' as any,
      task: 'Log back into your EcoAI dashboard, record your behavioral shifts, and inspect your improved Eco Score.',
      tip: 'Consistent weekly awareness builds permanent compounding sustainability habits.',
      impactPotential: 'Up to +6 Eco Score points',
    },
  ];

  return {
    id: `plan-${Date.now()}`,
    userId: user.id,
    generatedAt: new Date().toISOString(),
    targetSavingsKg: Math.round(assessment.totalKgCO2e * 0.2),
    focusSummary: `Targeting a 20% reduction (~${Math.round(assessment.totalKgCO2e * 0.2)} kg CO2e) with primary focus on ${top} and Residential Energy.`,
    days: planDays,
  };
}

