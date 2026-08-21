import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Loader2,
} from 'lucide-react';
import { ChatMessage, DashboardData } from '../types.js';
import { api } from '../services/api.js';

interface AssistantPageProps {
  dashboardData: DashboardData;
  onNavigateToPlan: () => void;
}

export const AssistantPage: React.FC<AssistantPageProps> = ({
  dashboardData,
  onNavigateToPlan,
}) => {
  const { user, latestAssessment } = dashboardData;
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello ${user.name}! 🌿 I am your **EcoAI Sustainability Assistant**. 

I have analyzed your latest carbon assessment:
• **Total Footprint:** ${latestAssessment?.totalKgCO2e || 214} kg CO2e / month
• **Eco Score:** ${latestAssessment?.ecoScore || 76}/100 (${latestAssessment?.classification || 'Moderate'} Impact)
• **Top Contributing Source:** ${latestAssessment?.topContributors[0]?.label || 'Transportation'} (${latestAssessment?.topContributors[0]?.percentage || 48}%)

How can I help you optimize your carbon reduction strategy today?`,
      timestamp: new Date().toISOString(),
      suggestedFollowUps: [
        'How can I reduce my biggest emission source?',
        'Generate a personalized 7-day action routine',
        'What are easy high-impact swaps for electricity?',
        'How does my Eco Score compare to global benchmarks?',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (messageText?: string) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    setInput('');
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.sendChatMessage(textToSend);
      setMessages((prev) => [...prev, res.reply]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'I apologize, but I encountered a temporary connection error. Please try asking again.',
          timestamp: new Date().toISOString(),
          suggestedFollowUps: [
            'How can I reduce my transportation emissions?',
            'What is the Paris agreement monthly target?',
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-5rem)] flex flex-col">
      {/* Assistant Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 flex items-center gap-2 tracking-tight">
              EcoAI Sustainability Advisor
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                Context-Aware
              </span>
            </h1>
            <p className="text-xs text-slate-500">
              Grounded in your {latestAssessment?.monthLabel || 'latest'} lifestyle footprint ({latestAssessment?.totalKgCO2e || 214} kg CO2e)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-semibold">
            Eco Score: <strong className="text-slate-900">{latestAssessment?.ecoScore || 76}/100</strong>
          </span>
          <button
            onClick={() => onNavigateToPlan()}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-sm shadow-indigo-600/20 transition cursor-pointer"
          >
            View 7-Day Plan
          </button>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-xl rounded-3xl p-5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                  isUser
                    ? 'bg-slate-900 text-white rounded-br-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                }`}
              >
                <div className="whitespace-pre-line font-normal space-y-2">
                  {msg.content}
                </div>

                {/* Follow up suggestions */}
                {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && !isUser && (
                  <div className="mt-3.5 pt-3.5 border-t border-slate-100">
                    <p className="text-[11px] font-bold text-slate-500 mb-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-600" />
                      Suggested Next Questions:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestedFollowUps.map((prompt, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(prompt)}
                          className="text-left text-[11px] px-3 py-1.5 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 text-indigo-900 border border-indigo-100 font-semibold transition cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 items-center text-xs text-slate-500 bg-white border border-slate-200 rounded-2xl p-3.5 max-w-sm shadow-sm">
            <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
            <span>EcoAI is analyzing your metrics and formulating response...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="pt-2">
        <div className="relative flex items-center rounded-2xl bg-white border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 shadow-sm transition">
          <input
            id="assistant-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything (e.g., 'How can I save electricity?', 'Create an action plan')..."
            className="w-full pl-4 pr-12 py-3.5 text-xs sm:text-sm bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
          />
          <button
            id="assistant-send-btn"
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="absolute right-2.5 p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition cursor-pointer shadow-sm shadow-indigo-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-slate-400 text-center mt-2">
          EcoAI leverages Gemini AI and IPCC emission metrics to provide personalized recommendations.
        </p>
      </div>
    </div>
  );
};

