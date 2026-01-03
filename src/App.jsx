import React, { useState, useEffect, useRef } from 'react';
import { 
  Dumbbell, 
  History, 
  Home, 
  Play, 
  CheckCircle2, 
  Clock, 
  Youtube, 
  ChevronDown, 
  ChevronUp, 
  Save, 
  Calendar,
  MoreHorizontal,
  Volume2,
  X,
  Scale,
  CalendarDays,
  TrendingUp,
  Plus,
  Sparkles,
  Ruler,
  ListFilter,
  ArrowRight,
  Timer,
  Activity,
  Droplets,
  LogOut,
  LogIn, 
  User, 
  Lock, 
  UserPlus 
} from 'lucide-react';

// --- CONFIGURAÇÃO VISUAL ---
// Alterado para ocupar a tela toda
const THEME = {
  bg: 'bg-zinc-950',
  card: 'bg-zinc-900',
  text: 'text-zinc-100',
  textDim: 'text-zinc-400',
  accent: 'text-lime-400',
  accentBg: 'bg-lime-400',
  accentBorder: 'border-lime-400',
  accentHover: 'hover:bg-lime-500',
  success: 'text-green-500',
};

// STORAGE HELPER
const getStorageKey = (key, userId) => {
    if (!userId) return `gympro_${key}`; 
    return `gympro_${userId}_${key}`;
};

// Helper YouTube
const getYoutubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// Helper Duração
const parseDuration = (str) => {
    if (!str) return 60; 
    const lower = str.toLowerCase();
    const numbers = lower.match(/\d+/);
    if (!numbers) return 60;
    const val = parseInt(numbers[0]);
    if (lower.includes('min')) return val * 60;
    return val; 
};

// Padrões
const STANDARD_ABS = {
  name: "Abdômen (Livre ou Máquina)",
  defaultSets: 3,
  defaultReps: "15",
  link: "https://www.youtube.com/watch?si=TkNdXkq-K9NWEjth&v=xdmvae0tKdI&feature=youtu.be",
  type: "strength",
  notes: "Foco na contração."
};

const STANDARD_CARDIO_EXTRA = [
  { name: "Cardio Extra 1", defaultSets: 1, defaultReps: "10 min", type: "cardio", notes: "Intensidade moderada a alta" },
  { name: "Cardio Extra 2", defaultSets: 1, defaultReps: "10 min", type: "cardio", notes: "Intensidade moderada a alta" }
];

const STANDARD_STRETCHING = [
  { name: "Alongamento de Ombros", link: "https://www.youtube.com/watch?v=LPx3yUhDHQY&list=PLJo_kHPkgp97on_NXe4yR4CZFs0iwW8HH&index=25" },
  { name: "Alongamento Peitoral e Bíceps", link: "https://www.youtube.com/watch?v=3vHVcOpvgac&list=PLJo_kHPkgp97on_NXe4yR4CZFs0iwW8HH&index=30" },
  { name: "Alongamento Posterior de Ombro", link: "https://www.youtube.com/watch?v=JgqIoZ5EFC0&list=PLJo_kHPkgp97on_NXe4yR4CZFs0iwW8HH&index=33" },
  { name: "Alongamento Trapézios Unilateral", link: "https://www.youtube.com/watch?v=eX5ljVITfF0&list=PLJo_kHPkgp97on_NXe4yR4CZFs0iwW8HH&index=36" },
  { name: "Alongamento Trapézios", link: "https://www.youtube.com/watch?v=-pjRCmkoLzY&list=PLJo_kHPkgp97on_NXe4yR4CZFs0iwW8HH&index=37" }
].map(s => ({ ...s, defaultSets: 1, defaultReps: "30s", type: "stretching" }));

