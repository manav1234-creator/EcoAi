import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar.js';
import { LandingPage } from './pages/LandingPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { AssessmentPage } from './pages/AssessmentPage.js';
import { AssistantPage } from './pages/AssistantPage.js';
import { RecommendationsPage } from './pages/RecommendationsPage.js';
import { HistoryPage } from './pages/HistoryPage.js';
import { MLNotebookPage } from './pages/MLNotebookPage.js';
import { AuthModal } from './components/AuthModal.js';
import { ReportModal } from './components/ReportModal.js';
import { DashboardData, UserProfile } from './types.js';
import { api } from './services/api.js';
import { Loader2, Leaf, ShieldCheck, Heart } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('landing');
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboard();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handlePersonaSwitched = (user: UserProfile) => {
    fetchDashboard();
    if (currentView === 'landing') {
      setCurrentView('dashboard');
    }
  };

  const handleAssessmentCompleted = async () => {
    await fetchDashboard();
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentUser={dashboardData?.user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onPersonaSwitched={handlePersonaSwitched}
      />

      {/* Main View Body */}
      <main className="flex-1">
        {loading && !dashboardData ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            <p className="text-sm font-medium">Loading EcoAI Sustainability Engine...</p>
          </div>
        ) : (
          <>
            {currentView === 'landing' && (
              <LandingPage
                onStartAssessment={() => setCurrentView('assessment')}
                onExploreDashboard={() => setCurrentView('dashboard')}
                onOpenAuth={() => setAuthModalOpen(true)}
              />
            )}

            {currentView === 'dashboard' && dashboardData && (
              <DashboardPage
                data={dashboardData}
                onNavigate={(view) => setCurrentView(view)}
                onOpenReport={() => setReportModalOpen(true)}
                onRefresh={fetchDashboard}
              />
            )}

            {currentView === 'assessment' && (
              <AssessmentPage
                onAssessmentCompleted={handleAssessmentCompleted}
                initialData={dashboardData?.latestAssessment?.inputData}
              />
            )}

            {currentView === 'assistant' && dashboardData && (
              <AssistantPage
                dashboardData={dashboardData}
                onNavigateToPlan={() => setCurrentView('recommendations')}
              />
            )}

            {currentView === 'recommendations' && dashboardData && (
              <RecommendationsPage
                dashboardData={dashboardData}
                onRefreshData={fetchDashboard}
              />
            )}

            {currentView === 'history' && dashboardData && (
              <HistoryPage
                dashboardData={dashboardData}
                onRefreshData={fetchDashboard}
                onNavigateToAssessment={() => setCurrentView('assessment')}
              />
            )}

            {currentView === 'ml-explorer' && <MLNotebookPage />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <Leaf className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-slate-800">EcoAI Sustainability Intelligence</span>
            <span>&bull; Powered by Google Gemini &amp; ML Ensemble</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView('ml-explorer')}
              className="hover:text-emerald-600 transition cursor-pointer"
            >
              ML Architecture
            </button>
            <button
              onClick={() => setCurrentView('assessment')}
              className="hover:text-emerald-600 transition cursor-pointer"
            >
              Assessment Calculator
            </button>
            <button
              onClick={() => {
                if (dashboardData) setReportModalOpen(true);
                else setCurrentView('dashboard');
              }}
              className="hover:text-emerald-600 transition cursor-pointer"
            >
              Audit Report
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(user) => {
          handlePersonaSwitched(user);
        }}
      />

      {dashboardData && (
        <ReportModal
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          dashboardData={dashboardData}
        />
      )}
    </div>
  );
}
