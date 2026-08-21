import React from 'react';
import {
  Leaf,
  LayoutDashboard,
  Calculator,
  Bot,
  Sparkles,
  Target,
  FileText,
  BrainCircuit,
  User as UserIcon,
  ChevronDown,
} from 'lucide-react';
import { User } from '../types.js';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  currentUser?: User | null;
  onOpenAuth: () => void;
  onPersonaSwitched: (user: User) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  currentUser,
  onOpenAuth,
  onPersonaSwitched,
}) => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'assessment', label: 'Assessment', icon: Calculator },
    { id: 'assistant', label: 'AI Advisor', icon: Bot },
    { id: 'recommendations', label: 'Actions & Plan', icon: Sparkles },
    { id: 'history', label: 'Goals & Logs', icon: Target },
    { id: 'ml-explorer', label: 'ML Studio', icon: BrainCircuit },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand */}
          <button
            id="nav-brand-btn"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 group text-left cursor-pointer transition focus:outline-none"
          >
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
              <div className="w-5 h-5 bg-white rounded-md flex items-center justify-center">
                <Leaf className="w-3.5 h-3.5 text-indigo-600" />
              </div>
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-1">
                Eco<span className="text-indigo-600">AI</span>
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 -mt-0.5">
                Sustainability Intelligence
              </span>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* User / Persona Switcher */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="relative">
                <button
                  id="user-menu-btn"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 pl-2.5 pr-3.5 py-2 rounded-full bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition cursor-pointer text-sm"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                    {currentUser.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-slate-900 leading-tight">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Eco Score 76</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-3xl shadow-xl py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-5 py-3 border-b border-slate-100">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 truncate mt-0.5">{currentUser.name}</p>
                      <p className="text-xs text-indigo-600 truncate">{currentUser.email}</p>
                    </div>

                    <div className="px-3 py-2">
                      <p className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Demo Profiles
                      </p>
                      <button
                        id="switch-persona-student"
                        onClick={() => {
                          onPersonaSwitched({
                            id: 'demo-maya-lin',
                            name: 'Maya Lin',
                            email: 'maya.lin@university.edu',
                            location: 'Seattle, WA',
                            householdSize: 1,
                            dietPreference: 'pescatarian',
                            vehicleType: 'ev',
                            createdAt: '2026-01-10T00:00:00.000Z',
                          });
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-slate-50 text-slate-700 flex items-center justify-between transition cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">Maya Lin</p>
                          <p className="text-[11px] text-slate-500">Student &amp; Eco-Pioneer (182 kg)</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">Score 76</span>
                      </button>

                      <button
                        id="switch-persona-suburban"
                        onClick={() => {
                          onPersonaSwitched({
                            id: 'demo-david-brooks',
                            name: 'David Brooks',
                            email: 'david.brooks@commuter.com',
                            location: 'Houston, TX',
                            householdSize: 4,
                            dietPreference: 'heavy_meat',
                            vehicleType: 'gasoline',
                            createdAt: '2026-01-15T00:00:00.000Z',
                          });
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-slate-50 text-slate-700 flex items-center justify-between transition cursor-pointer mt-1"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">David Brooks</p>
                          <p className="text-[11px] text-slate-500">Suburban Commuter (590 kg)</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px]">Score 38</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 mt-2 pt-2 px-3">
                      <button
                        id="signout-btn"
                        onClick={() => {
                          onOpenAuth();
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center gap-2 transition cursor-pointer"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                        Switch / Register New Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="login-modal-btn"
                onClick={onOpenAuth}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/25 transition cursor-pointer"
              >
                Sign In / Demo
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div className="lg:hidden flex items-center justify-between overflow-x-auto py-2.5 border-t border-slate-200 text-xs no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                  isActive ? 'text-indigo-600 font-bold bg-indigo-50' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
