import express, { Request, Response, Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './server/db.js';
import {
  calculateCategoryBreakdown,
  calculateTotalEmission,
  calculateEcoScore,
  identifyTopContributors,
  EMISSION_FACTORS,
} from './server/carbon_calculator.js';
import { predictFootprintML, getMLNotebookMetadata } from './server/ml_service.js';
import {
  chatWithSustainabilityAI,
  generateAIRecommendations,
  generateAIActionPlan,
} from './server/gemini_service.js';
import { FootprintAssessment, FootprintInput, SustainabilityGoal, User } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// CORS & Preflight middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Helper to extract user
const getAuthUser = (req: Request): User => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const userId = authHeader.replace('Bearer ', '').trim();
    const user = db.getUser(userId);
    if (user) return user;
  }
  // Default to demo user 1 if not provided or valid
  return db.getUser('demo-user-1')!;
};

const apiRouter = Router();

// -------------------------------------------------------------
// API Routes
// -------------------------------------------------------------

  // Health check
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'EcoAI Engine' });
  });

  // Auth: Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, location, goalPreference } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.json({ user: existing, token: existing.id });
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      location: location || 'Global',
      goalPreference: goalPreference || 'Reduce carbon footprint',
      createdAt: new Date().toISOString(),
    };

    db.createUser(newUser);
    res.status(201).json({ user: newUser, token: newUser.id });
  });

  // Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      // Auto-register for frictionless onboarding
      const newUser: User = {
        id: `user-${Date.now()}`,
        name: email.split('@')[0],
        email,
        createdAt: new Date().toISOString(),
      };
      db.createUser(newUser);
      return res.json({ user: newUser, token: newUser.id });
    }

    res.json({ user, token: user.id });
  });

  // Auth: Me
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    res.json({ user });
  });

  // Switch demo persona or seed preset
  app.post('/api/auth/demo-switch', (req: Request, res: Response) => {
    const { persona } = req.body;
    let userId = 'demo-user-1';

    if (persona === 'student') {
      userId = 'demo-user-1';
    } else if (persona === 'suburban') {
      // Check or create Suburban Family profile
      let suburbanUser = db.getUserByEmail('david.brooks@ecoai.org');
      if (!suburbanUser) {
        suburbanUser = {
          id: 'demo-user-suburban',
          name: 'David & Sarah Brooks',
          email: 'david.brooks@ecoai.org',
          location: 'Austin, TX',
          goalPreference: 'Cut household power and commuting bills',
          createdAt: '2026-04-01T00:00:00.000Z',
        };
        db.createUser(suburbanUser);

        // High footprint baseline
        const inputSuburban: FootprintInput = {
          electricity: { kwhPerMonth: 820, greenEnergyPct: 0 },
          transport: { vehicleType: 'gasoline', monthlyKm: 1400, publicTransitDaysPerWeek: 0, activeMobilityKmPerWeek: 2 },
          flights: { shortHaulCount: 2, mediumHaulCount: 1, longHaulCount: 0 },
          food: { dietType: 'heavy_meat', localFoodPct: 10, foodWasteFrequency: 'often' },
          waste: { monthlyWasteKg: 65, recyclingPct: 25, composting: false },
        };
        const cats = calculateCategoryBreakdown(inputSuburban);
        const total = calculateTotalEmission(cats);
        const score = calculateEcoScore(total, inputSuburban);

        db.addAssessment({
          id: 'assess-suburban-1',
          userId: suburbanUser.id,
          date: new Date().toISOString(),
          monthLabel: 'August 2026',
          input: inputSuburban,
          categoryEmissions: cats,
          totalKgCO2e: total,
          ecoScore: score,
          classification: 'High',
          topContributors: identifyTopContributors(cats),
          mlPrediction: predictFootprintML(inputSuburban, cats),
        });
      }
      userId = suburbanUser.id;
    }

    const user = db.getUser(userId) || db.getUser('demo-user-1')!;
    res.json({ user, token: user.id });
  });

  // Calculate footprint
  app.post('/api/footprint/calculate', (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      const input: FootprintInput = req.body;

      if (!input || !input.electricity || !input.transport || !input.food || !input.waste) {
        return res.status(400).json({ error: 'Incomplete footprint assessment input data.' });
      }

      const categoryEmissions = calculateCategoryBreakdown(input);
      const totalKgCO2e = calculateTotalEmission(categoryEmissions);
      const ecoScore = calculateEcoScore(totalKgCO2e, input);
      const topContributors = identifyTopContributors(categoryEmissions);
      const mlPrediction = predictFootprintML(input, categoryEmissions);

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

      db.addAssessment(assessment);

      res.status(201).json({
        assessment,
        message: 'Footprint assessment processed and saved successfully.',
      });
    } catch (err: any) {
      console.error('Footprint calculation error:', err);
      res.status(500).json({ error: 'Unable to calculate your footprint. Please check your inputs and try again.' });
    }
  });

  // Footprint history
  app.get('/api/footprint/history', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const history = db.getAssessments(user.id);
    res.json({ history });
  });

  // Footprint detail by ID
  app.get('/api/footprint/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const history = db.getAssessments(user.id);
    const item = history.find((a) => a.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Assessment not found.' });
    }
    res.json({ assessment: item });
  });

  // Delete footprint assessment
  app.delete('/api/footprint/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    db.deleteAssessment(user.id, req.params.id);
    res.json({ success: true, message: 'Assessment deleted.' });
  });

  // ML Sensitivity & Real-time Prediction
  app.post('/api/ml/predict', (req: Request, res: Response) => {
    try {
      const input: FootprintInput = req.body;
      const categoryEmissions = calculateCategoryBreakdown(input);
      const prediction = predictFootprintML(input, categoryEmissions);
      res.json({ prediction, categoryEmissions });
    } catch (err) {
      res.status(500).json({ error: 'ML inference failed.' });
    }
  });

  // ML Data Science Notebook metadata
  app.get('/api/ml/notebook', (req: Request, res: Response) => {
    const notebookData = getMLNotebookMetadata();
    res.json(notebookData);
  });

  // Dashboard Aggregated Endpoint
  app.get('/api/dashboard', async (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      const history = db.getAssessments(user.id);
      const latestAssessment = db.getLatestAssessment(user.id);
      const goals = db.getGoals(user.id);
      const activeGoal = goals.find((g) => g.status === 'in_progress') || goals[0] || null;
      let recommendations = db.getRecommendations(user.id);

      // Auto-generate recommendations if empty and assessment exists
      if (recommendations.length === 0 && latestAssessment) {
        recommendations = await generateAIRecommendations(latestAssessment, user);
        db.setRecommendations(user.id, recommendations);
      }

      let actionPlan = db.getActionPlan(user.id);
      if (!actionPlan && latestAssessment) {
        actionPlan = await generateAIActionPlan(latestAssessment, user);
        db.setActionPlan(user.id, actionPlan);
      }

      // Calculate monthly change percentage
      let monthlyChangePct = 0;
      if (history.length >= 2) {
        const curr = history[history.length - 1].totalKgCO2e;
        const prev = history[history.length - 2].totalKgCO2e;
        monthlyChangePct = Math.round(((curr - prev) / prev) * 100);
      }

      const totalKg = latestAssessment ? latestAssessment.totalKgCO2e : 0;
      const ecoScore = latestAssessment ? latestAssessment.ecoScore : 50;
      const treesOffsetEquivalent = Math.max(0, Math.round((600 - totalKg) / 21)); // 1 mature tree absorbs ~21 kg CO2e/year
      const carMilesAvoidedEquivalent = Math.max(0, Math.round((500 - totalKg) * 2.5));

      res.json({
        user,
        latestAssessment,
        history,
        activeGoal,
        goals,
        recommendations,
        actionPlan,
        metrics: {
          totalKgCO2e: totalKg,
          ecoScore,
          monthlyChangePct,
          goalProgressPct: activeGoal ? activeGoal.progressPct : 0,
          treesOffsetEquivalent,
          carMilesAvoidedEquivalent,
        },
      });
    } catch (err: any) {
      console.error('Dashboard endpoint error:', err);
      res.status(500).json({ error: 'Failed to load dashboard data.' });
    }
  });

  // AI Sustainability Assistant Chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message text is required.' });
      }

      const latestAssessment = db.getLatestAssessment(user.id);
      const activeGoal = db.getGoals(user.id).find((g) => g.status === 'in_progress');
      const history = db.getChatHistory(user.id);

      // Add user message to history
      const userMsg = {
        id: `msg-user-${Date.now()}`,
        role: 'user' as const,
        content: message,
        timestamp: new Date().toISOString(),
      };
      db.addChatMessage(user.id, userMsg);

      const aiResponse = await chatWithSustainabilityAI(message, history, {
        user,
        latestAssessment,
        goalTitle: activeGoal?.title,
      });

      const assistantMsg = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant' as const,
        content: aiResponse.text,
        timestamp: new Date().toISOString(),
        suggestedFollowUps: aiResponse.suggestedFollowUps,
      };
      db.addChatMessage(user.id, assistantMsg);

      res.json({
        reply: assistantMsg,
        suggestedFollowUps: aiResponse.suggestedFollowUps,
      });
    } catch (err: any) {
      console.error('AI chat route error:', err);
      res.status(500).json({ error: 'AI Assistant temporarily unavailable.' });
    }
  });

  // AI Recommendations refresh
  app.post('/api/ai/recommendations', async (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      const latestAssessment = db.getLatestAssessment(user.id);
      if (!latestAssessment) {
        return res.status(400).json({ error: 'Complete a carbon assessment first.' });
      }

      const recs = await generateAIRecommendations(latestAssessment, user);
      db.setRecommendations(user.id, recs);
      res.json({ recommendations: recs });
    } catch (err) {
      res.status(500).json({ error: 'Could not generate recommendations.' });
    }
  });

  // AI 7-Day Plan generate
  app.post('/api/ai/plan', async (req: Request, res: Response) => {
    try {
      const user = getAuthUser(req);
      const latestAssessment = db.getLatestAssessment(user.id);
      if (!latestAssessment) {
        return res.status(400).json({ error: 'Complete a carbon assessment first.' });
      }

      const plan = await generateAIActionPlan(latestAssessment, user);
      db.setActionPlan(user.id, plan);
      res.json({ plan });
    } catch (err) {
      res.status(500).json({ error: 'Could not generate 7-day action plan.' });
    }
  });

  // Goals CRUD
  app.get('/api/goals', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    res.json({ goals: db.getGoals(user.id) });
  });

  app.post('/api/goals', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const { title, targetReductionPct, targetDate, categoryFocus } = req.body;
    const latest = db.getLatestAssessment(user.id);
    const baseline = latest ? latest.totalKgCO2e : 250;

    const newGoal: SustainabilityGoal = {
      id: `goal-${Date.now()}`,
      userId: user.id,
      title: title || `Reduce carbon footprint by ${targetReductionPct || 20}%`,
      targetReductionPct: Number(targetReductionPct) || 20,
      targetDate: targetDate || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
      baselineKgCO2e: baseline,
      currentKgCO2e: baseline,
      progressPct: 0,
      status: 'in_progress',
      categoryFocus: categoryFocus || 'overall',
      createdAt: new Date().toISOString(),
    };

    db.addGoal(newGoal);
    res.status(201).json({ goal: newGoal });
  });

  app.put('/api/goals/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const updated = db.updateGoal(user.id, req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Goal not found.' });
    }
    res.json({ goal: updated });
  });

  app.delete('/api/goals/:id', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    db.deleteGoal(user.id, req.params.id);
    res.json({ success: true });
  });

  // Toggle recommendation completion
  app.put('/api/recommendations/:id/toggle', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const rec = db.toggleRecommendation(user.id, req.params.id);
    if (!rec) {
      return res.status(404).json({ error: 'Recommendation not found.' });
    }
    res.json({ recommendation: rec });
  });

  // Comprehensive Sustainability Report Data
  app.get('/api/report', (req: Request, res: Response) => {
    const user = getAuthUser(req);
    const latest = db.getLatestAssessment(user.id);
    const history = db.getAssessments(user.id);
    const goals = db.getGoals(user.id);
    const recommendations = db.getRecommendations(user.id);
    const actionPlan = db.getActionPlan(user.id);

    res.json({
      reportId: `RPT-${user.id.slice(-6).toUpperCase()}-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      user,
      assessment: latest,
      history,
      activeGoal: goals[0] || null,
      recommendations,
      actionPlan,
      methodologyNotes: {
        electricity: 'EPA eGRID 2024 regional baseline (0.417 kg CO2e / kWh) adjusted for green tariff percentage.',
        transport: 'EPA GHG standard factors for light-duty passenger vehicles (gasoline: 0.192 kg/km, EV: 0.045 kg/km).',
        flights: 'DEFRA/ICAO aviation passenger distance emissions with 1.9x radiative forcing multiplier.',
        food: 'Oxford Poore & Nemecek life cycle analysis (LCA) supply chain impact by dietary category.',
        waste: 'IPCC methane diversion and recycling displacement offsets.',
      },
    });
  });

// -------------------------------------------------------------
// Vite Middleware (Dev) / Static Serving (Production)
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EcoAI Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
  });
}

export { app };
export default app;
