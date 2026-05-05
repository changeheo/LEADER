/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Heart, 
  MessageCircle, 
  Wind, 
  ChevronRight, 
  RefreshCcw,
  Sparkles,
  AlertCircle,
  BarChart3,
  PieChart
} from 'lucide-react';
import { getLeadershipAdvice, getDailyAffirmation, getConsultationHistory, rateConsultation } from './lib/gemini.ts';

type View = 'dashboard' | 'checkin' | 'sanctuary' | 'zen' | 'analytics';

export interface Consultation {
  id: string;
  timestamp: string;
  issue: string;
  advice: string;
  category: '업무' | '관계' | '리더십' | '자기관리' | '기타';
  rating?: number;
}

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [affirmation, setAffirmation] = useState<string>('오늘도 당신은 최선을 다하고 있습니다.');
  const [isAffirmationLoading, setIsAffirmationLoading] = useState(false);
  const [history, setHistory] = useState<Consultation[]>([]);

  const fetchAffirmation = useCallback(async () => {
    setIsAffirmationLoading(true);
    try {
      const text = await getDailyAffirmation();
      setAffirmation(text || '오늘도 당신은 충분히 잘하고 있습니다.');
    } catch (error) {
      console.error(error);
    } finally {
      setIsAffirmationLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const data = await getConsultationHistory();
      setHistory(data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    fetchAffirmation();
    fetchHistory();
  }, [fetchAffirmation, fetchHistory]);

  return (
    <div className="min-h-screen atmosphere-gradient flex flex-col pb-24">
      {/* Header */}
      <header className="p-6 flex justify-between items-center bg-white/20 backdrop-blur-sm sticky top-0 z-10">
        <h1 className="text-xl font-serif font-bold text-[var(--color-oasis-800)]">리더의 오아시스</h1>
        <button 
          onClick={fetchAffirmation}
          disabled={isAffirmationLoading}
          className="p-2 hover:bg-white/40 rounded-full transition-colors disabled:opacity-50"
        >
          <RefreshCcw className={`w-5 h-5 ${isAffirmationLoading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Dashboard affirmation={affirmation} history={history} />
            </motion.div>
          )}
          {view === 'checkin' && (
            <motion.div key="checkin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <CheckIn />
            </motion.div>
          )}
          {view === 'sanctuary' && (
            <motion.div key="sanctuary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Sanctuary onConsulted={fetchHistory} />
            </motion.div>
          )}
          {view === 'zen' && (
            <motion.div key="zen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ZenSpace />
            </motion.div>
          )}
          {view === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Analytics history={history} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--color-oasis-900)] text-white px-6 py-4 rounded-full flex gap-6 sm:gap-10 shadow-2xl z-20">
        <NavButton icon={<Home />} label="홈" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
        <NavButton icon={<MessageCircle />} label="상담" active={view === 'sanctuary'} onClick={() => setView('sanctuary')} />
        <NavButton icon={<BarChart3 />} label="분석" active={view === 'analytics'} onClick={() => setView('analytics')} />
        <NavButton icon={<Heart />} label="진단" active={view === 'checkin'} onClick={() => setView('checkin')} />
        <NavButton icon={<Wind />} label="명상" active={view === 'zen'} onClick={() => setView('zen')} />
      </nav>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-white scale-110' : 'text-white/40 hover:text-white/70'}`}
    >
      {React.cloneElement(icon as React.ReactElement, { size: 20 })}
      <span className="text-[10px] uppercase tracking-widest font-medium">{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-white rounded-full" />}
    </button>
  );
}

// --- Components ---

function Dashboard({ affirmation, history }: { affirmation: string, history: Consultation[] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <section className="text-center py-12 px-4">
        <motion.div 
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="inline-block mb-4 p-3 bg-white/50 rounded-2xl shadow-sm"
        >
          <Sparkles className="text-amber-500" size={24} />
        </motion.div>
        <h2 className="text-3xl font-serif italic mb-6 leading-tight">"{affirmation}"</h2>
        <p className="text-xs text-[var(--color-oasis-800)]/60 font-medium tracking-[0.2em] uppercase">Today's Affirmation for the Leader</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-8 flex flex-col justify-between group hover:border-[var(--color-oasis-200)] transition-all">
          <div className="space-y-2">
            <h3 className="text-lg font-serif font-bold">마음의 에너지</h3>
            <p className="text-sm text-gray-500">조금만 더 자신을 돌봐주세요</p>
          </div>
          <div className="flex items-end justify-between mt-8">
            <span className="text-5xl font-mono">38%</span>
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: '38%' }}
                 className="h-full bg-rose-300" 
               />
            </div>
          </div>
        </div>
        
        <div className="glass-card p-8 flex flex-col justify-center bg-[var(--color-oasis-100)] border-none">
          <p className="text-xl font-serif italic text-gray-700 leading-relaxed">
            "리더이기 이전에, 당신은 충분히 소중한 존재입니다."
          </p>
        </div>
      </div>

      {history.length > 0 && (
        <section className="space-y-6">
          <h3 className="text-xl font-serif font-bold px-2">과거 상담 기록</h3>
          <div className="space-y-4">
            {history.slice(0, 3).map((item) => (
              <div key={item.id} className="glass-card p-6 bg-white/40">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-gray-400 font-mono">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    <span className="text-[9px] px-2 py-0.5 bg-rose-50 text-rose-500 rounded-full w-fit font-bold">
                      {item.category || '분류 미상'}
                    </span>
                  </div>
                  <MessageCircle size={14} className="text-rose-200" />
                </div>
                <p className="text-sm font-medium line-clamp-1 mb-2">"{item.issue}"</p>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed italic">
                  {item.advice}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}

function CheckIn() {
  const [step, setStep] = useState(0);
  const questions = [
    "오늘 아침, 문득 아무것도 하기 싫다는 생각이 드셨나요?",
    "팀원들의 질문이 평소보다 큰 짐처럼 느껴지시나요?",
    "일에 대한 열정보다는 '버틴다'는 느낌이 더 강하신가요?",
    "퇴근 후에도 업무 걱정에 가슴이 답답한 적이 있나요?",
    "내가 잘하고 있는지 끊임없이 의구심이 드시나요?"
  ];

  const [finished, setFinished] = useState(false);

  if (finished) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto text-center py-12 space-y-6">
        <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Heart className="text-rose-500 fill-rose-500" size={32} />
        </div>
        <h2 className="text-2xl font-serif font-bold">지금은 충전이 필요해요</h2>
        <p className="text-gray-600 leading-relaxed">
          당신의 마음 엔진이 많이 뜨거워져 있어요. <br/>
          아래 '마음 상담' 메뉴에서 AI 가이드와 이야기를 나눠보시겠어요?
        </p>
        <button onClick={() => setFinished(false)} className="text-sm underline underline-offset-4 opacity-40 hover:opacity-100 transition-opacity">다시 진단하기</button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-md mx-auto py-12"
    >
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-serif font-bold">번아웃 체크인</h2>
          <span className="text-sm font-mono">{step + 1} / {questions.length}</span>
        </div>
        <div className="w-full h-1 bg-gray-200 rounded-full">
          <motion.div 
            className="h-full bg-rose-300" 
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="space-y-8"
        >
          <p className="text-xl font-medium leading-relaxed font-serif">{questions[step]}</p>
          
          <div className="grid grid-cols-1 gap-3">
            {['거의 그렇지 않다', '가끔 그렇다', '자주 그렇다', '매일 느낀다'].map((answer, i) => (
              <button 
                key={i}
                onClick={() => {
                  if (step < questions.length - 1) setStep(step + 1);
                  else setFinished(true);
                }}
                className="w-full text-left p-5 glass-card bg-white/60 hover:bg-white hover:translate-x-2 transition-all flex justify-between items-center group"
              >
                <span>{answer}</span>
                <ChevronRight size={18} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

function Sanctuary({ onConsulted }: { onConsulted?: () => void }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentConsult, setCurrentConsult] = useState<Consultation | null>(null);
  const [rated, setRated] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    setCurrentConsult(null);
    setRated(false);
    try {
      const response = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issue: input }),
      });
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      setCurrentConsult(data);
      if (onConsulted) onConsulted();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRate = async (rating: number) => {
    if (!currentConsult) return;
    try {
      await rateConsultation(currentConsult.id, rating);
      setRated(true);
      if (onConsulted) onConsulted();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="max-w-2xl mx-auto h-full flex flex-col pt-4"
    >
      <div className="mb-6 flex items-start gap-4 p-5 bg-white/40 rounded-2xl border border-white/60 shadow-sm">
        <MessageCircle className="text-[var(--color-oasis-800)] mt-1 flex-shrink-0" size={20} />
        <div>
          <h3 className="font-bold text-[var(--color-oasis-900)] text-sm font-serif">마음 상담소</h3>
          <p className="text-xs text-gray-500 leading-relaxed mt-1">
            리더로서 지치고 공허한 마음을 여기에 쏟아부어 주세요. 당신의 고립된 마음을 AI 상담가가 따뜻하게 안아드릴게요. 
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-6 scroll-smooth pr-2">
        {currentConsult ? (
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="glass-card p-10 leading-[1.8] whitespace-pre-wrap font-serif text-lg bg-white/80 shadow-md border-rose-50"
            >
              <div className="text-xs text-rose-300 mb-6 uppercase tracking-widest font-sans font-medium">Dear Leader, To You</div>
              {currentConsult.advice}
              <div className="mt-8 pt-6 border-t border-rose-50 text-right">
                <span className="serif-italic text-sm text-gray-400">With Warmth, Oasis Guide</span>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex flex-col items-center gap-4 p-6 glass-card bg-rose-50/30 border-rose-100"
            >
              <p className="text-sm font-serif font-medium text-rose-800">이 상담이 당신의 마음에 닿았나요?</p>
              {rated ? (
                <p className="text-xs text-rose-500 font-bold">감사합니다. 당신의 피드백이 더 나은 오아시스를 만듭니다.</p>
              ) : (
                <div className="flex gap-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button 
                      key={star} 
                      onClick={() => handleRate(star)}
                      className="text-2xl hover:scale-125 transition-transform"
                    >
                      <Sparkles className="text-amber-400 hover:fill-amber-400" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center px-12 pb-20">
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
              <Heart size={48} className="mb-4 text-rose-200" />
            </motion.div>
            <p className="font-serif">당신의 마음을 들려주세요.<br/><span className="text-sm italic opacity-60">"혼자 견디기 너무 힘들어요", "다 그만두고 싶어요"</span></p>
          </div>
        )}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            >
              <RefreshCcw size={32} className="text-rose-200" />
            </motion.div>
            <span className="text-xs font-serif italic text-gray-400">당신을 위한 편지를 쓰는 중입니다...</span>
          </div>
        )}
      </div>

      <form onSubmit={handleAsk} className="relative mb-4">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="지금 마음 상태를 말씀해 주세요..."
          className="w-full p-6 pr-20 rounded-3xl bg-white/90 border border-white shadow-xl focus:outline-none focus:ring-4 focus:ring-rose-50 transition-all font-serif"
        />
        <button 
          type="submit"
          disabled={loading || !input.trim()}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-[var(--color-oasis-900)] text-white p-3 rounded-2xl hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg"
        >
          {loading ? <RefreshCcw className="animate-spin" /> : <ChevronRight />}
        </button>
      </form>
    </motion.div>
  );
}

function Analytics({ history }: { history: Consultation[] }) {
  const categories = ['업무', '관계', '리더십', '자기관리', '기타'];
  const data = categories.map(cat => ({
    name: cat,
    count: history.filter(h => h.category === cat).length
  }));

  const maxCount = Math.max(...data.map(d => d.count), 1);
  const mostStressful = data.reduce((prev, current) => (prev.count > current.count) ? prev : current, data[0]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto space-y-8 pb-12"
    >
      <header className="text-center space-y-2">
        <h2 className="text-2xl font-serif font-bold">마음 지도 분석</h2>
        <p className="text-sm text-gray-500 italic">내 스트레스가 어디에 머물고 있는지 확인합니다.</p>
      </header>

      {history.length === 0 ? (
        <div className="glass-card p-12 text-center opacity-30">
          <PieChart size={48} className="mx-auto mb-4" />
          <p className="font-serif italic">아직 분석할 상담 데이터가 없습니다.<br/>마음 상담소에서 이야기를 들려주세요.</p>
        </div>
      ) : (
        <>
          <div className="glass-card p-8 bg-rose-50/50 border-rose-100 flex items-center gap-6">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
               <AlertCircle className="text-rose-500" />
            </div>
            <div>
              <p className="text-xs text-rose-400 font-bold uppercase tracking-widest mb-1">가장 높은 스트레스 요인</p>
              <h3 className="text-xl font-serif font-bold">"{mostStressful.name === '기타' && mostStressful.count === 0 ? '표시되지 않음' : `${mostStressful.name}`}" 분야</h3>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                최근 상담 내용 중 {mostStressful.count}건이 이 분야에 집중되어 있습니다.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-serif font-bold px-2">스트레스 분포 일람</h3>
            <div className="space-y-4">
              {data.map((item) => (
                <div key={item.name} className="space-y-2">
                  <div className="flex justify-between items-end px-2">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-xs font-mono opacity-40">{Math.round((item.count / history.length) * 100)}% ({item.count}건)</span>
                  </div>
                  <div className="h-3 bg-white/40 rounded-full overflow-hidden border border-white/60">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.count / maxCount) * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full ${item.count === maxCount ? 'bg-rose-300' : 'bg-gray-300'}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 bg-indigo-50/30 border-indigo-100 italic text-sm text-indigo-900/70 leading-loose">
            * 이 데이터 분석은 리더가 현재 가장 불안해하는 영역을 가시화합니다. 
            해당 영역의 스트레스가 높을 때, 억지로 해결하려 하기보다 
            그 감정을 있는 그대로 인정하는 것부터 시작해 보세요.
          </div>
        </>
      )}
    </motion.div>
  );
}

function ZenSpace() {
  const [phase, setPhase] = useState<'breathe-in' | 'hold' | 'breathe-out'>('breathe-in');
  const [timer, setTimer] = useState(4);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          if (phase === 'breathe-in') { setPhase('hold'); return 7; }
          if (phase === 'hold') { setPhase('breathe-out'); return 8; }
          if (phase === 'breathe-out') { setPhase('breathe-in'); return 4; }
          return prev;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col items-center justify-center space-y-12 text-center"
    >
      <div className="relative">
        <motion.div 
          animate={{ 
            scale: phase === 'breathe-in' ? 1.5 : phase === 'breathe-out' ? 1 : 1.5,
          }}
          transition={{ duration: phase === 'hold' ? 0 : phase === 'breathe-in' ? 4 : 8, ease: "easeInOut" }}
          className="w-48 h-48 rounded-full bg-gradient-to-br from-indigo-100 to-amber-50 border border-white opacity-60 shadow-inner"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-mono opacity-50">{timer}</span>
        </div>
      </div>
      
      <div className="space-y-4">
        <h2 className="text-4xl font-serif italic text-[var(--color-oasis-900)]">
          {phase === 'breathe-in' && '숨을 들이마시세요'}
          {phase === 'hold' && '잠시 멈추세요'}
          {phase === 'breathe-out' && '천천히 내뱉으세요'}
        </h2>
        <p className="text-sm uppercase tracking-[0.3em] font-medium opacity-40">Box Breathing Practice</p>
      </div>

      <div className="max-w-xs text-[10px] text-gray-400 font-medium leading-loose">
        리더십의 책임감에서 잠시 벗어나 당신의 호흡에만 집중해 보세요. 
        세계 최고의 전문가들이 스트레스 상황에서 사용하는 훈련법입니다.
      </div>
    </motion.div>
  );
}