// Dados dos Treinos
const RAW_WORKOUTS = [
  {
    id: 1,
    title: "Dia 1 - Costas + Bíceps",
    exercises: [
      { name: "Esteira (Aquecimento)", defaultSets: 1, defaultReps: "10 min", type: "cardio" },
      { name: "Puxada neutra aberta", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=gQ-kKFgBj2w" },
      { name: "Puxada aberta pronada", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=LnWd3Kf_Oo8" },
      { name: "Remada curvada com barra", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=mxvS-iwm53o" },
      { name: "Rosca direta com barra", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=s4B8UW3BMqk" },
      { name: "Rosca alternada com halteres", defaultSets: 3, defaultReps: "12", link: "https://www.youtube.com/watch?v=avsdF7Wtqj8" },
    ]
  },
  {
    id: 2,
    title: "Dia 2 - Peito + Tríceps + Abdômen",
    exercises: [
      { name: "Esteira (Aquecimento)", defaultSets: 1, defaultReps: "10 min - vel 11", type: "cardio" },
      { name: "Supino inclinado com halteres", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=F4Q1g2z8MWM" },
      { name: "Crucifixo inclinado", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=JbdxrCxVvw4" },
      { name: "Tríceps na polia", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=k4Rl9WksA5o&list=PLmcXxsjkeqQaTEB2Rwu-EHd76ZxfGIej_&index=11" },
      { name: "Tríceps testa", defaultSets: 3, defaultReps: "12", link: "https://www.youtube.com/watch?v=AY0kcO-tx30" },
      { name: "Abdômen (livre ou máquina)", defaultSets: 3, defaultReps: "15", link: "https://www.youtube.com/watch?si=TkNdXkq-K9NWEjth&v=xdmvae0tKdI&feature=youtu.be" },
    ]
  },
  {
    id: 3,
    title: "Dia 3 - Coxa + Glúteo",
    exercises: [
      { name: "Esteira (Aquecimento)", defaultSets: 1, defaultReps: "10 min - vel 11", type: "cardio" },
      { name: "Leg press", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=4TFOxKugpGw" },
      { name: "Cadeira extensora", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/shorts/_ODbNIbo29M?feature=share" },
      { name: "Agachamento sumô com halter", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=mOtY705EJYg" },
      { name: "Agachamento afundo com halteres", defaultSets: 3, defaultReps: "12", link: "https://www.youtube.com/watch?v=s9-j5QHnXqI" },
      { name: "Elevação de quadril", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?time_continue=47&v=wNKb_CsSdg4" },
    ]
  },
  {
    id: 4,
    title: "Dia 4 - Ombros + Posterior",
    exercises: [
      { name: "Bicicleta", defaultSets: 1, defaultReps: "10 min", type: "cardio" },
      { name: "Desenvolvimento com halteres", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=Nu1lKrS-Vvw" },
      { name: "Elevação lateral", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=W5hRdgwEoEA" },
      { name: "Crucifixo invertido com halteres", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=-riiVfD9Qw4" },
      { name: "Crucifixo invertido máquina/polia", defaultSets: 3, defaultReps: "12", link: "https://www.youtube.com/watch?v=9vXtSS7LZB4" },
    ]
  },
  {
    id: 5,
    title: "Dia 5 - Post. Coxa + Lombar + Panturrilha",
    exercises: [
      { name: "Esteira", defaultSets: 1, defaultReps: "10 min - vel 11", type: "cardio" },
      { name: "Cadeira flexora", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?time_continue=2&v=pJZXbaF-MCM" },
      { name: "Flexão de joelhos (deitado)", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=yiPqK5WMcNw&list=PLmcXxsjkeqQZKCvv84bLvsvSYBpHNWWw3&index=7" },
      { name: "Elevação de quadril", defaultSets: 3, defaultReps: "12", link: "https://www.youtube.com/watch?v=wNKb_CsSdg4&list=PLmcXxsjkeqQZKCvv84bLvsvSYBpHNWWw3&index=4" },
      { name: "Panturrilha no leg press", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=7ANgr6WfOb0&list=PLmcXxsjkeqQaNyXSlXl4VHLTIjlaIgFit&index=4" },
      { name: "Panturrilha sentado", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=Nap62yku2ks&list=PLmcXxsjkeqQaNyXSlXl4VHLTIjlaIgFit&index=2" },
    ]
  },
  {
    id: 6,
    title: "Dia 6 - Peito + Tríceps + Abdômen (Rep)",
    exercises: [
      { name: "Esteira (Aquecimento)", defaultSets: 1, defaultReps: "10 min - vel 11", type: "cardio" },
      { name: "Supino inclinado com halteres", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=F4Q1g2z8MWM" },
      { name: "Crucifixo inclinado", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=JbdxrCxVvw4" },
      { name: "Tríceps na polia", defaultSets: 4, defaultReps: "12", link: "https://www.youtube.com/watch?v=k4Rl9WksA5o&list=PLmcXxsjkeqQaTEB2Rwu-EHd76ZxfGIej_&index=11" },
      { name: "Tríceps testa", defaultSets: 3, defaultReps: "12", link: "https://www.youtube.com/watch?v=AY0kcO-tx30" },
      { name: "Abdômen (livre ou máquina)", defaultSets: 3, defaultReps: "15", link: "https://www.youtube.com/watch?si=TkNdXkq-K9NWEjth&v=xdmvae0tKdI&feature=youtu.be" },
    ]
  },
];

// Process workouts
const PROCESSED_WORKOUTS = RAW_WORKOUTS.map(day => {
  let exs = [...day.exercises];
  
  const hasAbs = exs.some(e => e.name.toLowerCase().includes('abdômen'));
  if (!hasAbs) {
    exs.push({ ...STANDARD_ABS });
  }

  exs = [...exs, ...STANDARD_CARDIO_EXTRA];
  exs = [...exs, ...STANDARD_STRETCHING];

  exs = exs.map((e, i) => ({ ...e, id: `${day.id}-ex-${i}`, type: e.type || 'strength' }));
  
  return { ...day, exercises: exs };
});


// --- SOUND SYSTEM ---
const AudioEngine = {
  ctx: null,
  osc: null,
  gain: null,
  interval: null,

  init: () => {
    if (!AudioEngine.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      AudioEngine.ctx = new AudioContext();
    }
    if (AudioEngine.ctx.state === 'suspended') {
      AudioEngine.ctx.resume();
    }
  },

  startAlarm: () => {
    AudioEngine.init();
    if (AudioEngine.interval) return; 

    const playBeep = () => {
      const osc = AudioEngine.ctx.createOscillator();
      const gain = AudioEngine.ctx.createGain();
      osc.connect(gain);
      gain.connect(AudioEngine.ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, AudioEngine.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, AudioEngine.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.5, AudioEngine.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, AudioEngine.ctx.currentTime + 0.1);
      osc.start();
      osc.stop(AudioEngine.ctx.currentTime + 0.1);
    };

    playBeep();
    AudioEngine.interval = setInterval(playBeep, 250); 
  },

  stopAlarm: () => {
    if (AudioEngine.interval) {
      clearInterval(AudioEngine.interval);
      AudioEngine.interval = null;
    }
  }
};


// --- COMPONENTS ---

// 0. AUTH SCREEN
const AuthScreen = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = () => {
    setError('');
    if(!name || !password) { setError('Preencha todos os campos'); return; }
    
    // Simple local user management
    const users = JSON.parse(localStorage.getItem('gympro_users') || '{}');
    const id = name.toLowerCase().trim(); 

    if (isRegister) {
      if (users[id]) { setError('Usuário já existe'); return; }
      const newUser = { name, password, id }; 
      users[id] = newUser;
      localStorage.setItem('gympro_users', JSON.stringify(users));
      onLogin(newUser);
    } else {
      if (!users[id] || users[id].password !== password) {
        setError('Usuário ou senha incorretos');
        return;
      }
      onLogin(users[id]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6">
        <div className="mb-8 text-center animate-in fade-in zoom-in duration-500">
            <div className="h-24 w-24 bg-zinc-900 rounded-full flex items-center justify-center border-4 border-zinc-800 mx-auto mb-4 shadow-[0_0_30px_rgba(163,230,53,0.2)]">
                <Dumbbell size={40} className="text-lime-400" />
            </div>
            <h1 className="text-4xl font-black text-white italic tracking-tighter">Gym<span className="text-lime-400">Pro</span></h1>
            <p className="text-zinc-500 text-sm mt-1">Multi-User Training System</p>
        </div>

        <div className="w-full max-w-sm bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 backdrop-blur-sm">
            <h2 className="text-white font-bold text-xl mb-6 flex items-center gap-2">
                {isRegister ? <UserPlus className="text-lime-400"/> : <LogIn className="text-lime-400"/>}
                {isRegister ? 'Criar Conta' : 'Login'}
            </h2>

            <div className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">Nome de Usuário</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3 text-zinc-600" size={18} />
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 pl-10 text-white focus:border-lime-400 focus:outline-none transition-colors"
                            placeholder="Seu nome"
                        />
                    </div>
                </div>
                <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">Senha</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-zinc-600" size={18} />
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 pl-10 text-white focus:border-lime-400 focus:outline-none transition-colors"
                            placeholder="******"
                        />
                    </div>
                </div>
            </div>

            {error && <p className="text-red-500 text-xs font-bold mt-4 text-center">{error}</p>}

            <button 
                onClick={handleAuth}
                className="w-full mt-6 py-4 bg-lime-400 hover:bg-lime-500 text-black font-black uppercase tracking-widest rounded-xl transition-all active:scale-95"
            >
                {isRegister ? 'Cadastrar e Entrar' : 'Entrar'}
            </button>

            <div className="mt-4 text-center">
                <button 
                    onClick={() => { setIsRegister(!isRegister); setError(''); }}
                    className="text-xs text-zinc-400 hover:text-white underline"
                >
                    {isRegister ? 'Já tem conta? Fazer Login' : 'Não tem conta? Cadastre-se'}
                </button>
            </div>
        </div>
    </div>
  );
}

// 1. MOTIVATIONAL COMPONENT
const MotivationalQuote = ({ user }) => {
  const [quote, setQuote] = useState("Preparando sua dose de motivação...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuote = async () => {
      setLoading(true);
      const apiKey = ""; 
      try {
        const fallbacks = [
            `Vamos lá, ${user?.name || 'Guerreiro'}! O corpo alcança o que a mente acredita.`,
            "Sem dor, sem ganho. Vá e vença.",
            "Sua única competição é você ontem.",
            "Disciplina é a ponte entre metas e realizações.",
            "Não pare quando cansar, pare quando terminar.",
            "Treino difícil, luta fácil.",
            "Você é mais forte do que imagina."
        ];

        const prompt = `Gere uma frase motivacional curta, agressiva e energizante para o atleta ${user?.name} que treina musculação. Máximo 15 palavras. Sem aspas.`;
        
        let aiText = null;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
            });

            if (response.ok) {
                const data = await response.json();
                aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            }
        } catch (err) { }
        
        if (aiText) {
             setQuote(aiText.trim());
        } else {
             setQuote(fallbacks[Math.floor(Math.random() * fallbacks.length)]);
        }
      } catch (error) {
        setQuote(`Vamos treinar, ${user?.name}!`);
      } finally {
        setLoading(false);
      }
    };

    if(user) fetchQuote();
  }, [user]);

  return (
    <div className="bg-zinc-900/80 border border-lime-500/30 p-4 rounded-xl mb-6 relative overflow-hidden group shadow-lg">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles size={60} className="text-lime-400" />
        </div>
        
        <div className="flex gap-4 items-start relative z-10">
             <div className="shrink-0 mt-1 bg-lime-400/10 p-2 rounded-full">
                <Sparkles size={20} className="text-lime-400 fill-lime-400/20 animate-pulse" />
             </div>
             <div>
                <p className={`text-base font-medium italic leading-relaxed transition-opacity duration-500 ${loading ? 'opacity-50' : 'opacity-100 text-white'}`}>
                    "{loading ? 'Carregando energia...' : quote}"
                </p>
                <div className="flex items-center gap-2 mt-2">
                    <span className="h-0.5 w-4 bg-lime-500/50 rounded-full"></span>
                    <p className="text-[10px] text-lime-400 font-bold uppercase tracking-widest">
                        Motivação Diária
                    </p>
                </div>
             </div>
        </div>
    </div>
  );
};

// 2. WEEKLY CALENDAR COMPONENT
const WeeklyCalendar = ({ history }) => {
  const [weekDays, setWeekDays] = useState([]);

  useEffect(() => {
    const curr = new Date();
    const day = curr.getDay(); 
    const diff = curr.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(curr);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0,0,0,0);
    
    const calculatedDays = Array.from({length: 7}, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return d;
    });
    setWeekDays(calculatedDays);
  }, []);

  const hasWorkout = (date) => {
    if (!history || history.length === 0) return false;
    const checkDate = date.toDateString();
    return history.some(h => new Date(h.date).toDateString() === checkDate);
  };

  const isToday = (date) => {
    return date.toDateString() === new Date().toDateString();
  };

  const isFuture = (date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const d = new Date(date);
    d.setHours(0,0,0,0);
    return d > today;
  };

  const weekDayNames = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

  return (
    <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 mb-6">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-zinc-100 font-bold text-sm flex items-center gap-2">
          <CalendarDays size={16} className="text-lime-400"/> Essa Semana
        </h3>
      </div>
      <div className="flex justify-between items-center">
        {weekDays.map((date, index) => {
            const workedOut = hasWorkout(date);
            const today = isToday(date);
            const future = isFuture(date);
            const isSunday = index === 6; 
            
            return (
                <div key={index} className="flex flex-col items-center gap-2">
                    <span className={`text-[10px] font-bold ${isSunday ? 'text-lime-500/50' : 'text-zinc-500'}`}>
                        {weekDayNames[index]}
                    </span>
                    
                    {isSunday ? (
                        <div className="h-8 w-8 flex items-center justify-center rounded-full border border-dashed border-zinc-700 text-zinc-600">
                             <span className="text-[10px]">OFF</span>
                        </div>
                    ) : (
                        <div className={`
                            h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                            ${workedOut 
                                ? 'bg-lime-400 text-black shadow-[0_0_10px_rgba(163,230,53,0.4)]' 
                                : today
                                    ? 'bg-zinc-700 text-white border-2 border-zinc-500'
                                    : future 
                                        ? 'bg-zinc-900 text-zinc-700 border border-zinc-800' 
                                        : 'bg-transparent text-zinc-500 border-2 border-zinc-700' 
                            }
                        `}>
                            {date.getDate()}
                        </div>
                    )}
                </div>
            )
        })}
      </div>
    </div>
  );
};

// 3. AVATAR COMPONENT
const BodyAvatar = ({ weight, height }) => {
    const w = parseFloat(weight) || 75;
    const h = parseFloat(height) || 175;
    const hM = h / 100;
    const bmi = w / (hM * hM);
    
    let widthFactor = bmi / 22;
    widthFactor = Math.max(0.85, Math.min(widthFactor, 1.4)); 

    const bodyColor = "#a3e635"; 

    return (
        <div className="flex flex-col items-center justify-end h-full w-full relative">
            <svg viewBox="0 0 200 400" className="w-full h-full drop-shadow-[0_0_15px_rgba(163,230,53,0.2)]" preserveAspectRatio="xMidYMax">
                <defs>
                    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" style={{stopColor:bodyColor, stopOpacity:0.8}} />
                        <stop offset="50%" style={{stopColor:bodyColor, stopOpacity:1}} />
                        <stop offset="100%" style={{stopColor:bodyColor, stopOpacity:0.8}} />
                    </linearGradient>
                </defs>
                <g transform={`translate(100, 200) scale(${widthFactor}, 1) translate(-100, -200)`}>
                    <path d="M85,50 C85,35 92,25 100,25 C108,25 115,35 115,50 C115,62 108,70 100,70 C92,70 85,62 85,50 Z" fill={bodyColor} />
                    <path d="M92,65 Q100,75 108,65 L115,75 Q125,85 135,85 L140,90 L60,90 L65,85 Q75,85 85,75 Z" fill={bodyColor} />
                    <path d="M60,90 Q50,90 45,110 L50,150 Q60,180 65,150 L65,200 L135,200 L135,150 Q140,180 150,150 L155,110 Q150,90 140,90 Z" fill={bodyColor} />
                    <path d="M45,110 Q35,125 35,140 Q35,160 40,170 L40,220 Q40,230 45,230 L55,230 L55,160 Q60,140 60,110 Z" fill={bodyColor} />
                    <path d="M155,110 Q165,125 165,140 Q165,160 160,170 L160,220 Q160,230 155,230 L145,230 L145,160 Q140,140 140,110 Z" fill={bodyColor} />
                    <path d="M90,120 L110,120" stroke="black" strokeWidth="2" strokeOpacity="0.3" />
                    <path d="M100,120 L100,190" stroke="black" strokeWidth="2" strokeOpacity="0.2" />
                    <path d="M90,150 L110,150" stroke="black" strokeWidth="2" strokeOpacity="0.2" />
                    <path d="M92,170 L108,170" stroke="black" strokeWidth="2" strokeOpacity="0.2" />
                    <path d="M65,200 L135,200 L140,240 Q145,280 135,330 L130,380 L105,380 L105,260 L95,260 L95,380 L70,380 L65,330 Q55,280 60,240 Z" fill={bodyColor} />
                </g>
            </svg>
            <div className="absolute -bottom-2 bg-zinc-900 border border-lime-500/30 px-3 py-1 rounded text-[10px] text-lime-400 font-bold tracking-widest uppercase shadow-lg">
                IMC: {bmi.toFixed(1)}
            </div>
        </div>
    );
};

// 4. VOLUME CHART
const VolumeChart = ({ history }) => {
    if (!history || history.length < 2) return null;

    const data = history.slice(-7); 
    const pointsData = data.map(h => ({
        date: new Date(h.date).getDate(),
        volume: h.totalVolume || 0
    }));

    if (pointsData.every(d => d.volume === 0)) return null;

    const maxVol = Math.max(...pointsData.map(d => d.volume)) + 100;
    const minVol = 0;
    const width = 100;
    const height = 40;

    const points = pointsData.map((d, i) => {
        const x = (i / (pointsData.length - 1)) * width;
        const range = maxVol - minVol;
        const safeRange = range === 0 ? 1 : range;
        const y = height - ((d.volume - minVol) / safeRange) * height;
        return `${x},${y}`;
    }).join(' ');

    const areaPoints = `${0},${height} ` + points + ` ${width},${height}`;

    return (
        <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 mb-6">
            <div className="flex items-center gap-2 mb-3">
                <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                    <Activity size={16} className="text-lime-400" />
                </div>
                <h3 className="text-zinc-100 font-bold text-sm">Intensidade do Treino (Volume)</h3>
            </div>
            <div className="w-full aspect-[2.5/1] bg-zinc-950/50 rounded-lg border border-zinc-800 p-2 relative overflow-hidden">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    <defs>
                        <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#a3e635" stopOpacity="0.2"/>
                            <stop offset="100%" stopColor="#a3e635" stopOpacity="0"/>
                        </linearGradient>
                    </defs>
                    <line x1="0" y1="10" x2="100" y2="10" stroke="#333" strokeWidth="0.2" strokeDasharray="1" />
                    <line x1="0" y1="30" x2="100" y2="30" stroke="#333" strokeWidth="0.2" strokeDasharray="1" />
                    <polygon points={areaPoints} fill="url(#volGradient)" />
                    <polyline fill="none" stroke="#a3e635" strokeWidth="0.8" points={points} strokeLinecap="round" strokeLinejoin="round" />
                    {pointsData.map((d, i) => {
                            const x = (i / (pointsData.length - 1)) * width;
                            const range = maxVol - minVol;
                            const safeRange = range === 0 ? 1 : range;
                            const y = height - ((d.volume - minVol) / safeRange) * height;
                            return <circle key={i} cx={x} cy={y} r="1.5" fill="#000" stroke="#a3e635" strokeWidth="0.8" />
                    })}
                </svg>
            </div>
            <p className="text-[10px] text-zinc-500 mt-2 text-center">Carga Total Levantada (Sets × Reps × Peso)</p>
        </div>
    );
};

// 5. WEIGHT TRACKER
const WeightTracker = ({ userId }) => {
    const [weights, setWeights] = useState({ initial: '', current: '', height: '' });
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if(!userId) return;
        const saved = localStorage.getItem(getStorageKey('weekly_weights', userId));
        if (saved) setWeights(JSON.parse(saved));

        const savedHistory = JSON.parse(localStorage.getItem(getStorageKey('weight_history', userId)) || '[]');
        setHistory(savedHistory);
    }, [userId]);

    const handleChange = (field, value) => {
        const newWeights = { ...weights, [field]: value };
        setWeights(newWeights);
        localStorage.setItem(getStorageKey('weekly_weights', userId), JSON.stringify(newWeights));
    };

    const handleLogWeight = () => {
        if (!weights.current) return;
        
        const newEntry = { date: new Date().toISOString(), weight: parseFloat(weights.current) };
        const newHistory = [...history, newEntry];
        newHistory.sort((a,b) => new Date(a.date) - new Date(b.date));
        
        setHistory(newHistory);
        localStorage.setItem(getStorageKey('weight_history', userId), JSON.stringify(newHistory));
        alert("Peso registrado!");
    };

    const renderChart = () => {
        if (history.length < 2) return <div className="h-24 flex items-center justify-center text-xs text-zinc-600 border border-dashed border-zinc-800 rounded-lg mt-4">Registre +2 dias para ver gráfico</div>;

        const data = history.slice(-7); 
        const minW = Math.min(...data.map(d => d.weight)) - 1;
        const maxW = Math.max(...data.map(d => d.weight)) + 1;
        const width = 100;
        const height = 40;

        const points = data.map((d, i) => {
            const x = (i / (data.length - 1)) * width;
            const range = maxW - minW;
            const y = height - ((d.weight - minW) / range) * height;
            return `${x},${y}`;
        }).join(' ');

        const areaPoints = `${0},${height} ` + points + ` ${width},${height}`;

        return (
            <div className="mt-4">
                <div className="flex justify-between text-[10px] text-zinc-500 mb-1 px-1"><span>Evolução</span><span>Últimos registros</span></div>
                <div className="w-full aspect-[2.5/1] bg-zinc-950/50 rounded-lg border border-zinc-800 p-2 relative overflow-hidden">
                    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#a3e635" stopOpacity="0.2"/>
                                <stop offset="100%" stopColor="#a3e635" stopOpacity="0"/>
                            </linearGradient>
                        </defs>
                        <line x1="0" y1="20" x2="100" y2="20" stroke="#333" strokeWidth="0.2" strokeDasharray="1" />
                        <polygon points={areaPoints} fill="url(#chartGradient)" />
                        <polyline fill="none" stroke="#a3e635" strokeWidth="0.8" points={points} strokeLinecap="round" strokeLinejoin="round" />
                        {data.map((d, i) => {
                             const x = (i / (data.length - 1)) * width;
                             const range = maxW - minW;
                             const y = height - ((d.weight - minW) / range) * height;
                             return <g key={i}><circle cx={x} cy={y} r="1.5" fill="#000" stroke="#a3e635" strokeWidth="0.8" /></g>
                        })}
                    </svg>
                </div>
            </div>
        );
    };

    return (
        <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 mb-6 flex flex-col gap-4">
            <div className="flex gap-4">
                <div className="w-1/3 bg-zinc-950 rounded-xl border border-zinc-800 relative overflow-hidden p-2 flex items-end justify-center min-h-[180px]">
                    <div className="absolute top-2 left-2 opacity-50"><Ruler size={14} className="text-zinc-500"/></div>
                    <BodyAvatar weight={weights.current || weights.initial} height={weights.height} />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-center gap-2 mb-2">
                         <div className="h-6 w-6 rounded-full bg-zinc-800 flex items-center justify-center shrink-0"><Scale size={14} className="text-lime-400" /></div>
                         <h3 className="text-zinc-100 font-bold text-sm">Medidas</h3>
                    </div>
                    <div className="grid gap-3">
                         <div>
                            <label className="text-[10px] uppercase font-bold text-zinc-500 block mb-1">Altura (cm)</label>
                            <input type="number" placeholder="175" value={weights.height} onChange={(e) => handleChange('height', e.target.value)} className="w-full bg-transparent border-b border-zinc-700 text-sm font-bold text-zinc-300 focus:border-lime-400 focus:outline-none placeholder-zinc-800"/>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                             <div><label className="text-[10px] uppercase font-bold text-zinc-500 block mb-1">Inicial</label><input type="number" placeholder="00.0" value={weights.initial} onChange={(e) => handleChange('initial', e.target.value)} className="w-full bg-transparent border-b border-zinc-700 text-sm font-bold text-zinc-400 focus:border-lime-400 focus:outline-none placeholder-zinc-800"/></div>
                             <div><label className="text-[10px] uppercase font-bold text-lime-400 block mb-1">Atual</label><input type="number" placeholder="00.0" value={weights.current} onChange={(e) => handleChange('current', e.target.value)} className="w-full bg-transparent border-b border-zinc-700 text-xl font-bold text-white focus:border-lime-400 focus:outline-none placeholder-zinc-800"/></div>
                        </div>
                    </div>
                     <button onClick={handleLogWeight} className="mt-3 w-full py-2 bg-zinc-800 hover:bg-lime-500 hover:text-black rounded-lg flex items-center justify-center transition-colors text-lime-400 text-xs font-bold uppercase gap-2"><Plus size={14} /> Registrar</button>
                </div>
            </div>
            {renderChart()}
        </div>
    );
};

// 6. TIMER MODAL
const TimerModal = ({ duration, onClose, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isFinished, setIsFinished] = useState(false);
  
  useEffect(() => {
    if (timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    } else {
      setIsFinished(true);
      AudioEngine.startAlarm();
    }
  }, [timeLeft]);

  useEffect(() => { return () => AudioEngine.stopAlarm(); }, []);

  const handleStop = () => {
    AudioEngine.stopAlarm();
    if (isFinished && onComplete) onComplete();
    onClose();
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`flex flex-col items-center justify-center w-full max-w-sm p-8 rounded-2xl border ${isFinished ? 'border-red-500 bg-red-950/30' : 'border-lime-500/30 bg-zinc-900'}`}>
        <h3 className="text-zinc-400 mb-4 uppercase tracking-widest text-sm font-bold">Timer</h3>
        <div className={`text-8xl font-mono font-bold mb-8 ${isFinished ? 'text-red-500 animate-pulse' : 'text-lime-400'}`}>{formatTime(timeLeft)}</div>
        <button onClick={handleStop} className={`px-8 py-4 rounded-full font-bold text-lg w-full transition-all active:scale-95 ${isFinished ? 'bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.5)]' : 'bg-lime-400 text-zinc-950 shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:bg-lime-500'}`}>{isFinished ? 'PARAR ALARME' : 'PULAR / FECHAR'}</button>
        {isFinished && <p className="mt-4 text-red-400 font-bold uppercase animate-bounce">Tempo Esgotado!</p>}
      </div>
    </div>
  );
};

// 7. WATER REMINDER
const WaterReminderModal = ({ onClose }) => (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="flex flex-col items-center justify-center w-full max-w-sm p-8 rounded-2xl border border-blue-500/50 bg-zinc-900">
        <div className="bg-blue-500/20 p-4 rounded-full mb-4 animate-bounce"><Droplets size={48} className="text-blue-400" /></div>
        <h3 className="text-blue-400 mb-2 uppercase tracking-widest text-lg font-bold">Hidratação</h3>
        <p className="text-white text-center mb-8">Hora de beber água! Mantenha-se hidratado para o máximo desempenho.</p>
        <button onClick={onClose} className="px-8 py-4 rounded-xl font-bold text-lg w-full bg-blue-500 hover:bg-blue-600 text-white transition-all active:scale-95 shadow-[0_0_20px_rgba(59,130,246,0.4)]">FEITO</button>
      </div>
    </div>
);

// 8. VIDEO MODAL
const VideoModal = ({ url, onClose }) => {
  const videoId = getYoutubeId(url);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <div className="bg-zinc-900 w-full max-w-3xl rounded-xl overflow-hidden shadow-2xl border border-zinc-800">
        <div className="flex justify-between items-center p-4 bg-zinc-800">
          <h3 className="text-white font-medium flex items-center gap-2"><Youtube size={20} className="text-red-500"/> Tutorial</h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-white"><X /></button>
        </div>
        <div className="aspect-video w-full bg-black">
          {videoId ? (
            <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${videoId}?autoplay=1`} title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-4"><p>Vídeo não pode ser embutido ou link inválido.</p><a href={url} target="_blank" rel="noreferrer" className="text-lime-400 underline">Abrir no YouTube</a></div>
          )}
        </div>
      </div>
    </div>
  );
};

// 9. EXERCISE CARD
const ExerciseCard = ({ exercise, onUpdate, savedData, userId }) => {
  const [expanded, setExpanded] = useState(false);
  const [sets, setSets] = useState(savedData?.sets || exercise.defaultSets);
  const [reps, setReps] = useState(savedData?.reps || exercise.defaultReps);
  const [weight, setWeight] = useState(savedData?.weight || '');
  const [notes, setNotes] = useState(savedData?.notes || exercise.notes || '');
  const [completedSets, setCompletedSets] = useState(savedData?.completedSets || []); 
  const [showVideo, setShowVideo] = useState(false);
  const [activeTimer, setActiveTimer] = useState(false);
  const [timerDuration, setTimerDuration] = useState(90);
  const [lastWeightRecord, setLastWeightRecord] = useState(null);

  useEffect(() => {
    if (completedSets.length === 0 && sets > 0) {
      setCompletedSets(new Array(sets).fill(false));
    }
  }, [sets]);

  useEffect(() => {
    if (!userId) return;
    const allHistory = JSON.parse(localStorage.getItem(getStorageKey('exercise_history', userId)) || '{}');
    if (allHistory[exercise.name]) {
        setLastWeightRecord(allHistory[exercise.name]);
    }
  }, [exercise.name, userId]);

  const toggleSet = (index) => {
    const newCompleted = [...completedSets];
    newCompleted[index] = !newCompleted[index];
    setCompletedSets(newCompleted);
    onUpdate({ sets, reps, weight, notes, completedSets: newCompleted });
    if (newCompleted[index] && index < sets - 1) {
      setTimerDuration(exercise.type === 'stretching' ? 30 : 90);
      setActiveTimer(true);
    }
  };

  const startCardioTimer = (e) => {
      e.stopPropagation();
      const seconds = parseDuration(reps);
      setTimerDuration(seconds);
      setActiveTimer(true);
  };

  const updateField = (field, value) => {
    if (field === 'weight') setWeight(value);
    if (field === 'reps') setReps(value);
    if (field === 'sets') {
        const newSetsCount = parseInt(value) || 0;
        setSets(newSetsCount);
        setCompletedSets(prev => {
            const newArr = new Array(newSetsCount).fill(false);
            prev.forEach((val, i) => { if (i < newSetsCount) newArr[i] = val; });
            return newArr;
        });
    }
    if (field === 'notes') setNotes(value);
    onUpdate({ sets: field === 'sets' ? value : sets, reps: field === 'reps' ? value : reps, weight: field === 'weight' ? value : weight, notes: field === 'notes' ? value : notes, completedSets });
  };

  const isCardio = exercise.type === 'cardio';

  return (
    <div className={`mb-4 rounded-xl border transition-all duration-300 ${expanded ? 'border-lime-500/50 bg-zinc-900 shadow-lg' : 'border-zinc-800 bg-zinc-900/50'}`}>
      <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex-1">
          <h4 className={`font-bold text-lg ${completedSets.every(Boolean) && completedSets.length > 0 ? 'text-lime-400 line-through decoration-zinc-600' : 'text-zinc-100'}`}>{exercise.name}</h4>
          <p className="text-xs text-zinc-500 mt-1 uppercase tracking-wider flex items-center gap-2">
            {isCardio ? 'Cardio' : exercise.type === 'stretching' ? 'Alongamento' : 'Musculação'} • {sets} Séries
             {!expanded && lastWeightRecord && !isCardio && (<span className="text-lime-400/80 font-bold ml-2">• Último: {lastWeightRecord}kg</span>)}
          </p>
        </div>
        <div className="flex items-center gap-3">
             {isCardio && (<button onClick={startCardioTimer} className="p-2 rounded-full bg-zinc-800 hover:bg-lime-500/20 text-lime-400 border border-zinc-700 transition-colors"><Timer size={20} /></button>)}
            {exercise.link && (<button onClick={(e) => { e.stopPropagation(); setShowVideo(true); }} className="p-2 rounded-full bg-zinc-800 hover:bg-red-900/30 text-zinc-400 hover:text-red-500 transition-colors"><Youtube size={20} /></button>)}
            <div className={`p-1 rounded-full ${expanded ? 'bg-lime-500/10 text-lime-400' : 'text-zinc-600'}`}>{expanded ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}</div>
        </div>
      </div>
      {expanded && (
        <div className="px-4 pb-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <hr className="border-zinc-800 mb-4" />
          <div className="grid grid-cols-3 gap-3 mb-4">
             <div><label className="text-xs text-zinc-500 block mb-1">Séries</label><input type="number" value={sets} onChange={(e) => updateField('sets', e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-center text-white focus:border-lime-400 focus:outline-none"/></div>
             <div><label className="text-xs text-zinc-500 block mb-1">{isCardio || exercise.type === 'stretching' ? 'Tempo' : 'Reps'}</label><input type="text" value={reps} onChange={(e) => updateField('reps', e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-center text-white focus:border-lime-400 focus:outline-none"/></div>
             <div>
                <label className="text-xs text-zinc-500 block mb-1">Kg / Nível</label>
                <input type="text" placeholder="--" value={weight} onChange={(e) => updateField('weight', e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-center text-lime-400 font-bold focus:border-lime-400 focus:outline-none placeholder-zinc-700"/>
                {lastWeightRecord && (<span className="text-[9px] text-lime-400/70 block text-center mt-1">Último: {lastWeightRecord}</span>)}
             </div>
          </div>
          <div className="mb-4"><label className="text-xs text-zinc-500 block mb-1">Observações</label><textarea rows="2" value={notes} onChange={(e) => updateField('notes', e.target.value)} placeholder="Ex: Banco 45 graus, foco na descida..." className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-300 focus:border-lime-400 focus:outline-none"/></div>
          <div className="flex flex-wrap gap-2 items-center justify-start mb-2">{completedSets.map((done, idx) => (<button key={idx} onClick={() => toggleSet(idx)} className={`h-12 w-12 rounded-lg flex items-center justify-center font-bold text-lg transition-all ${done ? 'bg-lime-500 text-black shadow-[0_0_15px_rgba(163,230,53,0.4)] scale-105' : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700 border border-zinc-700'}`}>{idx + 1}</button>))}</div>
          <p className="text-xs text-zinc-500 text-right">Toque no número para concluir a série</p>
        </div>
      )}
      {showVideo && <VideoModal url={exercise.link} onClose={() => setShowVideo(false)} />}
      {activeTimer && (<TimerModal duration={timerDuration} onClose={() => setActiveTimer(false)} onComplete={() => {}} />)}
    </div>
  );
};

// 10. WORKOUT VIEW 
const WorkoutView = ({ workoutId, onComplete, userId }) => {
  const workout = PROCESSED_WORKOUTS.find(w => w.id === workoutId);
  const [workoutData, setWorkoutData] = useState({});
  const [showWaterAlert, setShowWaterAlert] = useState(false); 

  useEffect(() => {
    if(!userId) return;
    const saved = localStorage.getItem(getStorageKey(`workout_${workoutId}`, userId));
    if (saved) setWorkoutData(JSON.parse(saved));
  }, [workoutId, userId]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setShowWaterAlert(true);
      AudioEngine.startAlarm(); 
    }, 600000); 
    return () => { clearInterval(intervalId); AudioEngine.stopAlarm(); };
  }, []);

  const handleUpdateExercise = (exId, data) => {
    const newData = { ...workoutData, [exId]: data };
    setWorkoutData(newData);
    localStorage.setItem(getStorageKey(`workout_${workoutId}`, userId), JSON.stringify(newData));
  };

  const finishWorkout = () => {
    const exerciseHistory = JSON.parse(localStorage.getItem(getStorageKey('exercise_history', userId)) || '{}');
    let totalVolume = 0;

    workout.exercises.forEach(ex => {
        const data = workoutData[ex.id];
        if (data) {
            if (data.weight) exerciseHistory[ex.name] = data.weight;
            if (ex.type === 'strength' && data.weight && data.reps && data.sets) {
                const setsDone = data.completedSets ? data.completedSets.filter(Boolean).length : 0;
                const repsNum = parseInt(data.reps) || 0;
                const weightNum = parseFloat(data.weight) || 0;
                totalVolume += (setsDone * repsNum * weightNum);
            }
        }
    });

    localStorage.setItem(getStorageKey('exercise_history', userId), JSON.stringify(exerciseHistory));

    const history = JSON.parse(localStorage.getItem(getStorageKey('history', userId)) || '[]');
    history.push({
        date: new Date().toISOString(),
        workoutId: workout.id,
        workoutTitle: workout.title,
        totalVolume: totalVolume
    });
    localStorage.setItem(getStorageKey('history', userId), JSON.stringify(history));
    localStorage.removeItem(getStorageKey(`workout_${workoutId}`, userId)); 
    onComplete();
  };

  if (!workout) return <div>Treino não encontrado</div>;

  return (
    <div className="pb-24 pt-4">
        <header className="mb-6">
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">{workout.title}</h2>
            <p className="text-lime-400 text-sm font-medium">{workout.exercises.length} Exercícios • Foco Total</p>
        </header>
        <div className="space-y-4">
            {workout.exercises.map((ex) => (
                <ExerciseCard key={ex.id} exercise={ex} savedData={workoutData[ex.id]} onUpdate={(data) => handleUpdateExercise(ex.id, data)} userId={userId}/>
            ))}
        </div>
        <div className="mt-8">
            <button onClick={finishWorkout} className="w-full py-4 bg-lime-400 hover:bg-lime-500 text-black font-black uppercase tracking-widest rounded-xl shadow-[0_0_20px_rgba(163,230,53,0.3)] transition-all active:scale-95 flex items-center justify-center gap-2"><CheckCircle2 className="w-6 h-6" /> Concluir Treino</button>
        </div>
        {showWaterAlert && <WaterReminderModal onClose={() => { setShowWaterAlert(false); AudioEngine.stopAlarm(); }} />}
    </div>
  );
};

// 11. PLANS VIEW
const PlansView = ({ onSelectWorkout }) => {
    const currentDay = new Date().getDay(); 
    const suggestedId = currentDay === 0 ? 1 : currentDay; 
    return (
        <div className="pt-4 pb-24">
            <h2 className="text-2xl font-black text-white mb-2 uppercase">Seus Treinos</h2>
            <p className="text-zinc-400 text-sm mb-6">Planejamento semanal completo.</p>
            <div className="grid gap-3">
                {PROCESSED_WORKOUTS.map((w) => (
                    <button key={w.id} onClick={() => onSelectWorkout(w.id)} className={`text-left p-4 rounded-xl border transition-all hover:translate-x-1 flex items-center justify-between group ${w.id === suggestedId ? 'bg-lime-400/10 border-lime-500/50 shadow-[0_0_15px_rgba(163,230,53,0.1)]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}`}>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1"><span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${w.id === suggestedId ? 'bg-lime-400 text-black' : 'bg-zinc-800 text-zinc-500'}`}>Dia {w.id}</span>{w.id === suggestedId && <span className="text-[10px] text-lime-400 font-bold tracking-widest uppercase">Hoje</span>}</div>
                            <p className="font-bold text-white text-lg leading-tight">{w.title}</p>
                            <p className="text-xs text-zinc-500 mt-1">{w.exercises.length} Exercícios</p>
                        </div>
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors ${w.id === suggestedId ? 'bg-lime-400 text-black' : 'bg-zinc-800 text-zinc-500 group-hover:text-white'}`}><Play size={18} fill="currentColor" /></div>
                    </button>
                ))}
            </div>
        </div>
    );
}

// 12. HISTORY VIEW
const HistoryView = ({ userId }) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if(!userId) return;
    const saved = JSON.parse(localStorage.getItem(getStorageKey('history', userId)) || '[]');
    setHistory(saved.sort((a, b) => new Date(b.date) - new Date(a.date)));
  }, [userId]);

  const formatDate = (isoStr) => new Date(isoStr).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' });

  return (
    <div className="pt-4 pb-20">
        <h2 className="text-2xl font-black text-white mb-6 uppercase">Histórico</h2>
        {history.length === 0 ? (
            <div className="text-center py-20 opacity-50"><History size={48} className="mx-auto mb-4" /><p>Nenhum treino registrado ainda.</p></div>
        ) : (
            <div className="space-y-3">
                {history.map((h, i) => (
                    <div key={i} className="bg-zinc-900 border-l-4 border-lime-500 p-4 rounded-r-lg flex justify-between items-center">
                        <div>
                            <p className="text-white font-bold">{h.workoutTitle}</p>
                            <div className="flex gap-3 text-xs text-zinc-500 mt-1"><span>{formatDate(h.date)}</span>{h.totalVolume > 0 && <span className="text-lime-400">Vol: {h.totalVolume.toLocaleString()}kg</span>}</div>
                        </div>
                        <CheckCircle2 size={20} className="text-lime-500" />
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

// 13. DASHBOARD
const Dashboard = ({ onSelectWorkout, goToHistory, goToPlans, user, onLogout }) => {
  const [lastWorkout, setLastWorkout] = useState(null);
  const [history, setHistory] = useState([]);
  
  const currentDay = new Date().getDay(); 
  const suggestedId = currentDay === 0 ? 1 : currentDay; 
  const todaysWorkout = PROCESSED_WORKOUTS.find(w => w.id === suggestedId);

  useEffect(() => {
    if(!user) return;
    const h = JSON.parse(localStorage.getItem(getStorageKey('history', user.id)) || '[]');
    setHistory(h);
    if (h.length > 0) setLastWorkout(h[h.length - 1]);
  }, [user]);

  return (
    <div className="pt-4 pb-24 space-y-4">
        {/* Welcome */}
        <div className="flex justify-between items-center mb-4">
            <div>
                <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">Gym<span className="text-lime-400">Pro</span></h1>
                <p className="text-zinc-400 text-sm flex items-center gap-1">Olá, <span className="text-white font-bold">{user?.name}</span></p>
            </div>
            <button onClick={onLogout} className="h-10 w-10 bg-zinc-800 rounded-full flex items-center justify-center border border-zinc-700 text-zinc-400 hover:text-red-400 transition-colors">
                <LogOut size={18} />
            </button>
        </div>

        <MotivationalQuote user={user} />
        <WeeklyCalendar history={history} />
        <VolumeChart history={history} />
        <WeightTracker userId={user?.id} />

        {/* Status Card & Quick Action */}
        <div className="grid gap-4">
            <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <span className="text-[10px] text-lime-400 font-bold uppercase tracking-widest bg-lime-400/10 px-2 py-1 rounded">Sugestão de Hoje</span>
                        <h3 className="text-xl font-bold text-white mt-2 leading-tight">{todaysWorkout?.title}</h3>
                    </div>
                    <div className="bg-zinc-800 p-2 rounded-lg"><Calendar size={20} className="text-zinc-400"/></div>
                </div>
                <button onClick={() => onSelectWorkout(suggestedId)} className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"><Play size={18} fill="black" /> Iniciar Agora</button>
            </div>

            <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 p-6 rounded-2xl border border-zinc-700/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10"><TrendingUp size={100} /></div>
                <p className="text-zinc-400 font-bold uppercase tracking-widest text-xs mb-1">Total Acumulado</p>
                <div className="flex gap-8 mt-2">
                    <div>
                        <span className="text-3xl font-black text-white">{history.length}</span>
                        <span className="text-xs text-zinc-500 block">Treinos Concluídos</span>
                    </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs text-zinc-400">Último: {lastWorkout ? new Date(lastWorkout.date).toLocaleDateString('pt-BR') : '--/--'}</span>
                    <button onClick={goToHistory} className="text-xs font-bold text-lime-400 flex items-center gap-1">Ver Histórico <ArrowRight size={12}/></button>
                </div>
            </div>
        </div>
    </div>
  );
};

// 14. MAIN APP SHELL
export default function App() {
  const [user, setUser] = useState(null); // Current User State
  const [view, setView] = useState('dashboard'); 
  const [activeWorkoutId, setActiveWorkoutId] = useState(null);

  // Check for active session on load
  useEffect(() => {
    const savedUser = localStorage.getItem('gympro_active_user');
    if(savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (u) => {
    setUser(u);
    localStorage.setItem('gympro_active_user', JSON.stringify(u));
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('gympro_active_user');
    setView('dashboard');
    setActiveWorkoutId(null);
  };

  const startWorkout = (id) => {
    setActiveWorkoutId(id);
    setView('workout');
    window.scrollTo(0,0);
  };

  const handleWorkoutComplete = () => {
    setView('dashboard');
    setActiveWorkoutId(null);
    window.scrollTo(0,0);
  };

  // If no user is logged in, show Auth Screen
  if (!user) {
      return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className={`min-h-screen ${THEME.bg} font-sans selection:bg-lime-400 selection:text-black`}>
      <div className="max-w-md mx-auto min-h-screen flex flex-col relative px-4">
        
        {/* Main Content Area */}
        <div className="flex-1">
            {view === 'dashboard' && <Dashboard onSelectWorkout={startWorkout} goToHistory={() => setView('history')} goToPlans={() => setView('plans')} user={user} onLogout={handleLogout} />}
            {view === 'plans' && <PlansView onSelectWorkout={startWorkout} />}
            {view === 'workout' && <WorkoutView workoutId={activeWorkoutId} onComplete={handleWorkoutComplete} userId={user.id} />}
            {view === 'history' && <HistoryView userId={user.id} />}
        </div>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-800 z-40 max-w-md mx-auto">
            <div className="flex justify-around items-center h-16 px-2">
                <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1 w-16 justify-center transition-colors ${view === 'dashboard' ? 'text-lime-400' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <Home size={22} /><span className="text-[10px] font-bold uppercase">Início</span>
                </button>
                <button onClick={() => setView('plans')} className={`flex flex-col items-center gap-1 w-16 justify-center transition-colors ${view === 'plans' ? 'text-lime-400' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <ListFilter size={22} /><span className="text-[10px] font-bold uppercase">Treinos</span>
                </button>
                {activeWorkoutId && (
                   <button onClick={() => setView('workout')} className={`flex flex-col items-center gap-1 w-16 justify-center -mt-8`}>
                        <div className={`h-14 w-14 rounded-full flex items-center justify-center border-4 border-zinc-950 transition-all ${view === 'workout' ? 'bg-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.5)]' : 'bg-zinc-800 border-zinc-700'}`}>
                            <Dumbbell size={24} className={view === 'workout' ? 'text-black' : 'text-lime-400'} />
                        </div>
                        <span className="text-[10px] font-bold uppercase text-lime-400">Treinando</span>
                    </button> 
                )}
                <button onClick={() => setView('history')} className={`flex flex-col items-center gap-1 w-16 justify-center transition-colors ${view === 'history' ? 'text-lime-400' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <History size={22} /><span className="text-[10px] font-bold uppercase">Histórico</span>
                </button>
            </div>
        </nav>

      </div>
    </div>
  );
}