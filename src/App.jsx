//REVERT BACK TO THIS IF ANY ERROR
import Transactions from './Transactions';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  signInWithCustomToken,
  signInAnonymously,
  setPersistence,           // <--- ADDED
  browserLocalPersistence
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc,
  onSnapshot,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import { 
  PieChart, 
  Wallet, 
  Landmark,
  TrendingDown, 
  Plus, 
  Trash2, 
  LogOut, 
  ChevronLeft,
  ChevronRight,
  Settings,
  Edit2,
  Check,
  AlertCircle,
  X,
  Save,
  User,
  List,
  Target,
  AlertTriangle,
  Printer,
  FileText,
  Download,
  Calendar,
  Table,
  ShoppingCart,
  Car,
  Home,
  Zap,
  Smartphone,
  Tv,
  Coffee,
  Utensils,
  CreditCard,
  Music,
  Copy,
  PenLine,
  Search,
  ArrowUpDown,
  ArrowRight,
  BarChart3,
  FlaskConical,
  TrendingUp,
  Maximize2,
  HelpCircle,
  Menu,
  Shield,
  ChevronDown,
  RefreshCw,
  CheckCircle2,
  LinkIcon
} from 'lucide-react';

import { evaluate } from 'mathjs';


// --- JUICE ENHANCEMENTS START ---

const juiceStyles = `
  /* 1. HEARTBEAT ANIMATIONS */
  @keyframes throb-red {
    0% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.4); transform: scale(1); }
    70% { box-shadow: 0 0 0 10px rgba(244, 63, 94, 0); transform: scale(1.02); }
    100% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0); transform: scale(1); }
  }
  @keyframes breathe-green {
    0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.2); border-color: rgba(16, 185, 129, 0.3); }
    50% { box-shadow: 0 0 20px 0 rgba(16, 185, 129, 0.4); border-color: rgba(16, 185, 129, 0.6); }
    100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.2); border-color: rgba(16, 185, 129, 0.3); }
  }
  .animate-throb { animation: throb-red 1s infinite; }
  .animate-breathe { animation: breathe-green 3s infinite ease-in-out; }

  /* 2. CONFETTI PARTICLES */
  @keyframes confetti-fall {
    0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(60px) rotate(720deg); opacity: 0; }
  }
  .confetti-piece {
    position: absolute;
    top: -20px;
    width: 8px;
    height: 8px;
    animation: confetti-fall 2.5s ease-out forwards;
    z-index: 0;
  }

  /* 3. VACUUM LIST ANIMATIONS */
  .vacuum-item {
    transition: all 400ms cubic-bezier(0.25, 0.8, 0.25, 1);
    max-height: 200px; /* Adjust if your items are huge */
    opacity: 1;
    transform: translate(0, 0);
    overflow: hidden;
  }
  
  .vacuum-out {
    opacity: 0;
    max-height: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    transform: translateX(-100px);
    border: none !important;
  }
`;

// HELPER 1: ROLLING NUMBER
const RollingNumber = ({ value, currency = 'GBP', decimals = 0 }) => {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    let start = displayValue;
    let end = parseFloat(value) || 0;
    if (start === end) return;

    let duration = 800;
    let startTime = null;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      const ease = 1 - Math.pow(1 - progress, 4);
      
      const current = start + (end - start) * ease;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [value]);

  return formatCurrency(displayValue, currency, decimals);
};

// HELPER 2: TILT CARD
const TiltCard = ({ children, className }) => {
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState('');

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -3; 
    const rotateY = ((x - centerX) / centerX) * 3;

    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
    setGlare(`radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.2), transparent 40%)`);
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlare('none');
  };

  return (
    <div 
      className={`relative transition-transform duration-200 ease-out ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      <div 
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-20 mix-blend-overlay"
        style={{ background: glare }}
      />
      {children}
    </div>
  );
};

// HELPER 3: CONFETTI EXPLOSION
const ConfettiExplosion = () => {
  const particles = Array.from({ length: 30 });
  const colors = ['#10b981', '#fbbf24', '#6366f1', '#f43f5e'];
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[inherit]">
      {particles.map((_, i) => (
        <div 
          key={i} 
          className="confetti-piece"
          style={{
            left: `${Math.random() * 100}%`,
            backgroundColor: colors[Math.floor(Math.random() * colors.length)],
            animationDelay: `${Math.random() * 0.5}s`,
            animationDuration: `${1.5 + Math.random()}s`
          }} 
        />
      ))}
    </div>
  );
};

// HELPER 4: VACUUM LIST ITEM
const VacuumItem = ({ children, onRemove, className = '' }) => {
  const [isExiting, setIsExiting] = useState(false);

  const triggerExit = (e) => {
    // Stop click from bubbling up
    if (e) e.stopPropagation();
    playJuiceSound('delete')
    
    // Start animation
    setIsExiting(true);
    
    // Wait for animation (400ms) then actually delete
    setTimeout(() => {
      onRemove();
    }, 400); 
  };

  return (
    <div className={`vacuum-item ${isExiting ? 'vacuum-out' : ''} ${className}`}>
      {/* We pass the triggerExit function to the child component */}
      {typeof children === 'function' ? children(triggerExit) : children}
    </div>
  );
};

// HELPER 6: SPRING DRAWER (Mobile Bottom Sheet)
const SpringDrawer = ({ isOpen, onClose, children, title }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [offsetY, setOffsetY] = useState(0);
  const [startY, setStartY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Handle entry animation
  useEffect(() => {
    if (isOpen) {
        setIsVisible(true);
        setOffsetY(0); // Reset position
    } else {
        setTimeout(() => setIsVisible(false), 300); // Wait for exit anim
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  // PHYSICS HANDLERS
  const handleTouchStart = (e) => {
    setIsDragging(true);
    setStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const currentY = e.touches[0].clientY;
    const delta = currentY - startY;
    
    // Only allow dragging DOWN (positive delta)
    if (delta > 0) {
        e.preventDefault(); // Stop scrolling body
        setOffsetY(delta);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    // If dragged down more than 120px, close it. Otherwise spring back.
    if (offsetY > 120) {
        onClose();
    } else {
        setOffsetY(0);
    }
  };

  return (
    <div className={`fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:justify-center`}>
       {/* BACKDROP (Fades in/out) */}
       <div 
         className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
         onClick={onClose}
       />

       {/* DRAWER PANEL */}
       <div 
         className={`
            relative w-full max-w-sm bg-white shadow-2xl overflow-hidden
            sm:rounded-3xl sm:m-4 sm:translate-y-0 
            rounded-t-[2.5rem] 
            transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
         `}
         style={{ 
            // If dragging, follow finger exactly. If released, animate.
            transform: isDragging ? `translateY(${offsetY}px)` : `translateY(${isOpen ? '0%' : '100%'})`,
            transition: isDragging ? 'none' : 'transform 400ms cubic-bezier(0.32, 0.72, 0, 1)'
         }}
       >
          {/* DRAG HANDLE (Mobile Only) */}
          <div 
            className="w-full h-8 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none sm:hidden"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
             <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
          </div>

          {/* CONTENT */}
          <div className="max-h-[85vh] overflow-y-auto no-scrollbar">
             {children}
          </div>
       </div>
    </div>
  );
};

// HELPER 5: MORPH BUTTON (The Success Morph)
const MorphButton = ({ children, onClick, className = '', ...props }) => {
  const [status, setStatus] = useState('idle'); // idle, loading, success

  const handleClick = async (e) => {
     if (status !== 'idle') return;
     
     // 1. Start Loading
     setStatus('loading');
     
     // 2. Artificial wait
     await new Promise(r => setTimeout(r, 600));
     
     // 3. Show Success
     setStatus('success');
     playJuiceSound('success)');
     if (window.navigator.vibrate) window.navigator.vibrate([50, 50, 50]);

     // 4. Wait, then fire action
     setTimeout(() => {
        onClick(e); 
        setTimeout(() => setStatus('idle'), 500);
     }, 700);
  };

  return (
    <button 
       onClick={handleClick}
       disabled={status !== 'idle'}
       className={`relative transition-all duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] flex items-center justify-center overflow-hidden shadow-xl ${status === 'idle' ? className : 'w-14 rounded-full bg-emerald-500 text-white border-transparent'}`}
       style={{ minHeight: '56px' }} 
       {...props}
    >
       {/* Original Button Text */}
       <div className={`absolute w-full transition-all duration-300 transform ${status === 'idle' ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-50'}`}>
          {children}
       </div>

       {/* Loading Spinner */}
       <div className={`absolute transition-all duration-300 transform ${status === 'loading' ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}>
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
       </div>

       {/* Success Checkmark */}
       <div className={`absolute transition-all duration-300 delay-100 transform ${status === 'success' ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}>
          <Check className="w-6 h-6 stroke-[4] text-white" />
       </div>
    </button>
  );
};

// HELPER 7: AUDIO JUICE ENGINE
const playJuiceSound = (type) => {
  const sounds = {
    // A satisfying mechanical keyboard "thock" for clicks
    click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
    // A pleasant "ding" for success
    success: 'https://assets.mixkit.co/active_storage/sfx/1114/1114-preview.mp3',
    // A quick "paper crumple" for delete
    delete: 'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3',
    // A crisp switch sound for toggles
    toggle: 'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3'
  };

  const audio = new Audio(sounds[type]);
  audio.volume = 0.5; // Keep it subtle, not loud
  
  // Play and catch errors (e.g. if user hasn't interacted with page yet)
  audio.play().catch(e => console.log('Audio play blocked:', e));
};

// HELPER 8: SPOTLIGHT CARD
const SpotlightCard = ({ children, className = "", spotlightColor = "rgba(16, 185, 129, 0.25)" }) => {
  const divRef = React.useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setOpacity(1);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden bg-white rounded-[2.5rem] border border-slate-200/60 shadow-sm ${className}`}
    >
      {/* The Moving Spotlight Glow */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 40%)`,
        }}
      />
      {/* Content */}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
// --- JUICE ENHANCEMENTS END ---

// --- FIREBASE CONFIGURATION AREA ---
const YOUR_FIREBASE_KEYS = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// --- APP INITIALIZATION ---
const getFirebaseConfig = () => {
  if (YOUR_FIREBASE_KEYS.apiKey) {
    return YOUR_FIREBASE_KEYS;
  }
  return JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
};

// --- TRUELAYER CONFIG ---
const TL_CLIENT_ID = import.meta.env.TL_CLIENT_ID

const app = initializeApp(getFirebaseConfig());
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'nuha-budget-app';
const provider = new GoogleAuthProvider();

// --- CONSTANTS & DEFAULTS ---
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const FULL_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const POT_COLORS = [
  { id: 'emerald', hex: '#10b981', tailwind: 'bg-emerald-100 text-emerald-700' },
  { id: 'blue', hex: '#3b82f6', tailwind: 'bg-blue-100 text-blue-700' },
  { id: 'indigo', hex: '#6366f1', tailwind: 'bg-indigo-100 text-indigo-700' },
  { id: 'violet', hex: '#8b5cf6', tailwind: 'bg-violet-100 text-violet-700' },
  { id: 'amber', hex: '#f59e0b', tailwind: 'bg-amber-100 text-amber-700' },
  { id: 'orange', hex: '#f97316', tailwind: 'bg-orange-100 text-orange-700' },
  { id: 'cyan', hex: '#06b6d4', tailwind: 'bg-cyan-100 text-cyan-700' },
  { id: 'pink', hex: '#ec4899', tailwind: 'bg-pink-100 text-pink-700' },
  { id: 'slate', hex: '#64748b', tailwind: 'bg-slate-200 text-slate-700' },
];

const DEFAULT_FIXED_EXPENSES = [
  { id: 'fix_1', name: 'Mortgage', amount: 510.00, type: 'fixed' },
  { id: 'fix_2', name: 'Car Payment', amount: 342.93, type: 'fixed' },
  { id: 'fix_3', name: 'Indemnity Insurance', amount: 74.00, type: 'fixed' },
  { id: 'fix_4', name: 'HMRC', amount: 300.00, type: 'fixed' },
  { id: 'fix_5', name: 'iPhone', amount: 33.29, type: 'fixed' },
  { id: 'fix_6', name: 'EE', amount: 24.31, type: 'fixed' },
];

const DEFAULT_ALLOCATIONS = [
  { id: 'plan_1', name: "Nuha's Allowance", percentage: 35, color: 'bg-indigo-100 text-indigo-700 bar-indigo' },
  { id: 'plan_2', name: "Long Term Savings", percentage: 45, color: 'bg-emerald-100 text-emerald-700 bar-emerald' },
  { id: 'plan_3', name: "Holidays", percentage: 10, color: 'bg-sky-100 text-sky-700 bar-sky' },
  { id: 'plan_4', name: "Current Account", percentage: 10, color: 'bg-amber-100 text-amber-700 bar-amber' },
];

// --- HELPER FUNCTIONS ---

// --- NEW HELPER: PAYDAY LOGIC ---
const calculatePaydayLogic = (payDayStr, salaryInputted) => {
  const today = new Date();
  // Reset time to midnight to ensure clean day calculations
  today.setHours(0,0,0,0);
  
  const currentDay = today.getDate();
  const payDay = parseInt(payDayStr) || 1; 
  
  // Start with Payday of THIS month
  let targetDate = new Date(today.getFullYear(), today.getMonth(), payDay);
  targetDate.setHours(0,0,0,0);

  const hasSalary = salaryInputted && parseFloat(salaryInputted) > 0;

  // LOGIC:
  // If Today >= Payday: We passed it. Next one is Next Month.
  // If Today < Payday AND We have Salary: We are currently IN the cycle, so the money needs to last until the NEXT NEXT Payday.
  
  if (currentDay >= payDay) {
     targetDate.setMonth(targetDate.getMonth() + 1);
  } else if (hasSalary) {
     targetDate.setMonth(targetDate.getMonth() + 1);
  }
  
  const diffTime = targetDate - today;
  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return { days, targetDate };
};

const safeCalculate = (expression) => {
  try {
    if (!expression) return '';
    // mathjs.evaluate() parses the math safely without using eval() or new Function()
    const result = evaluate(String(expression));
    
    // Check if result is a valid finite number
    return isFinite(result) ? String(result) : expression;
  } catch (e) {
    // If the user types "10+" (incomplete math), just return what they typed so far
    return expression;
  }
};

// 1. Currency Formatter for Inputs
const formatNumberWithCommas = (value) => {
  if (!value) return '';
  // Remove existing commas to get raw number
  const rawValue = value.toString().replace(/,/g, '');
  // formatting
  return rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// 2. Spring Animation Styles (Add this to your existing auroraStyles string or create a new one)
const springStyles = `
  @keyframes spring-popup {
    0% { transform: scale(0.9); opacity: 0; }
    50% { transform: scale(1.02); }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes fade-slide-up {
    0% { opacity: 0; transform: translateY(10px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-slide {
    animation: fade-slide-up 0.5s ease-out forwards;
  }
  .animate-spring {
    animation: spring-popup 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
  }
  /* Active Scale Class for Buttons */
  .btn-press {
    transition: transform 0.1s;
  }
  .btn-press:active {
    transform: scale(0.95);
  }
`;




// --- UPDATED PRINT HELPER (Auto-Landscape & Virtual Paper) ---
const handlePrint = (elementId, title, isLandscape = false) => {
  const content = document.getElementById(elementId);
  if (!content) return;

  // Clone to protect original DOM
  const contentClone = content.cloneNode(true);

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap');
        
        /* 1. SCREEN PREVIEW (The "Virtual Paper" Look) */
        body { 
          font-family: 'Inter', sans-serif; 
          background-color: #f3f4f6; /* Slate-100 background */
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 40px;
          min-height: 100vh;
        }
        
        .paper-sheet {
          background: white;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          /* Enforce dimensions based on orientation */
          width: ${isLandscape ? '297mm' : '210mm'};
          min-height: ${isLandscape ? '210mm' : '297mm'};
          padding: 0; 
          box-sizing: border-box;
          margin: 0 auto;
        }

        /* 2. PRINT DIALOG CONFIGURATION */
        @page { 
          /* This forces the printer to Landscape mode automatically */
          size: ${isLandscape ? 'landscape' : 'portrait'}; 
          margin: 0; 
        }
        
        @media print { 
          body { 
            background: none; 
            padding: 0; 
            display: block; 
          }
          .paper-sheet {
            box-shadow: none;
            width: 100%;
            height: auto;
            margin: 0;
          }
          .no-print { display: none !important; }
          /* Ensure colors print correctly */
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      </style>
    </head>
    <body>
      <div class="paper-sheet">
        ${contentClone.innerHTML}
      </div>
      <script>
        // Wait 500ms for Tailwind CDN to load styles, then trigger print
        window.onload = () => { setTimeout(() => { window.print(); }, 500); };
      </script>
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
};

const formatCurrency = (amount, currency = 'GBP', decimals = 0) => {
  const localeMap = { 'GBP': 'en-GB', 'USD': 'en-US', 'EUR': 'de-DE' };
  return new Intl.NumberFormat(localeMap[currency] || 'en-GB', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
};

// Bills switched off for a month (via Configure Month) stay saved but must not count towards totals
const withoutHiddenBills = (expenses, excludedItems) =>
  (expenses || []).filter(e => !(excludedItems || []).includes(e.name));

const getMonthId = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

// --- UPGRADED HAPTIC + AUDIO FUNCTION ---
const triggerHaptic = () => {
  // 1. Play the "Thock" sound
  playJuiceSound('click');

  // 2. Vibrate the phone
  if (window.navigator && window.navigator.vibrate) {
    window.navigator.vibrate(10);
  }
};

const openReportInNewTab = (elementId, title) => {
  const element = document.getElementById(elementId);
  if (!element) return;
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        body { background-color: white; padding: 20px; font-family: sans-serif; -webkit-print-color-adjust: exact; } 
        @media print { 
          body { padding: 0; margin: 0; } 
          /* Force hide elements with no-print class */
          .no-print, .print\\:hidden { display: none !important; } 
        }
      </style>
    </head>
    <body>
      <div class="max-w-4xl mx-auto print:w-full">${element.innerHTML}</div>
      
      <div class="fixed bottom-4 right-4 no-print print:hidden flex gap-2 z-50">
        <button onclick="window.print()" class="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition">
          Print / Save as PDF
        </button>
      </div>
    </body>
    </html>`;
  const blob = new Blob([htmlContent], { type: 'text/html' });
  window.open(URL.createObjectURL(blob), '_blank');
};

const getExpenseIcon = (name) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('netflix') || lowerName.includes('sky') || lowerName.includes('tv') || lowerName.includes('prime')) return Tv;
  if (lowerName.includes('food') || lowerName.includes('tesco') || lowerName.includes('asda') || lowerName.includes('lidl') || lowerName.includes('sainsbury')) return ShoppingCart;
  if (lowerName.includes('car') || lowerName.includes('fuel') || lowerName.includes('petrol') || lowerName.includes('uber') || lowerName.includes('train')) return Car;
  if (lowerName.includes('rent') || lowerName.includes('mortgage') || lowerName.includes('house')) return Home;
  if (lowerName.includes('electric') || lowerName.includes('gas') || lowerName.includes('water')) return Zap;
  if (lowerName.includes('phone') || lowerName.includes('mobile') || lowerName.includes('ee')) return Smartphone;
  if (lowerName.includes('coffee') || lowerName.includes('cafe')) return Coffee;
  if (lowerName.includes('restaurant') || lowerName.includes('eat') || lowerName.includes('lunch')) return Utensils;
  if (lowerName.includes('spotify') || lowerName.includes('music')) return Music;
  return CreditCard;
};

// --- CHART COMPONENTS ---

// REPLACEMENT FOR SimpleLineChart
const SimpleLineChart = ({ data, dataKey, color, secondDataKey = null, secondColor = null, height = 64, showArea = false }) => {
  if (!data || data.length === 0) return null;
  
  // Calculate range based on ONE or BOTH keys to ensure lines scale together
  const values1 = data.map(d => d[dataKey]);
  const values2 = secondDataKey ? data.map(d => d[secondDataKey]) : [];
  const allValues = [...values1, ...values2];

  const max = Math.max(...allValues, 1);
  const range = max - 0; // Min is 0
  
  const getPoints = (vals) => vals.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((val / range) * 100);
    return `${x},${y}`;
  }).join(' ');

  const points1 = getPoints(values1);
  const areaPoints = `0,100 ${points1} 100,100`;

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
      {showArea && (
         <polygon points={areaPoints} fill={color} fillOpacity="0.2" />
      )}
      
      {/* SECONDARY LINE (Target) - Rendered behind with dashes */}
      {secondDataKey && (
        <polyline 
            fill="none" 
            stroke={secondColor} 
            strokeWidth="2" 
            strokeDasharray="4 4"
            points={getPoints(values2)} 
            strokeLinecap="round" 
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="opacity-60"
        />
      )}

      {/* PRIMARY LINE (Actual) */}
      <polyline 
        fill="none" 
        stroke={color} 
        strokeWidth="3" 
        points={points1} 
        strokeLinecap="round" 
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {/* Dots for Primary */}
      {values1.map((val, i) => {
         const x = (i / (values1.length - 1)) * 100;
         const y = 100 - ((val / range) * 100);
         return <circle key={i} cx={x} cy={y} r="1.5" fill="white" stroke={color} strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      })}
    </svg>
  );
};

const BarChart = ({ data, dataKey, color, height = 100 }) => {
  const max = Math.max(...data.map(d => d[dataKey]), 100);
  
  return (
    <div className="flex items-end justify-between gap-1 h-full w-full">
      {data.map((d, i) => {
        const h = Math.max(5, (d[dataKey] / max) * 100);
        return (
          <div key={i} className="flex flex-col items-center flex-1 h-full justify-end group relative">
            <div 
              className={`w-full max-w-[20px] rounded-t-md transition-all duration-500 ${color}`}
              style={{ height: `${h}%` }}
            ></div>
            <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-slate-800 text-white text-[10px] px-1 rounded pointer-events-none whitespace-nowrap z-10">
               {d.label}: {Math.round(d[dataKey])}
            </div>
          </div>
        )
      })}
    </div>
  );
};

const MultiBarChart = ({ data, keys, colors }) => {
  const max = Math.max(...data.map(d => Math.max(d[keys[0]], d[keys[1]])), 100);

  return (
    <div className="flex items-end justify-between gap-2 h-full w-full px-1">
      {data.map((d, i) => {
        const h1 = Math.max(2, (d[keys[0]] / max) * 100);
        const h2 = Math.max(2, (d[keys[1]] / max) * 100);
        
        // NEW: Check if the colours provided are hex codes or Tailwind classes
        const isColor1Hex = colors[0]?.startsWith('#');
        const isColor2Hex = colors[1]?.startsWith('#');

        return (
          <div key={i} className="flex flex-col items-center justify-end flex-1 h-full gap-1 group relative">
             <div className="flex items-end gap-[1px] w-full justify-center h-full">
                
                {/* Target Bar */}
                <div 
                  style={{ height: `${h1}%`, backgroundColor: isColor1Hex ? colors[0] : undefined }} 
                  className={`flex-1 max-w-[12px] rounded-t-sm ${!isColor1Hex ? colors[0] : ''} opacity-80`}
                ></div>
                
                {/* Actual Bar (FIXED) */}
                <div 
                  style={{ height: `${h2}%`, backgroundColor: isColor2Hex ? colors[1] : undefined }} 
                  className={`flex-1 max-w-[12px] rounded-t-sm ${!isColor2Hex ? colors[1] : ''}`}
                ></div>

             </div>
             <div className="text-[8px] text-slate-400 mt-1">{d.label}</div>
             
             {/* Tooltip */}
             <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-slate-800 text-white text-[10px] p-2 rounded pointer-events-none z-10">
                 <div className="font-bold mb-1">{d.fullLabel}</div>
                 <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${!isColor1Hex ? colors[0] : ''}`} style={{ backgroundColor: isColor1Hex ? colors[0] : undefined }}></span> 
                    Target: {Math.round(d[keys[0]])}
                 </div>
                 <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${!isColor2Hex ? colors[1] : ''}`} style={{ backgroundColor: isColor2Hex ? colors[1] : undefined }}></span> 
                    Actual: {Math.round(d[keys[1]])}
                 </div>
             </div>
          </div>
        )
      })}
    </div>
  );
};

// --- ANALYTICS DASHBOARD (FIXED WITH POT CREATION DATES) ---
const AnalyticsDashboard = ({ user, onClose, currency, allocationRules }) => {
  const [history, setHistory] = useState([]);
  const [timeRange, setTimeRange] = useState('6M'); // 3M, 6M, 12M, ALL
  const [loading, setLoading] = useState(true);
  const [selectedPot, setSelectedPot] = useState(null);
  const [showTargets, setShowTargets] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      // Guard: If we don't have rules yet, wait.
      if (!allocationRules || allocationRules.length === 0) return;

      try {
        const colRef = collection(db, 'artifacts', appId, 'users', user.uid, 'budgetData');
        const snapshot = await getDocs(colRef);
        let rawData = [];
        
        snapshot.forEach(doc => {
          const val = doc.data();
          const salary = parseFloat(val.salary) || 0;
          const activeExpenses = withoutHiddenBills(val.expenses, val.excludedItems);
          const expensesTotal = activeExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
          const remainder = Math.max(0, salary - expensesTotal);
          const actuals = val.actualSavings || {};
          
          // --- SMART MAPPING LOGIC ---
          const monthRules = val.allocationRules || [];
          const nameToIdMap = {};
          const activePotIdsAndNames = new Set(); // NEW: Track if pot existed this month

          monthRules.forEach(r => {
             if (r.name && r.id) {
               const lowerName = r.name.toLowerCase().trim();
               nameToIdMap[lowerName] = r.id;
               activePotIdsAndNames.add(r.id);
               activePotIdsAndNames.add(lowerName);
             }
          });

          // 2. Calculate target vs actual for each CURRENT pot
          const potData = {};
          allocationRules.forEach(rule => {
             let actualVal = 0;
             const ruleNameLower = rule.name.toLowerCase().trim();
             
             // Try A: Direct ID Match (Best)
             if (actuals[rule.id] !== undefined) {
                actualVal = parseFloat(actuals[rule.id]);
             } 
             // Try B: Name Match (Fallback)
             else {
                const historicalId = nameToIdMap[ruleNameLower];
                if (historicalId && actuals[historicalId] !== undefined) {
                   actualVal = parseFloat(actuals[historicalId]);
                }
             }
             
             // Check if pot was in the rules for this month, or if money was put in it
             const potExists = activePotIdsAndNames.has(rule.id) || activePotIdsAndNames.has(ruleNameLower) || actualVal > 0;

             potData[rule.id] = {
                 target: potExists ? (remainder * (rule.percentage / 100)) : 0, // 0 target if didn't exist
                 actual: actualVal || 0,
                 exists: potExists // Tag the month so graphs and averages can filter it
             };
          });

          // Only push if there is some meaningful data
          if (salary > 0) {
            rawData.push({
              id: doc.id, // YYYY-MM
              label: MONTH_NAMES[parseInt(doc.id.split('-')[1]) - 1],
              fullLabel: `${FULL_MONTH_NAMES[parseInt(doc.id.split('-')[1]) - 1]} ${doc.id.split('-')[0]}`,
              salary,
              expenses: expensesTotal,
              rawExpenses: activeExpenses,
              remainder,
              pots: potData
            });
          }
        });
        
        rawData.sort((a, b) => a.id.localeCompare(b.id));
        setHistory(rawData);
      } catch (e) {
        console.error("Analytics Error:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user, allocationRules]); // Recalculate when rules change

  // Filter Data based on Time Range
  const filteredData = useMemo(() => {
    if (timeRange === 'ALL') return history;
    const months = parseInt(timeRange.replace('M', ''));
    return history.slice(-months);
  }, [history, timeRange]);

  // 1. Pot-Specific Projections (UPDATED)
  const potProjections = useMemo(() => {
    const projections = {};
    if (filteredData.length === 0) return {};

    allocationRules.forEach(rule => {
      // NEW: Only look at months where this specific pot existed
      const activeMonths = filteredData.filter(m => m.pots[rule.id]?.exists);
      
      // Prevent dividing by zero if the pot was just created and has no historical data yet
      const monthCount = activeMonths.length > 0 ? activeMonths.length : 1;

      const totalActualForPot = activeMonths.reduce((sum, m) => {
        const val = m.pots[rule.id]?.actual || 0;
        return sum + val;
      }, 0);
      
      const avg = totalActualForPot / monthCount; // Averages based on active months only!
      
      projections[rule.id] = {
        avg: avg,
        sixMonths: avg * 6,
        oneYear: avg * 12,
        fiveYears: avg * 60
      };
    });
    return projections;
  }, [filteredData, allocationRules]);
  
  // 2. Variance Calculations
  const getVariance = (key) => {
      if (filteredData.length < 2) return null;
      const current = filteredData[filteredData.length - 1][key];
      const previous = filteredData[filteredData.length - 2][key];
      if (previous === 0) return null;
      return ((current - previous) / previous) * 100;
  };
  
  const incomeVar = getVariance('salary');
  const expenseVar = getVariance('expenses');

  // --- NEW: DEEP DIVE INSIGHTS CALCULATOR ---
  const insights = useMemo(() => {
    if (filteredData.length === 0) return { mortgageTotal: 0, ccTotal: 0, topExpenses: [] };
    
    let mTotal = 0;
    let cTotal = 0;
    const expenseMap = {};

    filteredData.forEach(month => {
        (month.rawExpenses || []).forEach(exp => {
            const amt = parseFloat(exp.amount) || 0;
            
            // 1. Tally Debts
            if (exp.type === 'mortgage') mTotal += amt;
            if (exp.type === 'credit_card') cTotal += amt;
            
            // 2. Tally Standard Outgoings (Exclude debts from the "Top Expenses" list to focus on lifestyle)
            if (exp.type === 'fixed' || exp.type === 'variable') {
               if (!expenseMap[exp.name]) {
                   expenseMap[exp.name] = { name: exp.name, total: 0, logo: exp.logo };
               }
               expenseMap[exp.name].total += amt;
            }
        });
    });

    // Sort to find the top 3 highest average expenses
    const top = Object.values(expenseMap)
        .map(e => ({ ...e, avg: e.total / filteredData.length }))
        .sort((a, b) => b.avg - a.avg)
        .slice(0, 3);

    return { mortgageTotal: mTotal, ccTotal: cTotal, topExpenses: top };
  }, [filteredData]);

  if (loading) return <div className="fixed inset-0 z-[100] bg-white flex items-center justify-center font-bold text-slate-500">Loading Analytics...</div>;

  return (
    <div className="fixed inset-0 bg-slate-50 z-[60] overflow-y-auto animate-in fade-in slide-in-from-bottom-8">
      
      {/* Header */}
      <div className="bg-white p-4 sticky top-0 z-20 shadow-sm flex justify-between items-center">
        <h2 className="font-bold text-lg flex items-center gap-2 text-slate-800">
          <BarChart3 className="w-5 h-5 text-emerald-500" /> Analytics
        </h2>
        
        <div className="flex bg-slate-100 p-1 rounded-lg">
           {['3M', '6M', '12M', 'ALL'].map(r => (
             <button 
               key={r}
               onClick={() => setTimeRange(r)}
               className={`px-3 py-1 text-xs font-bold rounded-md transition ${timeRange === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
             >
               {r}
             </button>
           ))}
        </div>

        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full">
          <X className="w-5 h-5 text-slate-500" />
        </button>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6 pb-20">
        
        {filteredData.length === 0 ? (
           <div className="text-center py-20 text-slate-400">
             <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-20" />
             <p className="font-bold">No data found</p>
             <p className="text-xs mt-2">Make sure you have saved at least one month of data.</p>
           </div>
        ) : (
          <>
            {/* PROJECTION CARDS */}
            <div className="mb-6">
               <h3 className="text-sm font-bold text-slate-800 mb-3 px-2 flex items-center gap-2">
                 <TrendingUp className="w-4 h-4 text-emerald-500" /> Future Projections
               </h3>
               <div className="flex gap-4 overflow-x-auto pb-4 px-2 -mx-2 no-scrollbar snap-x">
                 {allocationRules.map(rule => {
                    const proj = potProjections[rule.id] || { avg: 0, sixMonths: 0, oneYear: 0, fiveYears: 0 };
                    
                    let colorHex = '#64748b'; 
                    if (rule.hex) colorHex = rule.hex; 

                    return (
                       <div key={rule.id} className="min-w-[280px] bg-slate-900 text-white p-5 rounded-2xl shadow-lg relative overflow-hidden snap-center flex-shrink-0 border border-slate-800">
                          <div 
                            className="absolute top-0 right-0 w-32 h-32 rounded-full -mr-10 -mt-10 blur-xl opacity-20"
                            style={{ backgroundColor: colorHex }}
                          ></div>
                          
                          <div className="relative z-10">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                   <div className="text-[10px] font-bold opacity-60 uppercase tracking-wider mb-1">Projecting</div>
                                   <h4 className="font-bold text-lg leading-tight truncate max-w-[140px]" title={rule.name}>{rule.name}</h4>
                                </div>
                                <div className="text-right">
                                   <div className="text-[10px] font-bold opacity-60 uppercase tracking-wider mb-1">Avg/Mo</div>
                                   <div className="font-mono text-emerald-400 font-bold">{formatCurrency(proj.avg, currency)}</div>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
                                  <div>
                                     <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">6 Months</div>
                                     <div className="font-bold text-sm">{formatCurrency(proj.sixMonths, currency)}</div>
                                  </div>
                                  <div>
                                     <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">1 Year</div>
                                     <div className="font-bold text-sm">{formatCurrency(proj.oneYear, currency)}</div>
                                  </div>
                                  <div>
                                     <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">5 Years</div>
                                     <div className="font-bold text-sm">{formatCurrency(proj.fiveYears, currency)}</div>
                                  </div>
                              </div>
                          </div>
                       </div>
                    );
                 })}
               </div>
            </div>

            {/* 1. SALARY GRAPH */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
               <div className="flex justify-between items-center mb-4">
                 <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Income Trend</h3>
                    {incomeVar !== null && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${incomeVar >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {incomeVar >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(incomeVar).toFixed(1)}%
                        </span>
                    )}
                 </div>
                 <span className="text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-lg">
                   Avg: {formatCurrency(filteredData.reduce((a,b)=>a+b.salary,0)/filteredData.length, currency)}
                 </span>
               </div>
               <div className="h-32">
                  <SimpleLineChart data={filteredData} dataKey="salary" color="#10b981" showArea={true} />
               </div>
               <div className="flex justify-between mt-2 px-1">
                  {filteredData.map((d, i) => (
                    <span key={i} className="text-[10px] text-slate-400 font-mono">{d.label}</span>
                  ))}
               </div>
            </div>

            {/* 2. EXPENSES GRAPH */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
               <div className="flex justify-between items-center mb-4">
                 <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Monthly Expenses</h3>
                    {expenseVar !== null && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${expenseVar <= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {expenseVar > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(expenseVar).toFixed(1)}%
                        </span>
                    )}
                 </div>
                 <span className="text-rose-500 text-xs font-bold bg-rose-50 px-2 py-1 rounded-lg">
                    Avg: {formatCurrency(filteredData.reduce((a,b)=>a+b.expenses,0)/filteredData.length, currency)}
                 </span>
               </div>
               <div className="h-32">
                  <BarChart data={filteredData} dataKey="expenses" color="bg-rose-400" />
               </div>
                <div className="flex justify-between mt-2 px-1">
                  {filteredData.map((d, i) => (
                    <span key={i} className="text-[10px] text-slate-400 font-mono">{d.label}</span>
                  ))}
               </div>
            </div>

            {/* --- NEW: INSIGHTS & HIGHLIGHTS GRID --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
               
               {/* 2A. Highest Outgoings */}
               <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                     <TrendingDown className="w-4 h-4 text-rose-500" />
                     <h3 className="text-sm font-bold text-slate-800">Highest Outgoings</h3>
                  </div>
                  <div className="space-y-3 flex-1 justify-center flex flex-col">
                     {insights.topExpenses.length > 0 ? insights.topExpenses.map((exp, i) => (
                        <div key={i} className="flex justify-between items-center">
                           <div className="flex items-center gap-3">
                              <span className="text-xs font-bold text-slate-300 w-3">{i + 1}.</span>
                              {exp.logo ? (
                                 <img src={exp.logo} className="w-6 h-6 rounded-md object-contain mix-blend-multiply" alt={exp.name} /> 
                              ) : (
                                 <div className="w-6 h-6 bg-slate-100 rounded-md flex items-center justify-center text-[10px] font-bold text-slate-400">{exp.name.charAt(0)}</div>
                              )}
                              <span className="text-sm font-bold text-slate-700 truncate max-w-[100px] sm:max-w-[140px]">{exp.name}</span>
                           </div>
                           <span className="text-sm font-bold text-slate-800">
                              {formatCurrency(exp.avg, currency)} <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                           </span>
                        </div>
                     )) : (
                        <p className="text-xs text-slate-400 italic text-center">Not enough expense data yet.</p>
                     )}
                  </div>
               </div>

               {/* 2B. Debt & Liabilities Tracking (Only shows if they have them) */}
               {(insights.mortgageTotal > 0 || insights.ccTotal > 0) && (
                  <div className="bg-slate-900 p-5 rounded-2xl shadow-lg border border-slate-800 flex flex-col justify-center relative overflow-hidden">
                     {/* Decoration */}
                     <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/20 rounded-full blur-xl"></div>
                     
                     <div className="flex items-center gap-2 mb-4 relative z-10">
                        <Shield className="w-4 h-4 text-blue-400" />
                        <h3 className="text-sm font-bold text-white">Debt Contributions</h3>
                     </div>
                     <div className="space-y-4 relative z-10">
                         {insights.mortgageTotal > 0 && (
                             <div>
                                 <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">Mortgage Paid ({timeRange})</p>
                                 <p className="text-2xl font-black text-blue-400 tracking-tight">{formatCurrency(insights.mortgageTotal, currency)}</p>
                             </div>
                         )}
                         {insights.ccTotal > 0 && (
                             <div>
                                 <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-0.5">Credit Cards Paid ({timeRange})</p>
                                 <p className="text-2xl font-black text-purple-400 tracking-tight">{formatCurrency(insights.ccTotal, currency)}</p>
                             </div>
                         )}
                     </div>
                  </div>
               )}
            </div>

            {/* 3. POTS MINI GRAPHS GRID */}
            <div>
              <div className="flex justify-between items-end mb-3 px-2">
                  <h3 className="text-sm font-bold text-slate-800">Savings Performance</h3>
                  
                  {/* TOGGLE BUTTON */}
                  <button 
                    onClick={() => setShowTargets(!showTargets)}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all flex items-center gap-2 ${showTargets ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
                  >
                     {showTargets ? "Hide Targets" : "Show vs Target"}
                  </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                 {allocationRules.map(rule => {
                    // NEW: Filter out months where the pot didn't exist before mapping!
                    const potHistory = filteredData
                        .filter(d => d.pots[rule.id]?.exists)
                        .map(d => ({ 
                            label: d.label, 
                            value: d.pots[rule.id]?.actual || 0,
                            target: d.pots[rule.id]?.target || 0 
                        }));
                        
                    const totalSaved = potHistory.reduce((sum, x) => sum + x.value, 0);
                    let color = rule.hex || '#64748b';

                    return (
                      <button 
                        key={rule.id}
                        onClick={() => setSelectedPot({ ...rule, colorCode: color })}
                        className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-300 transition text-left group"
                      >
                         <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-bold text-slate-500 truncate max-w-[80px]">{rule.name}</span>
                            <Maximize2 className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />
                         </div>
                         <div className="h-12 mb-2">
                            {potHistory.length > 0 ? (
                                <SimpleLineChart 
                                    data={potHistory} 
                                    dataKey="value" 
                                    color={color}
                                    secondDataKey={showTargets ? "target" : null}
                                    secondColor="#94a3b8" 
                                />
                            ) : (
                                <div className="h-full flex items-center text-[10px] text-slate-400">No data yet</div>
                            )}
                         </div>
                         <div className="text-lg font-bold text-slate-800">{formatCurrency(totalSaved, currency)}</div>
                         <div className="text-[10px] text-slate-400">
                             {showTargets ? (
                                <span className="flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> vs Target
                                </span>
                             ) : `Total Saved (${potHistory.length}m)`}
                         </div>
                      </button>
                    );
                 })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* POT DETAIL MODAL */}
      {selectedPot && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                 <div>
                    <h3 className="font-bold text-lg text-slate-800">{selectedPot.name}</h3>
                    <p className="text-xs text-slate-500">Target vs Actual</p>
                 </div>
                 <button onClick={() => setSelectedPot(null)} className="p-2 hover:bg-slate-200 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6">
              <div className="h-64 w-full">
                    {/* NEW: Filter MultiBarChart to only show relevant active months */}
                    <MultiBarChart 
                       data={filteredData
                         .filter(d => d.pots[selectedPot.id]?.exists)
                         .map(d => ({
                          label: d.label,
                          fullLabel: d.fullLabel,
                          target: d.pots[selectedPot.id]?.target || 0,
                          actual: d.pots[selectedPot.id]?.actual || 0
                       }))}
                       keys={['target', 'actual']}
                       colors={['bg-slate-400', selectedPot.colorCode]} 
                    />
                 </div>
                 <div className="flex justify-center gap-6 mt-6">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                       <div className="w-3 h-3 bg-slate-400 rounded-sm"></div> Target
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                       <div className={`w-3 h-3 rounded-sm`} style={{ backgroundColor: selectedPot.colorCode }}></div> Actual
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

// --- TOAST COMPONENT ---
const Toast = ({ message, onClose }) => (
  <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl z-[100] animate-in slide-in-from-bottom-4 fade-in duration-300 flex items-center gap-3">
    <div className="bg-emerald-500 rounded-full p-1">
      <Check className="w-3 h-3 text-slate-900" />
    </div>
    <span className="font-medium text-sm">{message}</span>
  </div>
);

// --- ADD EXPENSE MODAL (SMART: Drawer on Mobile, Modal on Desktop) ---
const AddExpenseModal = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [logo, setLogo] = useState(null); 

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
        setName('');
        setAmount('');
        setLogo(null);
    }
  }, [isOpen]);

  // Handle Form Logic
  const handleFormSubmit = (e) => { e.preventDefault(); };
  
  const content = (
    <div className="bg-white">
        {/* Header (Hidden on mobile usually, but good for context) */}
        <div className="px-6 pb-2 pt-2 sm:pt-6 sm:border-b sm:border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-800">New Expense</h3>
          {/* Close button only for desktop/modal view */}
          <button onClick={onClose} className="hidden sm:block p-2 hover:bg-slate-200 rounded-full transition">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        
        {/* Form Inputs */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-5 pb-2">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Bill Name</label>
            <div id="input-expense-name">
              <BrandSearchInput 
                autoFocus={false}
                placeholder="e.g. Netflix, Tesco..." 
                className="w-full p-4 rounded-2xl bg-slate-50 border-none text-xl font-medium text-slate-800 placeholder-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all focus:bg-white"
                value={name}
                onChange={setName}
                onSelectBrand={(brandName, brandLogo) => {
                  setName(brandName);
                  setLogo(brandLogo);
                }}

                // ADD THESE TWO LINES:
                selectedLogo={logo}
                onClearLogo={() => setLogo(null)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">One-Off Expense Amount</label>
            <div className="relative" id="input-expense-amount">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-400">£</span>
              <input 
                type="text" 
                inputMode="decimal" // Better keyboard on mobile
                placeholder="0.00" 
                className="w-full pl-10 p-4 rounded-2xl bg-slate-50 border-none text-2xl font-bold text-slate-800 placeholder-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all focus:bg-white"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>
        </form>

        {/* JUICE FOOTER */}
        <div className="p-6 pt-4 border-t border-slate-50 bg-white sm:bg-slate-50 flex gap-3 pb-8 sm:pb-6">
             <button 
               onClick={onClose}
               className="flex-1 py-4 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition"
             >
               Cancel
             </button>
             
             <MorphButton 
               disabled={!name || !amount} 
               onClick={() => {
                  onSave(name, safeCalculate(amount), logo);
               }}
               className={`flex-[2] py-4 rounded-xl font-bold text-white shadow-lg transition-all ${(!name || !amount) ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800 hover:shadow-2xl'}`}
             >
               Save Bill
             </MorphButton>
        </div>
    </div>
  );

  return (
      <SpringDrawer isOpen={isOpen} onClose={onClose}>
          {content}
      </SpringDrawer>
  );
};

// --- SANDBOX INFO MODAL ---
const SandboxInfoModal = ({ onClose, onConfirm }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4 animate-in fade-in">
    <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl scale-100 animate-in zoom-in-95 duration-200 p-6 text-center">
      <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
        <FlaskConical className="w-8 h-8 text-indigo-600" />
      </div>
      <h3 className="font-bold text-xl text-slate-800 mb-2">Simulation Mode</h3>
      <p className="text-slate-500 text-sm mb-6">
        Enter a safe playground where you can change salaries, add huge expenses, or delete bills to test "What If" scenarios.
        <br/><br/>
        <strong>Nothing you do here will be saved.</strong>
      </p>
      <div className="flex gap-3">
        <button onClick={onClose} className="flex-1 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition">
          Cancel
        </button>
        <button onClick={onConfirm} className="flex-1 py-3 rounded-xl font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg transition">
          Enter Sandbox
        </button>
      </div>
    </div>
  </div>
);

// --- FIND THIS COMPONENT AND REPLACE IT ---
const BrandSearchInput = ({ value, onChange, onSelectBrand, placeholder, className, autoFocus, selectedLogo, onClearLogo }) => {
  const [results, setResults] = useState([]);
  const [isFocused, setIsFocused] = useState(false); 
  
  const SECRET_KEY = import.meta.env.VITE_LOGO_DEV_SECRET_KEY;
  const PUBLIC_KEY = import.meta.env.VITE_LOGO_DEV_PUBLIC_KEY;

  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      // STOP SEARCHING IF A LOGO IS ALREADY LOCKED IN
      if (selectedLogo || value.length < 2) {
        setResults([]);
        return;
      }
      
      try {
        const response = await fetch(`https://api.logo.dev/search?q=${encodeURIComponent(value)}`, {
          headers: { 'Authorization': `Bearer ${SECRET_KEY}` }
        });
        const data = await response.json();
        setResults(data.slice(0, 5)); 
      } catch (e) {
        console.error("Logo search failed", e);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [value, selectedLogo]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (results.length > 0 && !selectedLogo) {
         const brand = results[0];
         const logoUrl = `https://img.logo.dev/${brand.domain}?token=${PUBLIC_KEY}`;
         onSelectBrand(brand.name, logoUrl);
      } else if (value.length > 0) {
         onSelectBrand(value, selectedLogo || null);
      }
      e.currentTarget.blur();
    }
  };

  return (
    <div className="relative">
      {/* THE LOGO LOCK PILL */}
      {selectedLogo && (
         <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center bg-white border border-slate-200 rounded-lg p-1 pr-1.5 shadow-sm z-10 animate-in zoom-in-95">
            <img src={selectedLogo} alt="Locked Logo" className="w-5 h-5 object-contain rounded bg-white" />
            <button 
              type="button" 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); if(onClearLogo) onClearLogo(); }}
              className="ml-1 text-slate-400 hover:text-rose-500 transition"
            >
               <X className="w-3 h-3" />
            </button>
         </div>
      )}

      <input 
        autoFocus={autoFocus}
        type="text" 
        placeholder={placeholder} 
        // Force left padding to make room for the logo pill if it exists
        className={`${className} ${selectedLogo ? '!pl-[4.5rem]' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 200)} 
        onKeyDown={handleKeyDown}
      />
      
      {/* ONLY SHOW DROPDOWN IF FOCUSED AND NO LOGO IS LOCKED */}
      {isFocused && !selectedLogo && value.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white shadow-xl rounded-xl border border-slate-100 mt-1 z-50 overflow-hidden max-h-60 overflow-y-auto">
          
          <button
            className="w-full text-left p-3 hover:bg-emerald-50 flex items-center gap-3 transition border-b border-slate-50 group"
            onClick={() => onSelectBrand(value, null)}
          >
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 p-1 flex items-center justify-center text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition">
                <Plus className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-800 text-sm group-hover:text-emerald-700">Add "{value}" Manually</div>
              <div className="text-xs text-slate-400">No logo</div>
            </div>
          </button>

          {results.map((brand, i) => (
            <button
              key={i}
              className="w-full text-left p-3 hover:bg-slate-50 flex items-center gap-3 transition border-b border-slate-50 last:border-0"
              onClick={() => {
                const logoUrl = `https://img.logo.dev/${brand.domain}?token=${PUBLIC_KEY}`;
                onSelectBrand(brand.name, logoUrl);
              }}
            >
              <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 p-1 flex items-center justify-center bg-white">
                 <img src={`https://img.logo.dev/${brand.domain}?token=${PUBLIC_KEY}`} className="w-full h-full object-contain" alt="" />
              </div>
              <div>
                <div className="font-bold text-slate-800 text-sm">{brand.name}</div>
                <div className="text-xs text-slate-400">{brand.domain}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};



// --- OTHER COMPONENTS ---

// --- NEW: INTERACTIVE BUDGET WHEEL ---
const BudgetWheel = ({ salary, expenses, allocations, currency, onSliceClick, activeSlice, bankColor }) => {
  if (!salary || parseFloat(salary) <= 0) return null;

  // NEW: State for Hover Effects
  const [hoveredSlice, setHoveredSlice] = useState(null);

  const salaryNum = parseFloat(salary);
  const totalExpenses = expenses.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const expensesPercent = Math.min(100, (totalExpenses / salaryNum) * 100);
  const remainderPercentOfTotal = 100 - expensesPercent;

  // ... (Keep existing segment calculation logic) ...
  let currentDegree = 0;
  const segments = [];
  const crossPattern = "repeating-linear-gradient(45deg, #e2e8f0 0, #e2e8f0 1px, transparent 0, transparent 6px), repeating-linear-gradient(-45deg, #e2e8f0 0, #e2e8f0 1px, transparent 0, transparent 6px)";

  const addSegment = (id, percent, color) => {
    const degrees = (percent / 100) * 360;
    // Highlight logic: if hovering, dim others. If active, hide others.
    let segmentColor = color;
    if (activeSlice && activeSlice !== id) segmentColor = 'transparent';
    else if (hoveredSlice && hoveredSlice !== id && !activeSlice) segmentColor = `${color}80`; // Dim colors not hovered
    
    segments.push(`${segmentColor} ${currentDegree}deg ${currentDegree + degrees}deg`);
    currentDegree += degrees;
  };

  // 1. Expenses Slice
  addSegment('expenses', expensesPercent, '#ef4444'); 
  
  // 2. Pot Slices
  allocations.forEach(plan => {
    const planPercentOfTotal = (plan.percentage / 100) * remainderPercentOfTotal;
    addSegment(plan.id, planPercentOfTotal, plan.hex || '#10b981');
  });
  
  // 3. Remainder Slice
  const remainderColor = bankColor || '#64748b';
  if (currentDegree < 360) {
      const isCurrentAccountActive = activeSlice === 'current_account';
      const isCurrentAccountHovered = hoveredSlice === 'current_account';
      
      let color = remainderColor;
      if (activeSlice && !isCurrentAccountActive) color = 'transparent';
      else if (hoveredSlice && !isCurrentAccountHovered && !activeSlice) color = `${remainderColor}80`;

      segments.push(`${color} ${currentDegree}deg 360deg`);
  }
  
  const conic = `conic-gradient(${segments.join(', ')})`;
  const finalBackground = activeSlice ? `${conic}, ${crossPattern}` : conic;

  // --- DYNAMIC LABEL LOGIC ---
  // Priority: Hovered > Active > Default
  const targetSlice = hoveredSlice || activeSlice;
  
  let centerLabel = "Net Salary";
  let centerAmount = formatCurrency(salaryNum, currency);
  
  if (targetSlice === 'expenses') {
      centerLabel = "Total Expenses";
      centerAmount = formatCurrency(totalExpenses, currency);
  } else if (targetSlice === 'current_account') {
      centerLabel = "Current Account";
      const remainder = salaryNum - totalExpenses;
      const allocatedAmount = allocations.reduce((sum, p) => sum + (remainder * (p.percentage / 100)), 0);
      centerAmount = formatCurrency(remainder - allocatedAmount, currency);
  } else if (targetSlice) {
      const plan = allocations.find(p => p.id === targetSlice);
      if (plan) {
          centerLabel = plan.name;
          const remainder = salaryNum - totalExpenses;
          const amount = remainder * (plan.percentage / 100);
          centerAmount = formatCurrency(amount, currency);
      }
  }

  return (
    <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center relative overflow-hidden h-full">
      <div className="flex justify-between w-full mb-6">
         <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Where your money goes</h3>
         {(activeSlice || hoveredSlice) && (
             <button onClick={() => onSliceClick(null)} className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 font-bold hover:bg-slate-200">
                 {activeSlice ? 'Reset View' : 'Peek View'}
             </button>
         )}
      </div>
      
      {/* WHEEL INTERACTION AREA */}
      <div className="relative w-56 h-56 transition-transform duration-500 hover:scale-105">
        <div className="w-full h-full rounded-full transition-all duration-300 ease-out shadow-inner" style={{ background: finalBackground }}></div>
        
        {/* CENTER TEXT */}
        <div className="absolute inset-2 bg-white rounded-full flex flex-col items-center justify-center shadow-lg">
           <div className="text-center animate-in fade-in zoom-in duration-200 key={targetSlice}">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wide block mb-1">{centerLabel}</span>
              <span className="text-2xl font-black text-slate-800 tracking-tight">{centerAmount}</span>
           </div>
        </div>
      </div>
      
      {/* LEGEND BUTTONS (Update onMouseEnter to set hover) */}
      <div className="flex flex-wrap justify-center gap-2 mt-8 w-full">
        <button 
            onMouseEnter={() => setHoveredSlice('expenses')}
            onMouseLeave={() => setHoveredSlice(null)}
            onClick={() => onSliceClick(activeSlice === 'expenses' ? null : 'expenses')}
            className={`btn-press flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200
                ${activeSlice === 'expenses' 
                    ? 'bg-rose-50 border-rose-200 ring-2 ring-rose-100 scale-105 shadow-sm' 
                    : activeSlice ? 'opacity-40 grayscale border-transparent' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}
        >
          <div className="w-3 h-3 rounded-full bg-[#ef4444]"></div>
          <span className={`text-xs font-bold ${activeSlice === 'expenses' ? 'text-rose-700' : 'text-slate-600'}`}>Expenses</span>
        </button>

        <button 
            onMouseEnter={() => setHoveredSlice('current_account')}
            onMouseLeave={() => setHoveredSlice(null)}
            onClick={() => onSliceClick(activeSlice === 'current_account' ? null : 'current_account')}
            className={`btn-press flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200
                ${activeSlice === 'current_account' 
                    ? 'bg-slate-100 border-slate-300 ring-2 ring-slate-200 scale-105 shadow-sm' 
                    : activeSlice ? 'opacity-40 grayscale border-transparent' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}
        >
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: remainderColor }}></div>
          <span className={`text-xs font-bold ${activeSlice === 'current_account' ? 'text-slate-800' : 'text-slate-600'}`}>Current Account</span>
        </button>

        {allocations.map(plan => (
            <button 
                key={plan.id}
                onMouseEnter={() => setHoveredSlice(plan.id)}
                onMouseLeave={() => setHoveredSlice(null)}
                onClick={() => onSliceClick(activeSlice === plan.id ? null : plan.id)}
                className={`btn-press flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200
                    ${activeSlice === plan.id 
                        ? 'bg-emerald-50 border-emerald-200 ring-2 ring-emerald-100 scale-105 shadow-sm' 
                        : activeSlice ? 'opacity-40 grayscale border-transparent' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.hex || '#10b981' }}></div>
              <span className="text-xs font-bold text-slate-600">{plan.name}</span>
            </button>
        ))}
      </div>
    </div>
  );
};

// --- LOGIN SCREEN (UPDATED WITH BACK BUTTON) ---
const LoginScreen = ({ onLogin, isLoggingIn, onBack }) => {
  // --- CONCEPT 2: VALUE-FIRST CAROUSEL STATE ---
  const [slideIndex, setSlideIndex] = useState(0);
  
  const slides = [
    {
      id: 1,
      icon: PieChart,
      color: "text-emerald-400",
      title: "Visual Budgeting",
      desc: "Stop tracking. Start forecasting."
    },
    {
      id: 2,
      icon: TrendingUp,
      color: "text-indigo-400",
      title: "Daily Pace™",
      desc: "Your safe-to-spend limit, updated daily."
    },
    {
      id: 3,
      icon: FlaskConical,
      color: "text-amber-400",
      title: "Sandbox Mode",
      desc: "Simulate big purchases safely."
    }
  ];

  // Auto-rotate slides every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const ActiveIcon = slides[slideIndex].icon;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* --- NEW: BACK BUTTON --- */}
      <button 
        onClick={onBack}
        className="absolute top-6 left-6 z-50 flex items-center gap-2 text-slate-400 hover:text-white transition group"
      >
        <div className="p-2 bg-white/5 rounded-full group-hover:bg-white/10 border border-white/5 group-hover:border-white/20 transition">
           <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition" />
        </div>
        <span className="text-sm font-bold">Back to Home</span>
      </button>

      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-emerald-500/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      
      {/* The Card */}
      <div className="relative w-full max-w-md animate-in zoom-in-50 duration-700">
      <div className="relative bg-slate-900/90 backdrop-blur-2xl border border-white/10 p-8 rounded-[2.5rem] shadow-2xl text-center overflow-hidden max-w-sm w-full">
          
          {/* --- CONCEPT 2: CAROUSEL DISPLAY --- */}
          <div className="h-48 flex flex-col items-center justify-center mb-6 relative">
             {/* Background Glow for Active Slide */}
             <div className={`absolute inset-0 opacity-20 blur-[60px] transition-colors duration-1000 ${slideIndex === 0 ? 'bg-emerald-500' : slideIndex === 1 ? 'bg-indigo-500' : 'bg-amber-500'}`}></div>
             
             {/* Animated Icon & Text Wrapper */}
             <div key={slideIndex} className="relative z-10 flex flex-col items-center animate-fade-slide">
                <div className={`w-20 h-20 rounded-3xl bg-slate-800 border border-white/10 flex items-center justify-center mb-6 shadow-xl ${slides[slideIndex].color}`}>
                   <ActiveIcon className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
                  {slides[slideIndex].title}
                </h2>
                <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[240px]">
                  {slides[slideIndex].desc}
                </p>
             </div>

             {/* Slide Indicators */}
             <div className="absolute -bottom-4 flex gap-2">
                {slides.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-500 ${i === slideIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/20'}`} 
                  />
                ))}
             </div>
          </div>
          
          {/* --- CONCEPT 1: PORTAL BUTTON --- */}
          <div className="mt-8 space-y-4">
            <button 
              onClick={onLogin}
              disabled={isLoggingIn} 
              className={`
                relative w-full p-4 rounded-2xl font-bold text-lg transition-all duration-500 
                overflow-hidden group
                ${isLoggingIn 
                  ? 'bg-slate-800 text-slate-500 cursor-wait scale-[0.98]' 
                  : 'bg-white text-slate-900 hover:scale-[1.02] hover:shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]'
                }
              `}
            >
              <div className="relative z-10 flex items-center justify-center gap-3">
                {isLoggingIn ? (
                   <>
                     <div className="w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
                     <span>Opening Portal...</span>
                   </>
                ) : (
                   <>
                     <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="G" />
                     <span>Enter Budget Planner</span>
                     <ArrowRight className="w-5 h-5 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                   </>
                )}
              </div>
            </button>

            {/* Privacy / Guest Hint */}
            <p className="text-[10px] text-slate-500 font-medium">
               Secure Google Authentication • 
               <button onClick={onBack} className="hover:text-white transition ml-1 underline decoration-slate-600 underline-offset-2">
                 Guest Mode
               </button>
            </p>
          </div>

        </div>
      </div>
      
      {/* Footer */}
      <div className="absolute bottom-6 text-slate-600 text-xs font-medium">
        © {new Date().getFullYear()} Budget Planner. Built for peace of mind.
      </div>
    </div>
  );
};
const StatCard = ({ label, amount, icon: Icon, colorClass, subText, currency }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between h-full print:border-slate-300 print:shadow-none">
    <div className="flex justify-between items-start mb-2">
      <div className={`p-2.5 rounded-xl ${colorClass} print:bg-white print:border print:border-slate-200`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 print:text-slate-600">{label}</p>
      <h3 className="text-2xl font-bold text-slate-800 print:text-black tracking-tight">{formatCurrency(amount, currency)}</h3>
      {subText && <p className="text-xs text-slate-400 mt-1 print:text-slate-500 font-medium">{subText}</p>}
    </div>
  </div>
);

const AllocationCard = ({ title, targetAmount, actualAmount, percentage, hexColor, currency, onUpdateActual, showRemainderButton, onFillRemainder, isTransferred, onToggleTransferred }) => {
  const actualNum = parseFloat(actualAmount) || 0;
  const progressPercent = Math.min(100, Math.max(0, (actualNum / targetAmount) * 100));
  const [showHelp, setShowHelp] = useState(false);
  
  // JUICE: Confetti Trigger
  const isComplete = progressPercent >= 100 && targetAmount > 0;
  
  const activeColor = hexColor || '#10b981';

  return (
    <div
      className="bg-white p-5 rounded-[1.5rem] border border-slate-100 transition-all duration-300 group relative overflow-hidden btn-press"
      style={{
        boxShadow: `0 10px 15px -3px ${activeColor}20, 0 4px 6px -2px ${activeColor}10`
      }}
    >
      {/* JUICE: Confetti restricted to card */}
      {isComplete && <ConfettiExplosion />}
      
      {/* Header */}
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
            style={{ backgroundColor: `${activeColor}20`, color: activeColor }}
          >
            {isComplete ? <Check className="w-5 h-5 animate-bounce" /> : <Target className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-sm leading-tight">{title}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{percentage}% Pot</p>
          </div>
        </div>
        <div className="text-right">
          <div className="font-bold text-slate-800 text-lg leading-tight">
             <RollingNumber value={actualNum} currency={currency} />
          </div>
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wide mt-1">
            Target: {formatCurrency(targetAmount, currency)}
          </div>
        </div>
      </div>

      {/* Progress Bar Background */}
      <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden mb-4 relative z-10">
        <div 
          className="h-full rounded-full transition-all duration-1000 ease-out relative"
          style={{ width: `${progressPercent}%`, backgroundColor: activeColor }}
        >
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-50"></div>
        </div>
      </div>

      {/* Input Row */}
      <div className="relative z-10">
        {showHelp && (
            <div className="fixed inset-0 z-40 cursor-default" onClick={() => setShowHelp(false)}></div>
        )}

        <div className="relative flex items-center gap-1.5 mb-1.5 ml-1 w-fit">
           <label className="block text-[10px] font-bold text-slate-400 uppercase">Actual Money Deposited</label>
           <button 
             onClick={() => setShowHelp(!showHelp)}
             className="focus:outline-none transition hover:scale-110 active:scale-95"
           >
             <HelpCircle className="w-3 h-3 text-slate-500" />
           </button>
           
           {showHelp && (
             <div className="absolute bottom-full left-0 mb-2 w-48 bg-slate-800 text-white text-xs rounded-lg p-3 shadow-xl z-50 animate-in fade-in zoom-in-95 origin-bottom-left font-normal normal-case">
                <div className="absolute -bottom-1 left-4 w-2 h-2 bg-slate-800 rotate-45"></div>
                <strong>What is this?</strong><br/>
                Type the exact amount you just transferred to this pot in your real bank app.
             </div>
           )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">{currency === 'GBP' ? '£' : currency === 'USD' ? '$' : '€'}</span>
            <input 
              type="number" 
              placeholder="0"
              value={actualAmount}
              onChange={(e) => onUpdateActual(e.target.value)}
              className="w-full pl-7 pr-3 py-3 bg-white border-2 border-slate-100 rounded-xl text-base font-bold text-slate-800 outline-none focus:border-transparent focus:ring-4 transition shadow-sm placeholder:text-slate-300 placeholder:font-normal"
              style={{ '--tw-ring-color': `${activeColor}30` }} 
            />
          </div>
          
          {/* ALWAYS RENDER THE TICK BUTTON */}
          {onUpdateActual && (
            <button 
              onClick={() => onUpdateActual(targetAmount)}
              className="px-3 py-3 rounded-xl text-xs font-bold transition border-2 hover:opacity-100 opacity-70 h-full flex justify-center items-center"
              style={{ color: activeColor, borderColor: `${activeColor}30`, backgroundColor: `${activeColor}10` }}
              title="Match Target"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* TRANSFER CHECKLIST: a reminder only, never changes the amounts */}
        {onToggleTransferred && (
          <button
            type="button"
            aria-pressed={!!isTransferred}
            aria-label={`${title} transferred`}
            onClick={onToggleTransferred}
            className={`mt-3 w-full flex items-center gap-3 px-3 py-3 rounded-xl border-2 text-sm font-bold text-left transition ${isTransferred ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'}`}
          >
            <span className={`shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition ${isTransferred ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-slate-50'}`}>
              {isTransferred && <Check className="w-4 h-4 stroke-[3]" />}
            </span>
            {isTransferred ? 'Transferred' : 'Mark as transferred'}
          </button>
        )}
      </div>
    </div>
  );
};

// --- REPORT COMPONENTS ---

const ReportSelector = ({ onClose, onSelect }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in">
    <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
      <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-400" /> Report Center
        </h2>
        <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-full"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6 space-y-3">
        <button 
          onClick={() => onSelect('month')}
          className="w-full flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition group text-left"
        >
          <div className="bg-indigo-100 p-3 rounded-full text-indigo-600 group-hover:bg-indigo-200">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Current Month Statement</h3>
            <p className="text-xs text-slate-500">Detailed breakdown for {MONTH_NAMES[new Date().getMonth()]}</p>
          </div>
        </button>

        <button 
          onClick={() => onSelect('history')}
          className="w-full flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition group text-left"
        >
          <div className="bg-amber-100 p-3 rounded-full text-amber-600 group-hover:bg-amber-200">
            <Table className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Full Annual History</h3>
            <p className="text-xs text-slate-500">Table view of all tracked months</p>
          </div>
        </button>
      </div>
    </div>
  </div>
);

const MonthReportView = ({ date, salary, expenses, allocations, actuals, onClose, currency, bankDetails }) => {
  const totalExpenses = expenses.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const salaryNum = parseFloat(salary) || 0;
  const remainder = Math.max(0, salaryNum - totalExpenses);

  const allocatedAmount = allocations.reduce((sum, p) => sum + (remainder * (p.percentage / 100)), 0);
  const currentAccountTarget = Math.max(0, remainder - allocatedAmount);
  const totalPotActuals = Object.values(actuals || {}).reduce((s,v)=>s+(parseFloat(v)||0),0);
  const currentAccountActual = Math.max(0, remainder - totalPotActuals);

  return (
    <div className="fixed inset-0 bg-slate-100 z-[70] overflow-y-auto animate-in fade-in duration-300">
      {/* HEADER BAR */}
      <div className="bg-slate-900 text-white p-4 sticky top-0 z-50 flex justify-between items-center shadow-lg print:hidden">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg"><FileText className="w-5 h-5 text-emerald-400" /></div>
            <div>
                <h2 className="font-bold text-sm hidden sm:block">Statement Preview</h2>
                <p className="text-xs text-slate-400">{MONTH_NAMES[date.getMonth()]} {date.getFullYear()}</p>
            </div>
        </div>
        <div className="flex gap-2">
          {/* Print Button - Portrait Mode */}
          <button 
            onClick={() => handlePrint('month-report-content', `Statement - ${MONTH_NAMES[date.getMonth()]}`, false)} 
            className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 text-xs hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
          >
            <Printer className="w-4 h-4" /> <span className="hidden sm:inline">Print / Save PDF</span>
          </button>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex justify-center p-4">
        {/* REPORT CONTENT WRAPPER */}
        {/* We use padding here (p-10) which simulates the paper margin in the Blob view */}
        <div id="month-report-content" className="w-full max-w-[210mm] bg-white shadow-2xl rounded-xl p-10 md:p-12 text-slate-900">
          
          {/* 1. COMPACT HEADER */}
          <div className="flex justify-between items-center border-b-2 border-slate-900 pb-6 mb-8">
              <div className="flex gap-4 items-center">
                 <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-emerald-400 shrink-0">
                    <Wallet className="w-6 h-6" />
                 </div>
                 <div>
                    <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none">Budget Statement</h1>
                    <p className="text-slate-500 font-medium text-sm mt-1">
                      {FULL_MONTH_NAMES[date.getMonth()]} {date.getFullYear()}
                    </p>
                 </div>
              </div>
              
              {bankDetails && (
                  <div className="text-right flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Primary Account</div>
                        <div className="text-sm font-bold text-slate-800 leading-none">{bankDetails.name}</div>
                      </div>
                      {bankDetails.logo && <img src={bankDetails.logo} className="w-8 h-8 object-contain rounded-full bg-white border border-slate-100 p-0.5" />}
                  </div>
              )}
          </div>

          {/* 2. SUMMARY STRIP */}
          <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Net Income</p>
                 <p className="text-xl font-black text-slate-800">{formatCurrency(salaryNum, currency)}</p>
              </div>
              <div className="p-4 rounded-lg bg-rose-50 border border-rose-100">
                 <p className="text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-1">Outgoings</p>
                 <p className="text-xl font-black text-rose-600">{formatCurrency(totalExpenses, currency)}</p>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100">
                 <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1">Net Savings</p>
                 <p className="text-xl font-black text-emerald-700">{formatCurrency(remainder, currency)}</p>
              </div>
          </div>

          {/* 3. MAIN CONTENT GRID */}
          <div className="grid grid-cols-2 gap-10">
              
              {/* LEFT: EXPENSES */}
              <div>
                  <div className="flex items-center gap-2 mb-3 border-b border-slate-200 pb-2">
                      <TrendingDown className="w-4 h-4 text-rose-500" />
                      <h3 className="font-bold text-slate-800 text-sm">Expenses</h3>
                  </div>
                  
                  <table className="w-full text-xs">
                      <tbody className="divide-y divide-slate-100">
                          {expenses.map(e => {
                              const Icon = getExpenseIcon(e.name);
                              return (
                                  <tr key={e.id}>
                                      <td className="py-2 flex items-center gap-3 pr-2">
                                          <div className="w-6 h-6 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                                              {e.logo ? (
                                                  <img src={e.logo} className="w-4 h-4 object-contain mix-blend-multiply" />
                                              ) : (
                                                  <Icon className="w-3 h-3 text-slate-400" />
                                              )}
                                          </div>
                                          <span className="font-semibold text-slate-700 truncate max-w-[120px]">{e.name}</span>
                                      </td>
                                      <td className="py-2 text-right font-medium text-slate-600">
                                          {formatCurrency(e.amount, currency)}
                                      </td>
                                  </tr>
                              )
                          })}
                          {expenses.length === 0 && (
                               <tr><td colSpan={2} className="py-6 text-center text-slate-400 italic">No expenses recorded</td></tr>
                          )}
                          <tr className="border-t border-slate-800">
                              <td className="py-3 font-black text-slate-900 text-xs">Total</td>
                              <td className="py-3 text-right font-black text-sm text-slate-900">{formatCurrency(totalExpenses, currency)}</td>
                          </tr>
                      </tbody>
                  </table>
              </div>

              {/* RIGHT: ALLOCATIONS */}
              <div>
                  <div className="flex items-center gap-2 mb-3 border-b border-slate-200 pb-2">
                      <Target className="w-4 h-4 text-indigo-500" />
                      <h3 className="font-bold text-slate-800 text-sm">Allocations</h3>
                  </div>

                  <div className="space-y-3">
                      <div className="flex text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">
                          <span className="flex-1">Pot Name</span>
                          <span className="w-16 text-right">Target</span>
                          <span className="w-16 text-right">Actual</span>
                      </div>

                      {allocations.map(plan => {
                           const target = remainder * (plan.percentage / 100);
                           const rawActual = actuals && actuals[plan.id];
                           const actual = rawActual !== undefined && rawActual !== '' ? parseFloat(rawActual) : 0;
                           const percentFilled = Math.min(100, (actual / target) * 100);
                           
                           return (
                              <div key={plan.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                  <div className="flex justify-between items-center mb-1.5">
                                      <div className="flex items-center gap-2 overflow-hidden">
                                          <div className={`w-2 h-2 rounded-full shrink-0 ${plan.color.split(' ')[0]}`}></div>
                                          <div className="min-w-0">
                                              <div className="font-bold text-slate-800 text-xs truncate leading-none">{plan.name}</div>
                                          </div>
                                      </div>
                                      <div className="text-right shrink-0 flex gap-2">
                                           <div className="text-[10px] text-slate-400 w-16">{formatCurrency(target, currency)}</div>
                                           <div className={`text-[10px] font-bold w-16 ${actual >= target -1 ? 'text-emerald-600' : 'text-slate-800'}`}>
                                              {formatCurrency(actual, currency)}
                                           </div>
                                      </div>
                                  </div>
                                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                      <div className={`h-full rounded-full ${plan.color.split(' ')[0]}`} style={{ width: `${percentFilled}%` }}></div>
                                  </div>
                              </div>
                           );
                      })}

                      <div className="bg-slate-900 text-white p-3 rounded-lg shadow-sm mt-4">
                           <div className="flex justify-between items-center mb-2">
                               <span className="font-bold text-xs flex items-center gap-2">
                                  {bankDetails?.logo && <img src={bankDetails.logo} className="w-4 h-4 rounded-full bg-white border border-white" />}
                                  Remainder
                               </span>
                               <span className="text-[8px] bg-white/20 px-1.5 py-0.5 rounded text-white font-bold">CURRENT ACC</span>
                           </div>
                           <div className="flex justify-between items-end">
                              <div className="opacity-60 text-[10px]">Target: {formatCurrency(currentAccountTarget, currency)}</div>
                              <div className="text-sm font-bold">{formatCurrency(currentAccountActual, currency)}</div>
                           </div>
                      </div>
                  </div>
              </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-100 text-center">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                  Budget Planner • {new Date().toLocaleDateString()}
              </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryReportView = ({ data, allocations, onClose, currency, bankDetails }) => {
  return (
    <div className="fixed inset-0 bg-slate-100 z-[70] overflow-y-auto animate-in zoom-in-95 duration-200">
      <div className="bg-slate-900 text-white p-4 sticky top-0 z-20 flex justify-between items-center shadow-lg print:hidden">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg"><Table className="w-5 h-5 text-amber-400" /></div>
            <div>
                <h2 className="font-bold text-sm hidden sm:block">Annual History</h2>
                <p className="text-xs text-slate-400">{data.length} months on record</p>
            </div>
        </div>
        <div className="flex gap-2">
          {/* ACTION: Force Landscape Mode (true) */}
          <button 
            onClick={() => handlePrint('history-report-content', 'Annual_Financial_History', true)} 
            className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 text-xs hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
          >
            <Printer className="w-4 h-4" /> <span className="hidden sm:inline">Print Landscape</span>
          </button>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex justify-center p-8 min-h-screen">
        
        {/* LANDSCAPE CONTAINER (297mm Width) */}
        {/* We use p-10 padding here to act as the document margins */}
        <div id="history-report-content" className="w-[297mm] bg-white shadow-2xl p-10 rounded-xl overflow-hidden text-slate-900 origin-top">
          
          <div className="flex justify-between items-end border-b-2 border-slate-900 pb-6 mb-6">
              <div>
                  <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Financial History</h1>
                  <p className="text-slate-500 text-sm mt-1">Annual breakdown of income, expenses, and savings pots.</p>
              </div>
              {bankDetails && bankDetails.logo && (
                  <img src={bankDetails.logo} className="h-8 object-contain" alt="Bank Logo" />
              )}
          </div>
          
          <div className="w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-3 px-2 font-black text-slate-900 uppercase tracking-wider w-24">Month</th>
                  <th className="py-3 px-2 font-bold text-slate-600 text-right">Net Salary</th>
                  <th className="py-3 px-2 font-bold text-rose-600 text-right">Expenses</th>
                  <th className="py-3 px-2 font-black text-emerald-700 text-right border-r border-slate-200 pr-4">Net Savings</th>
                  
                   <th className="py-3 px-2 font-bold text-indigo-900 text-right w-28 bg-indigo-50/50">
                      Current Acc.
                   </th>

                  {allocations.map(plan => (
                    <th key={plan.id} className="py-3 px-2 font-bold text-slate-600 text-right whitespace-nowrap overflow-hidden text-ellipsis max-w-[100px]" title={plan.name}>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${plan.color.split(' ')[0]}`}></span>
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((row, index) => {
                  const totalExpenses = withoutHiddenBills(row.expenses, row.excludedItems).reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
                  const salary = parseFloat(row.salary) || 0;
                  const remainder = Math.max(0, salary - totalExpenses);
                  const actuals = row.actualSavings || {};

                  return (
                    <tr key={row.id} className={`break-inside-avoid ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                      <td className="py-2.5 px-2 font-bold text-slate-800">{row.id}</td>
                      
                      <td className="py-2.5 px-2 text-right font-mono text-slate-500">
                          {formatCurrency(salary, currency)}
                      </td>
                      
                      <td className="py-2.5 px-2 text-right font-mono text-rose-600 font-medium">
                          {formatCurrency(totalExpenses, currency)}
                      </td>
                      
                      <td className="py-2.5 px-2 text-right font-mono font-bold text-emerald-600 border-r border-slate-200 pr-4">
                          {formatCurrency(remainder, currency)}
                      </td>

                      <td className="py-2.5 px-2 text-right font-mono font-bold text-indigo-700 bg-indigo-50/30">
                        {formatCurrency(Math.max(0, remainder - Object.values(actuals).reduce((sum, val) => sum + (parseFloat(val) || 0), 0)), currency)}
                      </td>

                      {allocations.map(plan => {
                        const rawActual = actuals[plan.id];
                        const actual = rawActual !== undefined && rawActual !== '' ? parseFloat(rawActual) : 0;
                        const target = remainder * (plan.percentage / 100);
                        const isMet = actual >= target - 1; 
                        
                        return (
                          <td key={plan.id} className="py-2.5 px-2 text-right font-mono text-slate-600">
                            <span className={isMet ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                               {formatCurrency(actual, currency)}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
             <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                 Budget Planner History • {new Date().getFullYear()}
             </p>
          </div>

        </div>
      </div>
    </div>
  );
};

// --- NEW: CREDIT CARD SELECTOR ---
const CreditCardSelector = ({ selectedCards, onToggle }) => {
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const LOGO_PUBLIC_KEY = import.meta.env.VITE_LOGO_DEV_PUBLIC_KEY;

  const isSelected = (name) => selectedCards.some(c => c.name === name);

  return (
    <div className="space-y-4">
      {!isSearching ? (
        <>
          <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto p-1">
            {UK_CREDIT_CARDS.map(card => {
               const active = isSelected(card.name);
               return (
                <button
                  key={card.id}
                  onClick={() => onToggle({ name: card.name, logo: `https://img.logo.dev/${card.domain}?token=${LOGO_PUBLIC_KEY}`, type: 'credit_card' })}
                  className={`p-3 rounded-xl border flex items-center gap-3 transition-all text-left ${active ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
                >
                  <img 
                    src={`https://img.logo.dev/${card.domain}?token=${LOGO_PUBLIC_KEY}`} 
                    alt={card.name} 
                    className="w-8 h-8 object-contain rounded-full bg-white p-0.5 shadow-sm"
                  />
                  <span className={`text-xs font-bold ${active ? 'text-emerald-700' : 'text-slate-700'}`}>{card.name}</span>
                  {active && <Check className="w-4 h-4 text-emerald-600 ml-auto" />}
                </button>
            )})}
          </div>
          <button 
            onClick={() => setIsSearching(true)}
            className="w-full py-3 text-sm font-bold text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl border border-dashed border-slate-300 transition"
          >
            Search for other cards...
          </button>
        </>
      ) : (
        <div className="animate-in fade-in">
           <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Search Card Provider</label>
              <button onClick={() => setIsSearching(false)} className="text-xs text-indigo-500 font-bold">Back to list</button>
           </div>
           <BrandSearchInput 
              placeholder="e.g. Vanquis, Aqua..."
              value={searchTerm}
              onChange={setSearchTerm}
              onSelectBrand={(name, logo) => {
                 onToggle({ name, logo, type: 'credit_card' });
                 setSearchTerm('');
                 setIsSearching(false);
              }}
              className="w-full p-3 rounded-xl border border-slate-200"
              autoFocus
           />
        </div>
      )}
    </div>
  );
};

// --- NEW: MORTGAGE SELECTOR ---
const MortgageSelector = ({ selectedLenders, onToggle }) => {
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const LOGO_PUBLIC_KEY = import.meta.env.VITE_LOGO_DEV_PUBLIC_KEY;

  const isSelected = (name) => selectedLenders.some(m => m.name === name);

  return (
    <div className="space-y-4">
      {!isSearching ? (
        <>
          <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto p-1">
            {UK_MORTGAGE_LENDERS.map(lender => {
               const active = isSelected(lender.name);
               return (
                <button
                  key={lender.id}
                  onClick={() => onToggle({ name: lender.name, logo: `https://img.logo.dev/${lender.domain}?token=${LOGO_PUBLIC_KEY}`, type: 'mortgage' })}
                  className={`p-3 rounded-xl border flex items-center gap-3 transition-all text-left ${active ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
                >
                  <img 
                    src={`https://img.logo.dev/${lender.domain}?token=${LOGO_PUBLIC_KEY}`} 
                    alt={lender.name} 
                    className="w-8 h-8 object-contain rounded-full bg-white p-0.5 shadow-sm"
                  />
                  <span className={`text-xs font-bold ${active ? 'text-blue-700' : 'text-slate-700'}`}>{lender.name}</span>
                  {active && <Check className="w-4 h-4 text-blue-600 ml-auto" />}
                </button>
            )})}
          </div>
          <button 
            onClick={() => setIsSearching(true)}
            className="w-full py-3 text-sm font-bold text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl border border-dashed border-slate-300 transition"
          >
            Search other lenders...
          </button>
        </>
      ) : (
        <div className="animate-in fade-in">
           <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Search Mortgage Lender</label>
              <button onClick={() => setIsSearching(false)} className="text-xs text-indigo-500 font-bold">Back to list</button>
           </div>
           <BrandSearchInput 
              placeholder="e.g. Leeds Building Society..."
              value={searchTerm}
              onChange={setSearchTerm}
              onSelectBrand={(name, logo) => {
                 onToggle({ name, logo, type: 'mortgage' });
                 setSearchTerm('');
                 setIsSearching(false);
              }}
              className="w-full p-3 rounded-xl border border-slate-200"
              autoFocus
           />
        </div>
      )}
    </div>
  );
};

// --- NEW: COLLAPSIBLE EXPENSE SECTION ---
const CollapsibleSection = ({ title, count, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="mb-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-slate-50/80 px-6 py-3 border-y border-slate-100 hover:bg-slate-100 transition group"
      >
         <div className="flex items-center gap-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition">{title}</h4>
            <span className="bg-slate-200 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full">{count}</span>
         </div>
         <ChevronRight className={`w-4 h-4 text-slate-300 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`} />
      </button>
      {/* Grid rows animate to the content's real height, so long lists are never cut off */}
      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
         <div className="min-h-0 min-w-0 overflow-hidden">
            {children}
         </div>
      </div>
    </div>
  );
};

// --- FIND AND REPLACE THE ENTIRE SettingsGroup COMPONENT ---
const SettingsGroup = ({ title, icon: Icon, children, defaultOpen = false, subtitle }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`border border-slate-200 rounded-2xl bg-white shadow-sm mb-4 transition-all duration-300 ${isOpen ? 'overflow-visible relative z-10' : 'overflow-hidden'}`}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className={`w-full flex items-center justify-between p-4 transition-colors ${isOpen ? 'bg-slate-50' : 'bg-white hover:bg-slate-50'}`}
      >
         <div className="flex items-center gap-4 text-left">
            <div className={`p-2.5 rounded-xl shadow-sm transition-colors ${isOpen ? 'bg-slate-900 text-white' : 'bg-white border border-slate-100 text-slate-500'}`}>
               <Icon className="w-5 h-5" />
            </div>
            <div>
               <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
               {subtitle && <p className="text-[10px] text-slate-400 font-medium">{subtitle}</p>}
            </div>
         </div>
         <div className={`p-2 rounded-full transition-all duration-300 ${isOpen ? 'bg-slate-200 rotate-180' : 'bg-transparent'}`}>
            <ChevronDown className="w-4 h-4 text-slate-500" />
         </div>
      </button>
      
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[2000px] opacity-100 overflow-visible' : 'max-h-0 opacity-0 overflow-hidden'}`}>
         <div className="p-4 border-t border-slate-100 space-y-4">
            {children}
         </div>
      </div>
    </div>
  );
};

// --- SETTINGS SCREEN (UX IMPROVED) ---
const SettingsScreen = ({ user, onClose, currentSettings, onSaveSettings, onResetMonth, isTutorial, onExitTutorial, isLegacyMode, currentMonthId, bankTransactions }) => {
  // --- STATE MANAGEMENT ---
  const [displayName, setDisplayName] = useState(currentSettings.displayName || user.displayName || '');
  const [currency, setCurrency] = useState(currentSettings.currency || 'GBP');
  
  // ✅ ADD THIS MISSING BLOCK BACK IN:
  const [expenseToLink, setExpenseToLink] = useState(null);

  const handleLinkExpenseLocal = (expenseId, merchantNamesArray) => {
      if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
          window.navigator.vibrate(50);
      }
      setDefaultExpenses(prev => prev.map(e => 
          e.id === expenseId ? { ...e, linkedMerchants: merchantNamesArray, linkedMerchant: null } : e
      ));
      setExpenseToLink(null);
  };
  // ✅ END OF ADDITION

  const [bank, setBank] = useState(currentSettings.bankDetails || null);
  const [additionalBanks, setAdditionalBanks] = useState(currentSettings.additionalBanks || []);
  const [payDay, setPayDay] = useState(currentSettings.payDay || '1');
  
  // Lists
  const [allocations, setAllocations] = useState(currentSettings.allocationRules || []);
  const [defaultExpenses, setDefaultExpenses] = useState(currentSettings.defaultFixedExpenses || []);
  const [creditCards, setCreditCards] = useState(currentSettings.creditCards || []);
  const [mortgages, setMortgages] = useState(currentSettings.mortgages || []);
  const [paceTargets, setPaceTargets] = useState(currentSettings.dailyPaceTargets || { low: 10, high: 30 });

  // Inputs for New Items
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPercent, setNewPlanPercent] = useState('');
  const [openColorMenuId, setOpenColorMenuId] = useState(null);
  const [newPlanColor, setNewPlanColor] = useState(POT_COLORS[0]);
  const [showNewPotColorMenu, setShowNewPotColorMenu] = useState(false);
  
  const [newDefExpName, setNewDefExpName] = useState('');
  const [newDefExpAmount, setNewDefExpAmount] = useState('');
  const [newDefExpLogo, setNewDefExpLogo] = useState(null);

  // --- CALCULATIONS & HANDLERS ---
  const totalPercentage = allocations.reduce((sum, item) => sum + parseFloat(item.percentage), 0);
  const remainderPercent = Math.max(0, 100 - totalPercentage);

  const toggleCreditCard = (card) => {
     if (creditCards.some(c => c.name === card.name)) {
        setCreditCards(creditCards.filter(c => c.name !== card.name));
     } else {
        setCreditCards([...creditCards, card]);
     }
  };

  const toggleMortgage = (lender) => {
    if (mortgages.some(m => m.name === lender.name)) {
       setMortgages(mortgages.filter(m => m.name !== lender.name));
    } else {
       setMortgages([...mortgages, { ...lender, amount: '' }]);
    }
  };

  const updateMortgageAmount = (name, amount) => {
     setMortgages(mortgages.map(m => m.name === name ? { ...m, amount: parseFloat(amount) || 0 } : m));
  };

  const addAllocation = () => {
    if(!newPlanName || !newPlanPercent) return;
    setAllocations([...allocations, { 
      id: Date.now().toString(), 
      name: newPlanName, 
      percentage: parseFloat(newPlanPercent),
      color: newPlanColor.tailwind, 
      hex: newPlanColor.hex 
    }]);
    setNewPlanName('');
    setNewPlanPercent('');
    setNewPlanColor(POT_COLORS[0]);
    setShowNewPotColorMenu(false);
  };
  const removeAllocation = (id) => setAllocations(allocations.filter(a => a.id !== id));

  const addDefaultExpense = () => {
    if(!newDefExpName) return; 
    const amountVal = parseFloat(newDefExpAmount) || 0;
    setDefaultExpenses([...defaultExpenses, {
      id: Date.now().toString(),
      name: newDefExpName,
      amount: amountVal,
      type: 'fixed',
      logo: newDefExpLogo
    }]);
    setNewDefExpName('');
    setNewDefExpAmount('');
    setNewDefExpLogo(null);
  };
  const removeDefaultExpense = (id) => setDefaultExpenses(defaultExpenses.filter(e => e.id !== id));

  // --- NEW HANDLERS FOR ADDITIONAL BANKS ---
  const addAdditionalBank = (selectedBank) => {
    if (!selectedBank) return;
    setAdditionalBanks([...additionalBanks, { ...selectedBank, id: Date.now().toString() }]);
  };
  const removeAdditionalBank = (id) => {
    setAdditionalBanks(additionalBanks.filter(b => b.id !== id));
  };

  const handleSave = () => {
    if (totalPercentage > 100) {
      alert("Total percentage cannot exceed 100%");
      return;
    }
    if (!bank || !payDay) {
      alert("Please select a Bank and Payday");
      return;
    }
    onSaveSettings({
      displayName,
      currency,
      bankDetails: bank,
      additionalBanks, // <--- SAVING THE NEW ARRAY
      payDay,
      allocationRules: allocations,
      defaultFixedExpenses: defaultExpenses,
      creditCards,
      mortgages,
      dailyPaceTargets: paceTargets
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-100 z-[100] flex flex-col animate-in slide-in-from-bottom-10 print:hidden">
      
      {/* HEADER */}
      <div className="bg-white px-6 py-4 border-b border-slate-200 flex justify-between items-center shadow-sm shrink-0 z-10">
         <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-900" /> 
            {isTutorial ? 'Settings Demo' : isLegacyMode ? 'Complete Setup' : 'Settings'}
         </h2>
         {!isLegacyMode && (
           <button onClick={isTutorial ? onExitTutorial : onClose} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition">
              <X className="w-6 h-6 text-slate-500" />
           </button>
         )}
      </div>

      {/* SCROLLABLE CONTENT AREA */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32">
        <div className="max-w-2xl mx-auto">
          
          {isLegacyMode && (
             <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm font-bold mb-6 flex items-start gap-3 animate-pulse">
               <AlertTriangle className="w-5 h-5 shrink-0" />
               <p>Welcome! Please set up your Bank, Payday, and Debts to get started.</p>
             </div>
          )}

          {/* GROUP 1: PROFILE & INCOME */}
          <SettingsGroup title="Profile & Income" subtitle="Name, Bank, Payday" icon={User} defaultOpen={isLegacyMode}>
              {/* Display Name */}
              <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Display Name</label>
                 <input 
                   value={displayName} 
                   onChange={(e) => setDisplayName(e.target.value)} 
                   className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:ring-2 focus:ring-slate-200"
                   placeholder="Your Name"
                 />
              </div>

              {/* Currency */}
              <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Currency</label>
                 <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                    {['GBP', 'USD', 'EUR'].map(c => (
                       <button 
                         key={c}
                         onClick={() => setCurrency(c)}
                         className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${currency === c ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                       >
                         {c}
                       </button>
                    ))}
                 </div>
              </div>

              {/* MAIN Bank Selector */}
              <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Salary Current Account (Main)</label>
                 <p className="text-[10px] text-slate-400 mb-2 leading-tight">This bank drives the "Keep in Bank" math on your dashboard.</p>
                 {bank ? (
                    <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-emerald-200 ring-2 ring-emerald-50 shadow-sm">
                       <div className="flex items-center gap-3">
                          <img src={bank.logo} className="w-8 h-8 rounded-full object-contain bg-slate-50 border border-slate-100" />
                          <span className="font-bold text-slate-700">{bank.name}</span>
                       </div>
                       <button onClick={() => setBank(null)} className="text-xs font-bold text-indigo-500 hover:text-indigo-600 px-3 py-1 bg-indigo-50 rounded-lg">Change</button>
                    </div>
                 ) : (
                    <BankSelector selectedBank={bank} onSelect={setBank} />
                 )}
              </div>

              {/* ADDITIONAL Bank Selectors */}
              <div className="pt-4 border-t border-slate-100">
                 <div className="flex items-center justify-between mb-3">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Additional Accounts</label>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">For Open Banking</span>
                 </div>
                 
                 <div className="space-y-2 mb-3">
                    {additionalBanks.map(b => (
                       <div key={b.id} className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-sm animate-in zoom-in">
                          <div className="flex items-center gap-3">
                             {b.logo ? (
                                <img src={b.logo} className="w-6 h-6 rounded-full object-contain bg-white border border-slate-100 p-0.5" />
                             ) : (
                                <Landmark className="w-6 h-6 text-slate-400" />
                             )}
                             <span className="font-bold text-slate-700 text-sm">{b.name}</span>
                          </div>
                          <button onClick={() => removeAdditionalBank(b.id)} className="p-1.5 text-slate-400 hover:bg-white hover:text-rose-500 rounded-lg transition">
                             <X className="w-4 h-4" />
                          </button>
                       </div>
                    ))}
                 </div>
                 
                 <BankSelector 
   selectedBanks={additionalBanks} 
   onSelect={(b) => {
      if (additionalBanks.some(existing => existing.name === b.name)) {
         setAdditionalBanks(additionalBanks.filter(existing => existing.name !== b.name));
      } else {
         addAdditionalBank(b);
      }
   }} 
/>
              </div>

              {/* Payday */}
              <div className="pt-4 border-t border-slate-100">
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Payday (Day of Month)</label>
                 <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                   {[1, 25, 26, 28, 30, 31].map(d => (
                      <button 
                        key={d} 
                        onClick={() => setPayDay(String(d))}
                        className={`py-2 rounded-lg font-bold text-sm border transition ${payDay === String(d) ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
                      >
                        {d}
                      </button>
                   ))}
                   <select 
                      value={payDay} 
                      onChange={(e) => setPayDay(e.target.value)} 
                      className="py-2 pl-3 rounded-lg font-bold text-sm border border-slate-200 bg-white outline-none focus:border-slate-900 w-full"
                   >
                      <option value="">Other</option>
                      {Array.from({length: 31}, (_, i) => i + 1).map(day => (
                         <option key={day} value={day}>{day}</option>
                      ))}
                   </select>
                 </div>
              </div>
          </SettingsGroup>


          {/* GROUP 2: DEBTS & LIABILITIES */}
          <SettingsGroup title="Debts & Liabilities" subtitle="Credit Cards, Mortgages" icon={CreditCard} defaultOpen={isLegacyMode}>
             
             {/* Credit Cards */}
             <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-bold text-slate-900">Credit Cards (Variable)</h4>
                   <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Starts at 0/mo</span>
                </div>
                
                {/* Active Cards Pills */}
                <div className="flex flex-wrap gap-2">
                   {creditCards.map(c => (
                      <div key={c.name} className="flex items-center gap-2 bg-purple-50 px-3 py-2 rounded-lg border border-purple-100 shadow-sm">
                         {c.logo && <img src={c.logo} className="w-4 h-4 object-contain" />}
                         <span className="text-xs font-bold text-purple-700">{c.name}</span>
                         <button onClick={() => toggleCreditCard(c)} className="text-purple-300 hover:text-purple-500"><X className="w-3 h-3" /></button>
                      </div>
                   ))}
                   {creditCards.length === 0 && <span className="text-xs text-slate-400 italic">No cards selected</span>}
                </div>
                
                <CreditCardSelector selectedCards={creditCards} onToggle={toggleCreditCard} />
             </div>

             <div className="h-px bg-slate-100 my-6" />

             {/* Mortgages */}
             <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900">Mortgages (Fixed)</h4>
                <div className="space-y-2">
                   {mortgages.map(m => (
                      <div key={m.name} className="flex items-center gap-2 bg-blue-50 p-2 rounded-xl border border-blue-100 shadow-sm animate-in zoom-in">
                         <div className="flex items-center gap-2 flex-1">
                             {m.logo && <img src={m.logo} className="w-6 h-6 object-contain" />}
                             <span className="text-sm font-bold text-blue-800">{m.name}</span>
                         </div>
                         <div className="relative w-24">
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-blue-300 text-xs font-bold">£</span>
                            <input 
                              type="number" 
                              placeholder="0"
                              value={m.amount}
                              onChange={(e) => updateMortgageAmount(m.name, e.target.value)}
                              className="w-full pl-5 pr-2 py-1.5 bg-white border border-blue-200 rounded-lg text-sm font-bold text-blue-600 outline-none focus:ring-2 focus:ring-blue-200"
                            />
                         </div>
                         <button onClick={() => toggleMortgage(m)} className="p-2 hover:bg-white text-blue-300 hover:text-red-500 rounded-lg transition"><X className="w-4 h-4" /></button>
                      </div>
                   ))}
                </div>
                <MortgageSelector selectedLenders={mortgages} onToggle={toggleMortgage} />
             </div>
          </SettingsGroup>


          {/* GROUP 3: SAVINGS POTS */}
          <SettingsGroup title="Savings Pots" subtitle="Spending Plan" icon={Wallet}>
              <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex items-center gap-3 mb-4">
                  <div className="bg-white p-1.5 rounded-full shadow-sm">
                     {bank?.logo ? <img src={bank.logo} className="w-5 h-5 rounded-full object-contain"/> : <Wallet className="w-5 h-5 text-indigo-500"/>}
                  </div>
                  <div className="flex-1">
                     <p className="text-xs font-bold text-indigo-400 uppercase">{bank?.name || 'Current Account'} (Remainder)</p>
                  </div>
                  <div className="text-lg font-black text-indigo-900">{remainderPercent}%</div>
              </div>

              <div className="space-y-3">
                 {/* Existing Allocations */}
                 {allocations.map(plan => (
                    <div key={plan.id} className="relative group">
                       <div className="flex items-center gap-2 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm z-10 relative overflow-hidden">
                          <button 
                            onClick={() => setOpenColorMenuId(openColorMenuId === plan.id ? null : plan.id)}
                            className="w-10 h-10 rounded-full border-2 border-slate-50 shadow-sm shrink-0 hover:scale-105 transition active:scale-95"
                            style={{ backgroundColor: plan.hex || '#10b981' }}
                          />
                          <input 
                            value={plan.name}
                            onChange={(e) => setAllocations(allocations.map(a => a.id === plan.id ? {...a, name: e.target.value} : a))}
                            className="flex-1 min-w-0 font-bold text-slate-700 bg-transparent border-none outline-none focus:ring-0 text-base" 
                          />
                          <div className="flex items-center gap-1 bg-slate-50 px-2 py-2 rounded-xl border border-slate-100 shrink-0">
                            <input 
                              type="number"
                              value={plan.percentage}
                              onChange={(e) => setAllocations(allocations.map(a => a.id === plan.id ? {...a, percentage: parseFloat(e.target.value) || 0} : a))}
                              className="w-10 bg-transparent text-right font-bold text-slate-800 outline-none p-0 text-base"
                            />
                            <span className="text-slate-400 text-xs font-bold">%</span>
                          </div>
                          <button onClick={() => removeAllocation(plan.id)} className="shrink-0 text-slate-300 hover:text-red-500 p-2 hover:bg-red-50 rounded-xl transition">
                              <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                       
                       {/* Color Menu Dropdown */}
                       {openColorMenuId === plan.id && (
                        <div className="absolute top-14 left-0 z-20 bg-white p-3 rounded-2xl shadow-xl border border-slate-100 w-full animate-in slide-in-from-top-2">
                          <div className="text-xs font-bold text-slate-400 uppercase mb-2">Select Color</div>
                          <div className="flex gap-2 flex-wrap justify-start">
                            {POT_COLORS.map((colorOption) => (
                              <button
                                key={colorOption.id}
                                onClick={() => {
                                  setAllocations(allocations.map(a => a.id === plan.id ? { ...a, hex: colorOption.hex, color: colorOption.tailwind } : a));
                                  setOpenColorMenuId(null);
                                }}
                                className={`w-8 h-8 rounded-full shadow-sm hover:scale-110 transition border-2 ${plan.hex === colorOption.hex ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                                style={{ backgroundColor: colorOption.hex }}
                              >
                                 {plan.hex === colorOption.hex && <Check className="w-4 h-4 text-white mx-auto" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                   </div>
                 ))}

                 {/* New Pot Creator */}
                 <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/60 mt-4">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-2">Add New Pot</p>
                    <div className="flex gap-2 items-center relative">
                        <input 
                          placeholder="Name (e.g. Holiday)"
                          value={newPlanName}
                          onChange={(e) => setNewPlanName(e.target.value)}
                          className="flex-1 min-w-0 p-3 text-base border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-slate-200 transition font-medium"
                        />
                        <div className="relative w-20 shrink-0">
                            <input 
                              type="number"
                              placeholder="0"
                              value={newPlanPercent}
                              onChange={(e) => setNewPlanPercent(e.target.value)}
                              className="w-full p-3 text-base border border-slate-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-slate-200 transition font-bold text-center"
                            />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">%</span>
                        </div>
                         
                         {/* New Pot Color Picker */}
                         <div className="relative shrink-0">
                            <button 
                                onClick={() => setShowNewPotColorMenu(!showNewPotColorMenu)}
                                className="w-11 h-11 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center transition hover:scale-105 active:scale-95"
                                style={{ backgroundColor: newPlanColor.hex }}
                            >
                               <div className="bg-black/10 rounded-full p-1"><Edit2 className="w-3 h-3 text-white" /></div>
                            </button>
                            {showNewPotColorMenu && (
                                <div className="absolute bottom-full right-0 mb-2 p-3 bg-white rounded-2xl shadow-xl border border-slate-100 w-48 z-50 grid grid-cols-5 gap-2">
                                    {POT_COLORS.map((colorOption) => (
                                        <button
                                            key={colorOption.id}
                                            onClick={() => { setNewPlanColor(colorOption); setShowNewPotColorMenu(false); }}
                                            className="w-7 h-7 rounded-full shadow-sm border transition hover:scale-110"
                                            style={{ backgroundColor: colorOption.hex }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                        <button onClick={addAllocation} className="bg-slate-900 text-white w-11 h-11 rounded-xl shadow-lg hover:bg-slate-800 transition active:scale-95 flex items-center justify-center shrink-0">
                          <Plus className="w-5 h-5" />
                        </button>
                    </div>
                 </div>
              </div>
          </SettingsGroup>


          {/* GROUP 4: RECURRING BILLS */}
          <SettingsGroup title="Recurring Bills" subtitle="Default Fixed Expenses" icon={RefreshCw}>
              <div className="space-y-3">
              {defaultExpenses.map(exp => (
                    <div key={exp.id} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                       <div className="flex items-center gap-2">
                          {exp.logo ? <img src={exp.logo} className="w-6 h-6 object-contain rounded-full bg-slate-50" /> : <div className="w-6 h-6 bg-slate-100 rounded-full" />}
                          <span className="font-bold text-slate-700 text-sm">{exp.name}</span>
                          {exp.linkedMerchants?.length > 0 && (
                              <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wider bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                  Linked ({exp.linkedMerchants.length})
                              </span>
                          )}
                       </div>
                       <div className="flex items-center gap-3">
                          <span className={`font-medium text-sm ${exp.amount === 0 ? 'text-orange-500 bg-orange-50 px-2 py-0.5 rounded text-xs' : 'text-slate-600'}`}>
                            {exp.amount > 0 ? formatCurrency(exp.amount, currency) : 'Variable'}
                          </span>
                          <button 
                             onClick={(e) => { e.preventDefault(); setExpenseToLink(exp); }}
                             className={`p-1.5 rounded-lg transition-colors ${exp.linkedMerchants?.length > 0 ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
                             title="Link Bank Transactions"
                          >
                             <LinkIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => removeDefaultExpense(exp.id)} className="text-slate-300 hover:text-red-500"><X className="w-4 h-4" /></button>
                       </div>
                    </div>
                 ))}

<div className="flex gap-2 items-start pt-2">
                     <div className="flex-1">
                       <BrandSearchInput
                          placeholder="New Bill Name"
                          value={newDefExpName}
                          onChange={setNewDefExpName}
                          onSelectBrand={(name, logo) => { 
                              setNewDefExpName(name); 
                              setNewDefExpLogo(logo); 
                          }}
                          
                          // THESE TWO LINES ENABLE THE LOGO LOCK
                          selectedLogo={newDefExpLogo}
                          onClearLogo={() => setNewDefExpLogo(null)}
                          
                          className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
                       />
                     </div>
                     <input 
                        type="number" 
                        className="w-24 p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold" 
                        placeholder="£0" 
                        value={newDefExpAmount} 
                        onChange={e => setNewDefExpAmount(e.target.value)} 
                     />
                     <button onClick={addDefaultExpense} className="bg-slate-900 text-white p-3 rounded-xl">
                        <Plus className="w-5 h-5" />
                     </button>
                 </div>
              </div>
          </SettingsGroup>


         
          {/* GROUP 5: APP PREFERENCES */}
          <SettingsGroup title="Preferences" subtitle="Pace Targets" icon={Target}>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-rose-500 mb-1">Low Warning</label>
                    <input 
                      type="number" 
                      value={paceTargets.low}
                      onChange={(e) => setPaceTargets({ ...paceTargets, low: parseFloat(e.target.value) || 0 })}
                      className="w-full p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 font-bold"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-emerald-600 mb-1">Healthy Goal</label>
                    <input 
                      type="number" 
                      value={paceTargets.high}
                      onChange={(e) => setPaceTargets({ ...paceTargets, high: parseFloat(e.target.value) || 0 })}
                      className="w-full p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600 font-bold"
                    />
                 </div>
              </div>
          </SettingsGroup>

          {/* --- NEW: DANGER ZONE (CONTEXT AWARE) --- */}
          {!isLegacyMode && (
            <div className="mt-8 pt-6 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Data Management</h4>
                
                <div className="bg-white border border-rose-100 rounded-2xl p-4 shadow-sm">
                   <div className="flex items-start gap-3 mb-3">
                      <div className="bg-rose-50 p-2 rounded-lg shrink-0">
                         <AlertTriangle className="w-5 h-5 text-rose-500" />
                      </div>
                      <div>
                         <h3 className="font-bold text-slate-900 text-sm">Reset Monthly Data</h3>
                         <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            This will clear your Salary and Expenses for <strong className="text-rose-600">{currentMonthId}</strong> only. Your settings and pots will be saved.
                         </p>
                      </div>
                   </div>
                   
                   <button 
                      onClick={() => {
                         // 1. Format the date for the popup
                         let dateStr = "this month";
                         if (currentMonthId) {
                            const [year, month] = currentMonthId.split('-');
                            const date = new Date(parseInt(year), parseInt(month) - 1);
                            dateStr = date.toLocaleString('default', { month: 'long', year: 'numeric' });
                         }

                         // 2. Show dynamic confirmation
                         if (confirm(`Are you sure you want to RESET your data for ${dateStr}?\n\nThis action cannot be undone.`)) {
                            onResetMonth();
                            onClose();
                         }
                      }}
                      className="w-full py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl font-bold text-sm transition"
                   >
                      Reset Data
                   </button>
                </div>
            </div>
          )}

        </div>
      </div>

      <LinkExpenseModal 
          isOpen={!!expenseToLink}
          expense={expenseToLink}
          bankTransactions={bankTransactions || []} 
          onClose={() => setExpenseToLink(null)}
          onLink={handleLinkExpenseLocal}
          currency={currency} 
      />

      {/* STICKY FOOTER ACTION BAR */}
      <div className="bg-white p-4 border-t border-slate-200 shrink-0 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] z-20">
         <div className="max-w-2xl mx-auto flex gap-3">
             <button onClick={onClose} className="flex-1 py-4 font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl transition">
               Cancel
             </button>
             <button onClick={handleSave} className="flex-[2] py-4 font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-lg transition active:scale-95 flex items-center justify-center gap-2">
               <Save className="w-5 h-5" /> Save Changes
             </button>
         </div>
      </div>

    </div>
  );
};

// --- UPDATED HELP MODAL ---
const HelpModal = ({ onClose, onStartTutorial }) => {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      question: "Why doesn't this match my bank balance?",
      answer: "That is the goal! Your bank shows you history + current funds. We show you the future. We virtually deduct your bills *now* so you see exactly what is 'Safe-to-Spend' without accidentally touching money meant for bills."
    },
    {
      question: "What should I do on Payday?",
      answer: "1. Enter your Salary.\n2. Add any 'One-Off' expenses (like an MOT or Gift) using the 'New Expense' button.\n3. The remaining 'Safe-to-Spend' figure is yours. Transfer it to pots or spend it freely!"
    },
    {
      question: "Fixed vs. Variable Expenses?",
      answer: "Fixed Bills (in Settings) are recurring costs like Rent/Netflix that copy over every month. Variable Expenses are added on the dashboard and are for *this month only* (like a Dentist trip)."
    }
  ];

  return (
    <div className="fixed inset-0 bg-white/95 backdrop-blur-sm z-50 overflow-y-auto animate-in slide-in-from-bottom-10">
      <div className="bg-white border-b border-slate-100 p-4 sticky top-0 z-10 flex justify-between items-center shadow-sm">
        <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
          <HelpCircle className="w-5 h-5 text-emerald-500" /> User Guide
        </h2>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition">
          <X className="w-6 h-6 text-slate-500" />
        </button>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-8 pb-20">
        
        {/* SECTION 1: DASHBOARD VISUALS */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Dashboard Components</h3>
          
          {/* The Wheel */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4">
             <div className="bg-slate-100 p-3 rounded-full h-fit"><PieChart className="w-5 h-5 text-slate-500" /></div>
             <div>
                <h4 className="font-bold text-slate-800 text-sm">The Budget Wheel</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  This pie chart visualizes your Net Salary. The <span className="text-red-500 font-bold">Red</span> slice is your expenses. The other colors are your savings pots. 
                  <br/><strong>Tip:</strong> Tap any slice to isolate that specific category.
                </p>
             </div>
          </div>

           {/* --- NEW: MONEY MAP EXPLANATION WITH DUMMY DASHBOARD --- */}
           <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
             <div className="flex gap-4">
               <div className="bg-indigo-100 p-3 rounded-full h-fit"><Target className="w-5 h-5 text-indigo-600" /></div>
               <div>
                  <h4 className="font-bold text-slate-800 text-sm">The Money Map</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed mb-3">
                     Once your bills are deducted, this map shows you exactly where your <strong>remaining money</strong> lives.
                  </p>
               </div>
             </div>

             {/* DUMMY DASHBOARD VISUAL */}
             <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 text-center">How it works</p>
                <div className="flex flex-col gap-2">
                   {/* Dummy Current Account Card */}
                   <div className="bg-slate-800 text-white p-3 rounded-lg shadow-md flex justify-between items-center opacity-90">
                      <div className="flex items-center gap-2">
                         <div className="bg-white/20 p-1.5 rounded"><Wallet className="w-3 h-3" /></div>
                         <div>
                            <div className="text-[10px] font-bold opacity-70">Current Account</div>
                            <div className="text-xs font-bold">Safe to Spend</div>
                         </div>
                      </div>
                      <div className="text-right">
                         <div className="text-xs font-bold">£450.00</div>
                      </div>
                   </div>
                   {/* Dummy Pot Card */}
                   <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-sm flex justify-between items-center opacity-60">
                      <div className="flex items-center gap-2">
                         <div className="bg-emerald-100 text-emerald-600 p-1.5 rounded"><Target className="w-3 h-3" /></div>
                         <div className="text-[10px] font-bold text-slate-600">Savings Pot</div>
                      </div>
                      <div className="text-xs font-bold text-slate-400">£200.00</div>
                   </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-3 text-center leading-relaxed">
                   The dark card is your <strong>Safe-to-Spend</strong> daily money. The light cards are your Pots. 
                   Move money physically in your bank, then update the Pots here to match.
                </p>
             </div>
          </div>
        </section>

        {/* SECTION 2: MANAGING MONEY */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Managing Money</h3>
             <button 
               onClick={() => onStartTutorial('add_expense')}
               className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-200 transition flex items-center gap-1"
             >
               <Zap className="w-3 h-3" /> Tutorial
             </button>
          </div>
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <ul className="space-y-4">
              <li className="flex gap-3">
                 <div className="mt-1 bg-white p-1 rounded border border-slate-200"><Search className="w-3 h-3 text-slate-500" /></div>
                 <div>
                    <span className="font-bold text-slate-800 text-sm">Smart Add:</span>
                    <p className="text-xs text-slate-500">When adding a bill, type a brand name (e.g. "Spotify") to automatically find its logo.</p>
                 </div>
              </li>
              <li className="flex gap-3">
                 <div className="mt-1 bg-white p-1 rounded border border-slate-200"><ArrowUpDown className="w-3 h-3 text-slate-500" /></div>
                 <div>
                    <span className="font-bold text-slate-800 text-sm">Swipe Actions (Mobile):</span>
                    <p className="text-xs text-slate-500">
                       On the expenses list: <br/>
                       • <strong>Swipe Right</strong> to Edit amount.<br/>
                       • <strong>Swipe Left</strong> to Delete.
                    </p>
                 </div>
              </li>
            </ul>
          </div>
        </section>

        {/* SECTION 3: TOOLS & REPORTS */}
        <section className="space-y-4">
           <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Tools & Power Features</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              
              {/* Analytics */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                 <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="w-4 h-4 text-emerald-500" />
                    <span className="font-bold text-sm text-slate-800">Analytics</span>
                 </div>
                 <p className="text-xs text-slate-500">View 6-month trends, income variances, and future savings projections.</p>
              </div>

              {/* Sandbox */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                 <div className="flex items-center gap-2 mb-2">
                    <FlaskConical className="w-4 h-4 text-indigo-500" />
                    <span className="font-bold text-sm text-slate-800">Sandbox Mode</span>
                 </div>
                 <p className="text-xs text-slate-500">A safe simulator. Change salaries or add huge bills to test scenarios without saving data.</p>
              </div>

              {/* Reports */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white col-span-full">
                 <div className="flex items-center gap-2 mb-2">
                    <Printer className="w-4 h-4 text-slate-500" />
                    <span className="font-bold text-sm text-slate-800">Reports Center</span>
                 </div>
                 <p className="text-xs text-slate-500">Generate printable PDF statements for the current month or your full annual history.</p>
              </div>
           </div>
        </section>

        {/* SECTION 4: FAQ */}
        <section className="space-y-4">
           <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Common Questions</h3>
           <div className="space-y-2">
              {faqs.map((item, i) => (
                <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
                   <button 
                     onClick={() => setOpenFaq(openFaq === i ? null : i)}
                     className="w-full flex justify-between items-center p-4 bg-slate-50 hover:bg-slate-100 transition text-left"
                   >
                      <span className="font-bold text-slate-700 text-sm">{item.question}</span>
                      <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${openFaq === i ? 'rotate-90' : ''}`} />
                   </button>
                   {openFaq === i && (
                     <div className="p-4 bg-white text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-in slide-in-from-top-2 whitespace-pre-line">
                        {item.answer}
                     </div>
                   )}
                </div>
              ))}
           </div>
        </section>

      </div>
    </div>
  );
};


// --- NEW CONSTANTS: UK BANKS ---
const UK_BANKS = [
  { id: 'monzo', name: 'Monzo', domain: 'monzo.com', color: '#14213d' },
  { id: 'starling', name: 'Starling', domain: 'starlingbank.com', color: '#3D8D7A' },
  { id: 'lloyds', name: 'Lloyds', domain: 'lloydsbank.com', color: '#006A4D' },
  { id: 'barclays', name: 'Barclays', domain: 'barclays.co.uk', color: '#00AEEF' },
  { id: 'hsbc', name: 'HSBC', domain: 'hsbc.co.uk', color: '#DB0011' },
  { id: 'natwest', name: 'NatWest', domain: 'natwest.com', color: '#42145F' },
  { id: 'santander', name: 'Santander', domain: 'santander.co.uk', color: '#EC0000' },
  { id: 'halifax', name: 'Halifax', domain: 'halifax.co.uk', color: '#005EB8' },
  { id: 'revolut', name: 'Revolut', domain: 'revolut.com', color: '#0075EB' },
  { id: 'nationwide', name: 'Nationwide', domain: 'nationwide.co.uk', color: '#D2112C' },
  { id: 'natwest-biz', name: 'NatWest Business', domain: 'natwest.com', color: '#42145F' },
];

// --- NEW: UK CREDIT CARDS ---
const UK_CREDIT_CARDS = [
  { id: 'amex', name: 'American Express', domain: 'americanexpress.com' },
  { id: 'barclaycard', name: 'Barclaycard', domain: 'barclays.co.uk' }, // Often shares domain
  { id: 'capitalone', name: 'Capital One', domain: 'capitalone.co.uk' },
  { id: 'mbna', name: 'MBNA', domain: 'mbna.co.uk' },
  { id: 'tesco', name: 'Tesco Bank', domain: 'tescobank.com' },
  { id: 'sainsburys', name: 'Sainsburys Bank', domain: 'sainsburysbank.co.uk' },
  { id: 'santander_cc', name: 'Santander Cards', domain: 'santander.co.uk' },
  { id: 'natwest_cc', name: 'NatWest Cards', domain: 'natwest.com' },
  { id: 'halifax_cc', name: 'Halifax Cards', domain: 'halifax.co.uk' },
  { id: 'virgin', name: 'Virgin Money', domain: 'virginmoney.com' },
];

// --- NEW: UK MORTGAGE LENDERS ---
const UK_MORTGAGE_LENDERS = [
  { id: 'nationwide', name: 'Nationwide', domain: 'nationwide.co.uk' },
  { id: 'halifax_mort', name: 'Halifax', domain: 'halifax.co.uk' },
  { id: 'santander_mort', name: 'Santander', domain: 'santander.co.uk' },
  { id: 'barclays_mort', name: 'Barclays', domain: 'barclays.co.uk' },
  { id: 'natwest_mort', name: 'NatWest', domain: 'natwest.com' },
  { id: 'hsbc_mort', name: 'HSBC', domain: 'hsbc.co.uk' },
  { id: 'lloyds_mort', name: 'Lloyds Bank', domain: 'lloydsbank.com' },
  { id: 'coventry', name: 'Coventry BS', domain: 'coventrybuildingsociety.co.uk' },
  { id: 'tsb_mort', name: 'TSB', domain: 'tsb.co.uk' },
  { id: 'virgin_mort', name: 'Virgin Money', domain: 'virginmoney.com' },
  { id: 'yorkshire', name: 'Yorkshire BS', domain: 'ybs.co.uk' },
  { id: 'skipton', name: 'Skipton BS', domain: 'skipton.co.uk' },
];

// --- ADMIN TEST LAB SCENARIOS ---
const DEMO_SCENARIOS = {
  'ONBOARDING_NEW': {
    label: 'Fresh User (Onboarding)',
    description: 'Simulates a user who just signed up. No settings, no data.',
    overrides: {
      onboardingComplete: false,
      userSettings: { displayName: '', currency: 'GBP', allocationRules: [], defaultFixedExpenses: [] },
      salary: '', expenses: [], actualSavings: {}
    }
  },
  'LEGACY_UPDATE': {
    label: 'Legacy User (Update Required)',
    description: 'Simulates an existing user who needs to add Bank & Payday to continue.',
    overrides: {
      onboardingComplete: true,
      userSettings: { 
        displayName: 'Old User', 
        currency: 'GBP', 
        allocationRules: DEFAULT_ALLOCATIONS, 
        defaultFixedExpenses: DEFAULT_FIXED_EXPENSES,
        bankDetails: null,
        payDay: null 
      },
      salary: '2500', 
      expenses: DEFAULT_FIXED_EXPENSES, 
      actualSavings: {}
    }
  },
  'EMPTY_MONTH': {
    label: 'Month Reset (No Data)',
    description: 'User is set up, but has added no data for this month yet.',
    overrides: {
      onboardingComplete: true,
      salary: '', 
      expenses: [], 
      actualSavings: {}
    }
  }
};

// --- NEW HELPER: PAYDAY CALCULATOR ---
const calculateDaysUntilPayday = (payDayStr, salaryInputted) => {
  const today = new Date();
  const currentDay = today.getDate();
  const payDay = parseInt(payDayStr) || 1; // Default to 1st if error
  
  // Logic:
  // If we have salary data, we are likely budgeting for the period STARTING on the next payday.
  // However, usually "Days Left" implies "How long do I have to make this money last?"
  
  // If today is 23rd, Payday is 25th. 
  // Scenario A: I haven't been paid yet. I have 2 days left of OLD money.
  // Scenario B: I just got paid (or input salary early). I have ~30 days until NEXT pay.
  
  // Based on your prompt: "If salary entered BEFORE payday, assume countdown is for NEXT month"
  
  let targetDate = new Date(today.getFullYear(), today.getMonth(), payDay);
  
  // If today is AFTER payday (e.g. 26th, Payday 25th), target is next month
  if (currentDay >= payDay) {
     targetDate.setMonth(targetDate.getMonth() + 1);
  } else {
     // Today is BEFORE payday (e.g. 23rd, Payday 25th).
     // IF salary is entered, we assume we are prepping for the new cycle, so target is NEXT month.
     if (salaryInputted) {
        // targetDate is currently THIS month's payday (25th). 
        // We want the ONE AFTER (Next Month).
        // Wait, if I enter salary early, I want to know how long THAT salary has to last. 
        // It has to last until the payday AFTER the upcoming one.
        // Actually, easiest interpretation: Days Left = Days until the Next Payday occurs.
        
        // Let's stick to strict "Days until money runs out / refresh".
        // If I input salary today (23rd) for the cycle starting 25th, 
        // my "Days Left" for that new money is roughly 30 days (from 25th to 25th).
     }
  }

  // SIMPLIFIED LOGIC based on prompt specifics:
  // If Salary is present > 0, and Today < Payday:
  // We assume the user is "early" and looking at the UPCOMING month. 
  // So the target is Payday of NEXT month.
  if (salaryInputted && parseFloat(salaryInputted) > 0 && currentDay < payDay) {
      targetDate = new Date(today.getFullYear(), today.getMonth() + 1, payDay);
  } else if (currentDay >= payDay) {
      // Standard: It's past payday, next one is next month
      targetDate = new Date(today.getFullYear(), today.getMonth() + 1, payDay);
  }
  // Else (Today < Payday, no salary input yet) Target is THIS month's payday (Upcoming)

  const diffTime = Math.abs(targetDate - today);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
};

// --- NEW COMPONENT: ONBOARDING WIZARD ---

const TRUELAYER_PROVIDERS = {
  'monzo': 'ob-monzo', 'barclays': 'ob-barclays', 'natwest': 'ob-natwest', 'natwest business': 'ob-natwest-business', 'lloyds': 'ob-lloyds',
  'halifax': 'ob-halifax', 'santander': 'ob-santander', 'hsbc': 'ob-hsbc', 'starling': 'ob-starling',
  'revolut': 'ob-revolut', 'nationwide': 'ob-nationwide', 'first direct': 'ob-first-direct', 'tsb': 'ob-tsb',
  'amex': 'ob-amex', 'american express': 'ob-amex', 'capital one': 'ob-capital-one', 'mbna': 'ob-mbna',
  'virgin money': 'ob-virgin-money', 'chase': 'ob-chase', 'mock bank': 'mock', 'mock': 'mock'
};

// --- FULLY REVAMPED 10-STEP CAROUSEL ONBOARDING WIZARD ---

// Helper component to create the Parallax Slide effect
const OnboardingSlide = ({ isActive, children, center = false }) => (
  <div className={`w-full h-full shrink-0 overflow-y-auto px-4 sm:px-6 flex flex-col items-center ${center ? 'justify-center py-6' : 'justify-start pt-28 pb-48'} no-scrollbar`}>
     <div className={`max-w-md w-full space-y-8 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] transform ${isActive ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-[0.95] pointer-events-none'}`}>
        {children}
     </div>
  </div>
);

const AutoDetectModal = ({ isOpen, onClose, bankTransactions, onAddBills, currency }) => {
  const [selected, setSelected] = useState([]);

  useEffect(() => {
      if (isOpen) setSelected([]);
  }, [isOpen]);

  if (!isOpen) return null;

  const getFrequency = (dates) => {
      if (dates.length < 2) return "One-off";
      const diffs = [];
      for (let i = 0; i < dates.length - 1; i++) {
          const d1 = new Date(dates[i]);
          const d2 = new Date(dates[i+1]);
          diffs.push(Math.abs((d1 - d2) / (1000 * 60 * 60 * 24)));
      }
      const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;

      if (avgDiff >= 6 && avgDiff <= 8) return "Weekly";
      if (avgDiff >= 13 && avgDiff <= 15) return "Fortnightly";
      if (avgDiff >= 27 && avgDiff <= 33) return "Monthly";
      if (avgDiff >= 85 && avgDiff <= 95) return "Quarterly";
      if (avgDiff >= 355 && avgDiff <= 375) return "Annually";
      return `Every ${Math.round(avgDiff)} days`;
  };

  const formatUKDate = (dateStr) => {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const merchantData = {};
  (bankTransactions || []).forEach(tx => {
      if (tx.amount >= 0 || tx.category === 'Transfer') return;
      
      let cleanName = (tx.merchant && tx.merchant !== 'Unknown') ? tx.merchant : tx.description;
      cleanName = cleanName.replace(/direct debit|dd|standing order|visa|mastercard|payment/ig, '').replace(/[0-9]/g, '').trim();
      cleanName = cleanName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ').trim();
      if (!cleanName || cleanName.length < 2) cleanName = (tx.merchant || tx.description).substring(0, 15).trim();

      if (!merchantData[cleanName]) merchantData[cleanName] = [];
      merchantData[cleanName].push(tx);
  });

  const processedMerchants = Object.keys(merchantData).map(merchant => {
      const txs = merchantData[merchant].sort((a, b) => new Date(b.date) - new Date(a.date));
      const dates = txs.map(t => t.date);
      return {
          merchant,
          count: txs.length,
          lastAmount: Math.abs(txs[0].amount),
          lastDate: txs[0].date,
          frequency: getFrequency(dates)
      };
  });

  // Only show recurring (>1)
  const regularMerchants = processedMerchants
      .filter(m => m.count > 1)
      .sort((a, b) => a.merchant.localeCompare(b.merchant));

  const toggleMerchant = (m) => {
      setSelected(prev => prev.some(x => x.merchant === m.merchant) ? prev.filter(x => x.merchant !== m.merchant) : [...prev, m]);
  };

  const currencySymbol = currency === 'GBP' ? '£' : currency === 'USD' ? '$' : '€';

  return (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[250] flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl flex flex-col max-h-[85vh]">
              <div className="shrink-0 mb-4">
                  <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><Search className="w-5 h-5 text-indigo-500" /> Detected Bills</h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">We found these regular payments. Select the ones you want to add as linked bills.</p>
              </div>
              
              <div className="overflow-y-auto custom-scrollbar space-y-2 mb-4 pr-2 flex-1">
                  {regularMerchants.map(item => {
                      const isSelected = selected.some(x => x.merchant === item.merchant);
                      return (
                          <button 
                              key={item.merchant}
                              onClick={() => toggleMerchant(item)}
                              className={`w-full text-left px-4 py-3 rounded-xl border transition flex gap-3 items-center ${isSelected ? 'bg-indigo-50 border-indigo-200 shadow-inner' : 'bg-white border-slate-200 hover:border-indigo-200'}`}
                          >
                              <div className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300'}`}>
                                  {isSelected && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <div className="flex flex-col gap-0.5 w-full min-w-0">
                                  <div className="flex justify-between items-center w-full gap-2">
                                      <span className={`text-sm font-bold truncate ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{item.merchant}</span>
                                      <span className="text-sm font-bold text-slate-800 shrink-0">{currencySymbol}{item.lastAmount.toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between items-center w-full text-[10px] sm:text-xs text-slate-500 font-medium">
                                      <span>Last Paid {formatUKDate(item.lastDate)}</span>
                                      <span className="bg-slate-100/80 px-1.5 py-0.5 rounded text-slate-600">{item.frequency}</span>
                                  </div>
                              </div>
                          </button>
                      );
                  })}
                  {regularMerchants.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No regular bank transactions found.</p>}
              </div>
              
              <div className="flex gap-3 shrink-0">
                  <button onClick={onClose} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                  <button onClick={() => onAddBills(selected)} className="flex-[2] py-3 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 transition shadow-lg shadow-indigo-200">
                      Add {selected.length} Bills
                  </button>
              </div>
          </div>
      </div>
  );
};


const OnboardingWizard = ({ user, currentSettings = {}, onComplete, onSaveDraft, onConnectBank, bankingData, showToast }) => {
  const [step, setStep] = useState(currentSettings?.onboardingStep || 0); 
  
  // States
  const [name, setName] = useState(currentSettings?.displayName || user?.displayName || '');
  const [currency, setCurrency] = useState(currentSettings?.currency || 'GBP');
  const [bank, setBank] = useState(currentSettings?.bankDetails || null);
  const [additionalBanks, setAdditionalBanks] = useState(currentSettings?.additionalBanks || []);
  const [payDay, setPayDay] = useState(currentSettings?.payDay || '');
  
  const [hasAdditional, setHasAdditional] = useState(currentSettings?.additionalBanks?.length > 0 ? 'yes' : null);
  const [hasCreditCards, setHasCreditCards] = useState(currentSettings?.creditCards?.length > 0 ? 'yes' : null);
  const [creditCards, setCreditCards] = useState(currentSettings?.creditCards || []);
  const [hasMortgages, setHasMortgages] = useState(currentSettings?.mortgages?.length > 0 ? 'yes' : null);
  const [mortgages, setMortgages] = useState(currentSettings?.mortgages || []);
  
  const [pots, setPots] = useState(currentSettings?.allocationRules || DEFAULT_ALLOCATIONS);
  const [newPotName, setNewPotName] = useState('');
  const [newPotPercent, setNewPotPercent] = useState('');
  
  const [bills, setBills] = useState(currentSettings?.defaultFixedExpenses || []);
  const [newBillName, setNewBillName] = useState('');
  const [newBillAmount, setNewBillAmount] = useState('');
  const [newBillLogo, setNewBillLogo] = useState(null);

  const [paceTargets, setPaceTargets] = useState(currentSettings?.dailyPaceTargets || { low: 10, high: 30 });

  // --- NEW STATES FOR AUTO-SCANNING BILLS ---
  const [isScanningBills, setIsScanningBills] = useState(false);
  const [editingBillId, setEditingBillId] = useState(null);
  const [scannedTransactions, setScannedTransactions] = useState([]);
  const [showAutoDetectModal, setShowAutoDetectModal] = useState(false);

  const totalPercent = pots.reduce((sum, p) => sum + p.percentage, 0);

  // Sync step if returning from TrueLayer
  useEffect(() => {
     if (currentSettings?.onboardingStep !== undefined && currentSettings.onboardingStep > step) {
         setStep(currentSettings.onboardingStep);
     }
  }, [currentSettings?.onboardingStep]);

  const checkConnection = (bankName) => {
      if (!bankName) return false;
      const searchName = bankName.toLowerCase().trim();
      const matchedKey = Object.keys(TRUELAYER_PROVIDERS).find(key => searchName.includes(key));
      const providerId = matchedKey ? TRUELAYER_PROVIDERS[matchedKey] : null;
      return providerId && bankingData?.connections?.[providerId] ? true : false;
  };

  const getProviderId = (bankName) => {
      if (!bankName) return null;
      const searchName = bankName.toLowerCase().trim();
      const matchedKey = Object.keys(TRUELAYER_PROVIDERS).find(key => searchName.includes(key));
      return matchedKey ? TRUELAYER_PROVIDERS[matchedKey] : null;
  };

  const handleNext = async (nextStep) => {
      setStep(nextStep);
      // Ensure we only save bills the user hasn't explicitly excluded
      const validBills = bills.filter(b => b.included !== false);
      const draft = {
          displayName: name, currency, bankDetails: bank, additionalBanks, payDay, creditCards, mortgages, allocationRules: pots, defaultFixedExpenses: validBills, dailyPaceTargets: paceTargets, onboardingStep: nextStep, onboardingComplete: false
      };
      await onSaveDraft(draft);
  };

  const handleConnect = async (providerId, currentStep) => {
      if (!providerId) {
          alert("Automatic connection is not available for this specific bank yet. You can still track it manually!");
          return;
      }
      const draft = {
          displayName: name, currency, bankDetails: bank, additionalBanks, payDay, creditCards, mortgages, allocationRules: pots, defaultFixedExpenses: bills, dailyPaceTargets: paceTargets, onboardingStep: currentStep, onboardingComplete: false
      };
      await onSaveDraft(draft);
      onConnectBank(providerId);
  };

  const handleFinish = () => {
    // Only save bills the user actually checked
    const validBills = bills.filter(b => b.included !== false);
    const finalSettings = {
      displayName: name, currency, bankDetails: bank, additionalBanks, payDay, creditCards, mortgages, allocationRules: pots, defaultFixedExpenses: validBills, dailyPaceTargets: paceTargets, onboardingStep: 10, onboardingComplete: true 
    };
    onComplete(finalSettings);
  };

  // --- BILLS MANAGEMENT LOGIC ---
  const addPot = () => {
    if (!newPotName || !newPotPercent) return;
    const colors = ['bg-indigo-100 text-indigo-700 bar-indigo', 'bg-amber-100 text-amber-700 bar-amber', 'bg-purple-100 text-purple-700 bar-purple', 'bg-rose-100 text-rose-700 bar-rose', 'bg-cyan-100 text-cyan-700 bar-cyan'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    setPots([...pots, { id: Date.now().toString(), name: newPotName, percentage: parseFloat(newPotPercent), color: randomColor }]);
    setNewPotName(''); setNewPotPercent('');
  };

  const addBill = () => {
    if (!newBillName) return;
    setBills([...bills, { id: Date.now().toString(), name: newBillName, amount: parseFloat(newBillAmount) || 0, type: 'fixed', logo: newBillLogo, included: true }]);
    setNewBillName(''); setNewBillAmount(''); setNewBillLogo(null);
  };

  const updateBill = (id, updates) => {
      setBills(bills.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const toggleBillInclude = (id) => {
      setBills(bills.map(b => b.id === id ? { ...b, included: b.included === false ? true : false } : b));
  };

  // --- THE MAGIC AUTO-SCAN LOGIC (UPGRADED API LOGO MATCHER) ---
  const handleScanBills = async () => {
    setIsScanningBills(true);
    triggerHaptic();
    const internalToast = showToast || alert;
    
    try {
        const connections = Object.values(bankingData?.connections || {});
        if (connections.length === 0) {
            internalToast("Please connect a bank account in the earlier steps first to auto-detect bills!");
            setIsScanningBills(false);
            return;
        }

        let allTransactions = [];
        const toDate = new Date();
        const fromDate = new Date();
        fromDate.setDate(toDate.getDate() - 90); 

        for (const conn of connections) {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    refreshToken: conn.refreshToken,
                    clientId: import.meta.env.VITE_TL_CLIENT_ID,
                    accounts: conn.accounts,
                    from: fromDate.toISOString(),
                    to: toDate.toISOString()
                })
            });
            const data = await response.json();
            if (data.success && data.transactions) {
                allTransactions = [...allTransactions, ...data.transactions];
            }
        }

        if (allTransactions.length === 0) {
            internalToast("No recent transactions found.");
        } else {
            setScannedTransactions(allTransactions);
            setShowAutoDetectModal(true);
        }

    } catch (error) {
        console.error(error);
        internalToast("Error scanning for bills.");
    } finally {
        setIsScanningBills(false);
    }
};

const handleAddDetectedBills = async (selectedItems) => {
    setShowAutoDetectModal(false);
    setIsScanningBills(true); 

    const LOGO_PUBLIC_KEY = import.meta.env.VITE_LOGO_DEV_PUBLIC_KEY;
    const LOGO_SECRET_KEY = import.meta.env.VITE_LOGO_DEV_SECRET_KEY;
    
    const newDetected = [];

    for (const item of selectedItems) {
        let finalLogoUrl = null;
        if (LOGO_SECRET_KEY) {
            try {
                const res = await fetch(`https://api.logo.dev/search?q=${encodeURIComponent(item.merchant)}`, {
                    headers: { 'Authorization': `Bearer ${LOGO_SECRET_KEY}` }
                });
                const searchData = await res.json();
                if (searchData && searchData.length > 0) {
                    finalLogoUrl = `https://img.logo.dev/${searchData[0].domain}?token=${LOGO_PUBLIC_KEY}`;
                }
            } catch (error) {
                console.warn("Logo search failed for", item.merchant);
            }
        }

        if (!finalLogoUrl) {
            const guessDomain = item.merchant.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com';
            finalLogoUrl = `https://img.logo.dev/${guessDomain}?token=${LOGO_PUBLIC_KEY}`;
        }

        newDetected.push({
            id: 'auto_' + Date.now() + Math.random(),
            name: item.merchant,
            amount: item.lastAmount, 
            type: 'fixed',
            logo: finalLogoUrl,
            included: true,
            linkedMerchants: [item.merchant] // <--- SAVES THE LINK!
        });
    }

    setBills(prev => {
        const newBills = [...prev];
        newDetected.forEach(d => {
            if (!newBills.some(b => b.name.toLowerCase() === d.name.toLowerCase())) {
                newBills.push(d);
            }
        });
        return newBills;
    });

    setIsScanningBills(false);
    if (showToast) showToast(`Added ${newDetected.length} linked bills!`);
};

  const toggleCard = (card) => setCreditCards(prev => prev.some(c => c.name === card.name) ? prev.filter(c => c.name !== card.name) : [...prev, card]);
  const toggleMortgage = (lender) => setMortgages(prev => prev.some(m => m.name === lender.name) ? prev.filter(m => m.name !== lender.name) : [...prev, { ...lender, amount: '' }]);
  const updateMortgageAmount = (lenderName, amt) => setMortgages(prev => prev.map(m => m.name === lenderName ? { ...m, amount: parseFloat(amt) || 0 } : m));

  return (
    <div className="fixed inset-0 bg-slate-50 z-[200] overflow-hidden flex flex-col font-sans">
      
      {/* HEADER: PROGRESS BAR (Sticky) */}
      <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-slate-50 to-transparent z-10 pointer-events-none" />
      <div className="absolute top-8 left-0 right-0 z-20 px-6 pointer-events-auto">
         {step > 0 && (
             <div className="flex justify-center gap-1.5 max-w-md mx-auto flex-wrap">
             {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                 <div key={i} className={`h-2 rounded-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${step === i ? 'w-8 bg-slate-900 shadow-md' : step > i ? 'w-2 bg-emerald-500' : 'w-2 bg-slate-200'}`} />
             ))}
             </div>
         )}
      </div>

      {/* CAROUSEL TRACK */}
      <div 
         className="flex w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)]"
         style={{ transform: `translateX(-${step * 100}%)` }}
      >
        
        {/* STEP 0: INTRO */}
        <OnboardingSlide isActive={step === 0} center>
          <div className="text-center space-y-6">
            <div className="bg-emerald-100 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl rotate-3">
               <Wallet className="w-12 h-12 text-emerald-600" />
            </div>
            <h1 className="text-4xl font-bold text-slate-800">Welcome to<br/>Budget Planner</h1>
            <p className="text-slate-500 text-lg">Let's build a financial system that works for you, not against you.</p>
            <button onClick={() => handleNext(1)} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 transition active:scale-95">
              Let's Begin
            </button>
          </div>
        </OnboardingSlide>

        {/* STEP 1: NAME */}
        <OnboardingSlide isActive={step === 1}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">What's your name?</h2>
            <p className="text-slate-500 mt-2">So we know what to call you.</p>
          </div>
          <input 
              autoFocus={step === 1}
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="w-full p-4 rounded-2xl bg-white border border-slate-200 text-xl font-bold text-slate-800 text-center outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm transition"
              placeholder="e.g. Yaseen"
          />
          <div className="flex gap-3 pt-4">
              <button disabled={!name} onClick={() => handleNext(2)} className="w-full bg-slate-900 disabled:bg-slate-300 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-slate-800 transition active:scale-95">
                Next
              </button>
          </div>
        </OnboardingSlide>

        {/* STEP 2: CURRENCY */}
        <OnboardingSlide isActive={step === 2}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Choose Currency</h2>
            <p className="text-slate-500 mt-2">Select your primary currency.</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {['GBP', 'USD', 'EUR'].map(c => (
              <button 
                key={c} onClick={() => setCurrency(c)}
                className={`py-6 rounded-2xl font-bold text-xl border-2 transition active:scale-95 ${currency === c ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex gap-3 pt-4">
              <button onClick={() => handleNext(1)} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button onClick={() => handleNext(3)} className="w-2/3 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">Continue</button>
          </div>
        </OnboardingSlide>

        {/* STEP 3: SALARY BANK */}
        <OnboardingSlide isActive={step === 3}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Salary Bank</h2>
            <p className="text-slate-500 mt-2">Which bank is your salary paid into?</p>
          </div>
          
          {!bank ? (
             <BankSelector selectedBank={null} onSelect={setBank} />
          ) : (
             <div className="bg-white border border-slate-200 p-6 rounded-2xl text-center space-y-4 shadow-sm animate-in zoom-in-95">
                <img src={bank.logo} className="w-16 h-16 mx-auto rounded-full object-contain bg-white border border-slate-100 p-1 shadow-sm" />
                <h3 className="font-bold text-xl text-slate-800">{bank.name}</h3>
                
                {checkConnection(bank.name) ? (
                    <div className="bg-emerald-100 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 animate-in zoom-in-95">
                       <CheckCircle2 className="w-6 h-6 animate-pulse" /> Connected Successfully!
                    </div>
                ) : (
                    <div className="space-y-3">
                       <p className="text-sm text-slate-500">Connect securely via Open Banking to automatically sync your live balances.</p>
                       <button onClick={() => handleConnect(getProviderId(bank.name), 3)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition shadow-lg active:scale-95">
                          Connect {bank.name}
                       </button>
                       <button onClick={() => setBank(null)} className="text-sm text-slate-400 font-bold hover:text-slate-600 transition">Choose a different bank</button>
                    </div>
                )}
             </div>
          )}

          <div className="flex gap-3 pt-4">
              <button onClick={() => { setBank(null); handleNext(2); }} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button disabled={!bank} onClick={() => handleNext(4)} className="w-2/3 bg-slate-900 disabled:bg-slate-300 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">
                {bank && !checkConnection(bank.name) ? 'Skip Connection' : 'Next Step'}
              </button>
          </div>
        </OnboardingSlide>

        {/* STEP 4: ADDITIONAL ACCOUNTS */}
        <OnboardingSlide isActive={step === 4}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Other Accounts</h2>
            <p className="text-slate-500 mt-2">Do you have any other current accounts?</p>
          </div>

          {hasAdditional === null ? (
              <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setHasAdditional('yes')} className="bg-white border-2 border-slate-200 hover:border-indigo-400 py-8 rounded-2xl font-bold text-lg text-slate-700 transition shadow-sm active:scale-95">Yes</button>
                  <button onClick={() => { setHasAdditional('no'); handleNext(5); }} className="bg-white border-2 border-slate-200 hover:border-emerald-400 py-8 rounded-2xl font-bold text-lg text-slate-700 transition shadow-sm active:scale-95">No</button>
              </div>
          ) : (
              <div className="space-y-4">
                  {additionalBanks.map(b => (
                      <div key={b.id || b.name} className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-xl shadow-sm animate-in zoom-in-95">
                          <div className="flex items-center gap-3">
                              {b.logo && <img src={b.logo} className="w-8 h-8 rounded-full object-contain bg-white border border-slate-100 p-0.5" />}
                              <span className="font-bold text-slate-700">{b.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                              {checkConnection(b.name) ? (
                                  <span className="text-emerald-600 font-bold text-xs flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100"><CheckCircle2 className="w-4 h-4"/> Connected</span>
                              ) : (
                                  <button onClick={() => handleConnect(getProviderId(b.name), 4)} className="text-xs font-bold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition shadow-sm">Connect</button>
                              )}
                              <button onClick={() => setAdditionalBanks(additionalBanks.filter(x => x.id !== b.id))} className="text-slate-300 hover:text-rose-500 p-1"><X className="w-4 h-4"/></button>
                          </div>
                      </div>
                  ))}
                  <div className="pt-2">
                  <BankSelector 
                     selectedBanks={additionalBanks} 
                     onSelect={(b) => {
                        if (additionalBanks.some(existing => existing.name === b.name)) {
                            setAdditionalBanks(additionalBanks.filter(existing => existing.name !== b.name));
                        } else {
                            setAdditionalBanks([...additionalBanks, {...b, id: Date.now().toString()}]);
                        }
                     }} 
                  />
                  </div>
              </div>
          )}

          <div className="flex gap-3 pt-4">
              <button onClick={() => { setHasAdditional(null); handleNext(3); }} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button onClick={() => handleNext(5)} className="w-2/3 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">Continue</button>
          </div>
        </OnboardingSlide>

        {/* STEP 5: PAYDAY */}
        <OnboardingSlide isActive={step === 5}>
           <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">When is Payday?</h2>
            <p className="text-slate-500 mt-2">We use this to track your monthly cycle.</p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
              <div className="grid grid-cols-7 gap-2">
              {Array.from({length: 31}, (_, i) => i + 1).map(day => (
                  <button 
                      key={day} onClick={() => setPayDay(String(day))}
                      className={`aspect-square rounded-lg font-bold flex items-center justify-center transition active:scale-95 ${payDay === String(day) ? 'bg-slate-900 text-white shadow-md scale-110' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'}`}
                  >
                      {day}
                  </button>
              ))}
              </div>
          </div>
          {payDay && (
            <div className="text-center font-bold text-emerald-600 bg-emerald-50 p-3 rounded-xl border border-emerald-100 animate-in zoom-in-95">
              Payday is on the {payDay}{['1','21','31'].includes(payDay)?'st':['2','22'].includes(payDay)?'nd':['3','23'].includes(payDay)?'rd':'th'}
            </div>
          )}
          <div className="flex gap-3 pt-4">
              <button onClick={() => handleNext(4)} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button disabled={!payDay} onClick={() => handleNext(6)} className="w-2/3 bg-slate-900 disabled:bg-slate-300 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">Next</button>
          </div>
        </OnboardingSlide>

        {/* STEP 6: CREDIT CARDS */}
        <OnboardingSlide isActive={step === 6}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Credit Cards</h2>
            <p className="text-slate-500 mt-2">Do you have any credit cards you pay off monthly?</p>
          </div>

          {hasCreditCards === null ? (
              <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setHasCreditCards('yes')} className="bg-white border-2 border-slate-200 hover:border-indigo-400 py-8 rounded-2xl font-bold text-lg text-slate-700 transition shadow-sm active:scale-95">Yes</button>
                  <button onClick={() => { setHasCreditCards('no'); handleNext(7); }} className="bg-white border-2 border-slate-200 hover:border-emerald-400 py-8 rounded-2xl font-bold text-lg text-slate-700 transition shadow-sm active:scale-95">No</button>
              </div>
          ) : (
              <div className="space-y-4">
                  {creditCards.map(c => (
                      <div key={c.name} className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-xl shadow-sm animate-in zoom-in-95">
                          <div className="flex items-center gap-3">
                              {c.logo && <img src={c.logo} className="w-8 h-8 rounded-full object-contain bg-white border border-slate-100 p-0.5" />}
                              <span className="font-bold text-slate-700">{c.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                              {checkConnection(c.name) ? (
                                  <span className="text-emerald-600 font-bold text-xs flex items-center gap-1 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-lg"><CheckCircle2 className="w-4 h-4"/> Connected</span>
                              ) : (
                                  <button onClick={() => handleConnect(getProviderId(c.name), 6)} className="text-xs font-bold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition shadow-sm">Connect</button>
                              )}
                              <button onClick={() => toggleCard(c)} className="text-slate-300 hover:text-rose-500 p-1"><X className="w-4 h-4"/></button>
                          </div>
                      </div>
                  ))}
                  <CreditCardSelector selectedCards={creditCards} onToggle={toggleCard} />
              </div>
          )}

          <div className="flex gap-3 pt-4">
              <button onClick={() => { setHasCreditCards(null); handleNext(5); }} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button onClick={() => handleNext(7)} className="w-2/3 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">Continue</button>
          </div>
        </OnboardingSlide>

        {/* STEP 7: MORTGAGE */}
        <OnboardingSlide isActive={step === 7}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Mortgages</h2>
            <p className="text-slate-500 mt-2">Do you have a mortgage?</p>
          </div>

          {hasMortgages === null ? (
              <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setHasMortgages('yes')} className="bg-white border-2 border-slate-200 hover:border-indigo-400 py-8 rounded-2xl font-bold text-lg text-slate-700 transition shadow-sm active:scale-95">Yes</button>
                  <button onClick={() => { setHasMortgages('no'); handleNext(8); }} className="bg-white border-2 border-slate-200 hover:border-emerald-400 py-8 rounded-2xl font-bold text-lg text-slate-700 transition shadow-sm active:scale-95">No</button>
              </div>
          ) : (
              <div className="space-y-4">
                  {mortgages.map(m => (
                      <div key={m.name} className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-xl shadow-sm animate-in zoom-in-95">
                          <div className="flex items-center gap-3">
                              {m.logo && <img src={m.logo} className="w-8 h-8 rounded-full object-contain bg-white border border-slate-100 p-0.5" />}
                              <span className="font-bold text-slate-700 text-sm">{m.name}</span>
                          </div>
                          <div className="relative w-28">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">£</span>
                              <input 
                                  type="number" placeholder="Amount" value={m.amount} onChange={(e) => updateMortgageAmount(m.name, e.target.value)}
                                  className="w-full pl-6 pr-2 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-bold outline-none focus:ring-2 focus:ring-slate-200"
                              />
                          </div>
                      </div>
                  ))}
                  <MortgageSelector selectedLenders={mortgages} onToggle={toggleMortgage} />
              </div>
          )}

          <div className="flex gap-3 pt-4">
              <button onClick={() => { setHasMortgages(null); handleNext(6); }} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button onClick={() => handleNext(8)} className="w-2/3 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">Continue</button>
          </div>
        </OnboardingSlide>

        {/* STEP 8: SPENDING POTS */}
        <OnboardingSlide isActive={step === 8}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Spending Pots</h2>
            
            <div className="mt-4 bg-indigo-50 border border-indigo-100 p-5 rounded-2xl text-left shadow-sm">
                <h3 className="font-bold text-indigo-900 flex items-center gap-2 mb-2">
                   <Target className="w-5 h-5 text-indigo-600" /> Disposable Income
                </h3>
                <p className="text-indigo-800 text-sm leading-relaxed">
                   Once your Salary comes in and your Fixed Bills go out, you are left with your <strong>Disposable Income</strong>. 
                   <br/><br/>
                   Split this remaining money into percentage "Pots". Any unassigned percentage safely stays in your main account!
                </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3 max-h-60 overflow-y-auto">
            {pots.map(p => (
              <div key={p.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="font-bold text-slate-700 flex items-center gap-2">
                   <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color ? p.color.split(' ')[0] : p.hex }}></span>
                   {p.name}
                </span>
                <div className="flex items-center gap-3">
                  <span className="bg-white border border-slate-200 px-2 py-1 rounded text-sm font-bold shadow-sm">{p.percentage}%</span>
                  <button onClick={() => setPots(pots.filter(x => x.id !== p.id))}><X className="w-4 h-4 text-slate-300 hover:text-red-500 transition" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
             <input className="flex-1 p-3 rounded-xl border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-slate-200" placeholder="e.g. Holiday Fund" value={newPotName} onChange={e => setNewPotName(e.target.value)} />
             <input type="number" className="w-20 p-3 rounded-xl border border-slate-200 bg-white shadow-sm outline-none focus:ring-2 focus:ring-slate-200 text-center" placeholder="%" value={newPotPercent} onChange={e => setNewPotPercent(e.target.value)} />
             <button onClick={addPot} className="bg-slate-900 text-white p-3 rounded-xl shadow-md active:scale-95 transition"><Plus className="w-5 h-5" /></button>
          </div>

          <div className={`p-4 rounded-xl flex justify-between items-center border shadow-sm transition-colors ${totalPercent > 100 ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-3">
                 {bank?.logo ? (
                   <img src={bank.logo} className="w-8 h-8 rounded-full shadow-sm bg-white object-contain p-0.5 border border-slate-200"/> 
                 ) : (
                   <div className="bg-white p-1.5 rounded-full shadow-sm border border-slate-200"><Wallet className="w-5 h-5 text-slate-500"/></div>
                 )}
                 <div>
                   <p className={`text-[10px] font-bold uppercase tracking-wider ${totalPercent > 100 ? 'text-red-500' : 'text-slate-500'}`}>Remains in {bank?.name || 'Account'}</p>
                   <p className={`font-black text-xl ${totalPercent > 100 ? 'text-red-700' : 'text-slate-800'}`}>{Math.max(0, 100 - totalPercent)}%</p>
                 </div>
              </div>
              {totalPercent > 100 && <AlertCircle className="w-6 h-6 text-red-500" />}
          </div>

          <div className="flex gap-3 pt-4">
              <button onClick={() => handleNext(7)} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button disabled={totalPercent > 100} onClick={() => handleNext(9)} className="w-2/3 bg-slate-900 disabled:bg-slate-300 disabled:text-slate-500 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">
                {totalPercent > 100 ? 'Exceeds 100%' : 'Next Step'}
              </button>
          </div>
        </OnboardingSlide>

        {/* STEP 9: RECURRING BILLS (UPDATED WITH AUTO-SCAN) */}
        <OnboardingSlide isActive={step === 9}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Recurring Bills</h2>
            <p className="text-slate-500 mt-2">Add bills that stay the same every month (Netflix, Gym). You can scan your connected bank to detect them instantly!</p>
          </div>

          <AutoDetectModal 
             isOpen={showAutoDetectModal}
             onClose={() => setShowAutoDetectModal(false)}
             bankTransactions={scannedTransactions}
             onAddBills={handleAddDetectedBills}
             currency={currentSettings?.currency || 'GBP'} 
          />

                  

          <button 
             onClick={handleScanBills}
             disabled={isScanningBills}
             className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 py-3.5 rounded-xl font-bold shadow-sm transition active:scale-95 flex items-center justify-center gap-2"
          >
             {isScanningBills ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
             {isScanningBills ? 'Scanning your accounts...' : 'Auto-Detect Bills'}
          </button>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar">
            {bills.length === 0 && <p className="text-center text-sm text-slate-400 py-4 font-medium">No bills added yet.</p>}
            
            {bills.map(b => {
                const isEditing = editingBillId === b.id;
                const isIncluded = b.included !== false;

                if (isEditing) {
                    return (
                        <div key={b.id} className="bg-white p-3 rounded-xl border border-emerald-300 shadow-sm space-y-3 animate-in zoom-in-95">
                            <div className="flex justify-between items-center mb-1">
                               <span className="text-xs font-bold text-slate-400 uppercase">Edit Bill</span>
                               <button onClick={() => setEditingBillId(null)} className="text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded">Done</button>
                            </div>
                            <BrandSearchInput
                                value={b.name}
                                onChange={(val) => updateBill(b.id, { name: val })}
                                onSelectBrand={(name, logo) => updateBill(b.id, { name, logo })}
                                selectedLogo={b.logo}
                                onClearLogo={() => updateBill(b.id, { logo: null })}
                                className="w-full p-2.5 rounded-lg border border-slate-200 text-sm font-bold bg-slate-50 focus:bg-white transition outline-none"
                                placeholder="Bill Name"
                            />
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">£</span>
                                <input 
                                    type="number" 
                                    className="w-full pl-7 pr-2 py-2.5 rounded-lg border border-slate-200 text-sm font-bold bg-slate-50 focus:bg-white transition outline-none" 
                                    value={b.amount} 
                                    onChange={e => updateBill(b.id, { amount: parseFloat(e.target.value) || 0 })} 
                                />
                            </div>
                        </div>
                    );
                }

                return (
                    <div key={b.id} className={`flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-slate-100 transition-all ${!isIncluded ? 'opacity-50 grayscale bg-slate-50' : 'animate-in zoom-in-95'}`}>
                        <div className="flex items-center gap-3 overflow-hidden flex-1 cursor-pointer" onClick={() => toggleBillInclude(b.id)}>
                            <button className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${isIncluded ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>
                                {isIncluded && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </button>

                            {b.logo ? (
                                <img src={b.logo} className="w-8 h-8 object-contain rounded-full border border-slate-100 bg-white p-0.5 shrink-0" alt="" />
                            ) : (
                                <div className="w-8 h-8 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center shrink-0"><Zap className="w-4 h-4 text-slate-400" /></div>
                            )}
                            <div className="flex flex-col min-w-0">
                                <span className={`font-bold truncate ${!isIncluded ? 'line-through text-slate-500' : 'text-slate-700'}`}>{b.name}</span>
                                {b.linkedMerchants?.length > 0 && (
                                    <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border w-fit mt-0.5 ${!isIncluded ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-indigo-50 text-indigo-500 border-indigo-100'}`}>
                                        Linked ({b.linkedMerchants.length})
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 pl-2">
                            <span className="text-sm font-bold text-slate-600 mr-1">{b.amount > 0 ? formatCurrency(b.amount, currency) : 'Var'}</span>
                            <button onClick={() => setEditingBillId(b.id)} className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg transition"><Edit2 className="w-3.5 h-3.5" /></button>
                            <button onClick={() => setBills(bills.filter(x => x.id !== b.id))} className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition"><X className="w-4 h-4" /></button>
                        </div>
                    </div>
                );
            })}
          </div>

          <div className="flex gap-2 items-start relative overflow-visible z-50 pt-2">
             <div className="flex-1">
               <BrandSearchInput
                  placeholder="Manually add (e.g. Spotify)"
                  value={newBillName}
                  onChange={setNewBillName}
                  onSelectBrand={(name, logo) => { setNewBillName(name); setNewBillLogo(logo); }}
                  selectedLogo={newBillLogo}
                  onClearLogo={() => setNewBillLogo(null)}
                  className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold outline-none focus:ring-2 focus:ring-slate-200 shadow-sm"
               />
             </div>
             <div className="relative w-24">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">£</span>
                <input type="number" className="w-full pl-6 pr-2 py-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold outline-none focus:ring-2 focus:ring-slate-200 shadow-sm" placeholder="0.00" value={newBillAmount} onChange={e => setNewBillAmount(e.target.value)} />
             </div>
             <button onClick={addBill} className="bg-slate-900 text-white p-3.5 rounded-xl shadow-md active:scale-95 transition"><Plus className="w-5 h-5" /></button>
          </div>

          <div className="flex gap-3 pt-4">
              <button onClick={() => handleNext(8)} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button onClick={() => handleNext(10)} className="w-2/3 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition active:scale-95">Continue</button>
          </div>
        </OnboardingSlide>

        {/* STEP 10: PACE TARGETS */}
        <OnboardingSlide isActive={step === 10}>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Your Speed Limit</h2>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed">
              We calculate your "Daily Pace" by dividing your <strong>Safe-to-Spend</strong> money by the days left until payday. <br/><br/>Set your warning targets below so the Dashboard can alert you if you are spending too fast!
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider px-2">
                 <span>Panic Zone</span>
                 <span>Healthy Zone</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                 <div className="h-full bg-rose-400" style={{ width: '30%' }}></div>
                 <div className="h-full bg-slate-200" style={{ width: '30%' }}></div>
                 <div className="h-full bg-emerald-400" style={{ width: '40%' }}></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold text-rose-500 uppercase tracking-wider mb-2"><TrendingDown className="w-3 h-3" /> Warn me below:</label>
                    <div className="relative">
                       <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{currency === 'GBP' ? '£' : currency === 'USD' ? '$' : 'EUR'}</span>
                       <input type="number" value={paceTargets.low} onChange={(e) => setPaceTargets({...paceTargets, low: parseFloat(e.target.value)})} className="w-full pl-8 p-3 bg-rose-50 border border-rose-200 rounded-xl font-bold text-rose-600 outline-none focus:ring-2 focus:ring-rose-200 transition" />
                    </div>
                 </div>
                 <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-2"><TrendingUp className="w-3 h-3" /> Target above:</label>
                    <div className="relative">
                       <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{currency === 'GBP' ? '£' : currency === 'USD' ? '$' : 'EUR'}</span>
                       <input type="number" value={paceTargets.high} onChange={(e) => setPaceTargets({...paceTargets, high: parseFloat(e.target.value)})} className="w-full pl-8 p-3 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-600 outline-none focus:ring-2 focus:ring-emerald-200 transition" />
                    </div>
                 </div>
              </div>
          </div>

          <div className="flex gap-3 pt-4">
              <button onClick={() => handleNext(9)} className="w-1/3 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 hover:bg-slate-300 transition active:scale-95">Back</button>
              <button onClick={handleFinish} className="w-2/3 bg-emerald-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-emerald-600 transition active:scale-95 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Finish Setup
              </button>
          </div>
        </OnboardingSlide>

      </div>
    </div>
  );
};


// --- FINAL FIXED TUTORIAL OVERLAY (ABSOLUTE POSITIONING) ---
const TutorialOverlay = ({ steps, currentStep, onNext, onPrev, onClose }) => {
  const [targetRect, setTargetRect] = useState(null);
  const step = steps[currentStep];
  const isMobile = window.innerWidth < 768;


  const updatePosition = useCallback(() => {
    const element = document.querySelector(step.target);
    if (element) {
      const rect = element.getBoundingClientRect();
      setTargetRect({
        // Document-relative coordinates (Constant even when scrolling)
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height,
        // Viewport-relative (Changes when scrolling - used for flip logic)
        viewportTop: rect.top,
        viewportBottom: rect.bottom
      });
    } else {
      setTargetRect(null);
    }
  }, [step.target]);

  useEffect(() => {
    const element = document.querySelector(step.target);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      
      if (isMobile) {
        setTimeout(() => {
           const rect = element.getBoundingClientRect();
           if (window.innerHeight - rect.bottom < 250) {
             window.scrollBy({ top: 250, behavior: 'smooth' });
           }
        }, 400);
      }
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [step.target, currentStep, isMobile, updatePosition]);

  // Collision Logic
  const CARD_HEIGHT = 280;
  let showAbove = false;
  
  if (targetRect && !isMobile) {
    const spaceBelow = window.innerHeight - targetRect.viewportBottom;
    // Only flip if we are truly cramped at the bottom of the VIEWPORT
    if (spaceBelow < CARD_HEIGHT && targetRect.viewportTop > CARD_HEIGHT) {
      showAbove = true;
    }
  }

  return (
    <div className="absolute top-0 left-0 w-full h-full z-[200] pointer-events-none">
      
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 mix-blend-hard-light transition-opacity duration-500 pointer-events-auto"
        onClick={onClose}
      />

      {/* Spotlight */}
      {targetRect && (
        <div 
          className="absolute transition-all duration-75 ease-out border-2 border-white/50 rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.7)]"
          style={{
            top: targetRect.top - 5,
            left: targetRect.left - 5,
            width: targetRect.width + 10,
            height: targetRect.height + 10,
          }}
        />
      )}

      {/* Instruction Card */}
      <div 
        className={`transition-all duration-300 ease-out px-4 md:px-0 pointer-events-auto
          ${isMobile ? 'fixed bottom-6 left-0 right-0 mx-auto w-full max-w-sm' : 'absolute w-80'}`}
        style={!isMobile && targetRect ? {
           // DESKTOP: ABSOLUTE POSITIONING
           top: showAbove 
              ? targetRect.top - 20 
              : targetRect.top + targetRect.height + 20,
           left: targetRect.left > window.innerWidth - 350 ? 'auto' : Math.max(20, targetRect.left),
           right: targetRect.left > window.innerWidth - 350 ? 20 : 'auto',
           transform: showAbove ? 'translateY(-100%)' : 'none' 
        } : {}}
      >
        <div className="bg-white p-5 rounded-2xl shadow-2xl border border-slate-100 animate-in zoom-in-95 flex flex-col max-h-[80vh]">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg text-slate-800">{step.title}</h3>
            <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="overflow-y-auto custom-scrollbar mb-4">
            <p className="text-sm text-slate-500 leading-relaxed">{step.content}</p>
          </div>
          
          <div className="flex justify-between items-center mt-auto pt-2 border-t border-slate-50">
            <span className="text-xs font-bold text-slate-300">Step {currentStep + 1} / {steps.length}</span>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <button onClick={onPrev} className="px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition">Back</button>
              )}
              <button onClick={onNext} className="px-5 py-2 text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 rounded-lg shadow-lg active:scale-95 transition">
                {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MOCK DATA FOR TUTORIALS ---
const TUTORIAL_POTS = [
  { id: 't1', name: 'Needs', percentage: 50, color: 'bg-indigo-100 text-indigo-600' },
  { id: 't2', name: 'Wants', percentage: 30, color: 'bg-emerald-100 text-emerald-600' },
  { id: 't3', name: 'Savings', percentage: 20, color: 'bg-amber-100 text-amber-600' }
];

const TUTORIAL_EXPENSES = [
  { id: 'e1', name: 'Rent', amount: 800, type: 'fixed', logo: null },
  { id: 'e2', name: 'Netflix', amount: 15, type: 'fixed', logo: null },
  { id: 'e3', name: 'Groceries', amount: 250, type: 'variable', logo: null }
];


// --- SKELETON LOADING COMPONENTS ---
const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200/80 rounded-2xl ${className}`} />
);

const DashboardSkeleton = () => (
  <div className="min-h-screen bg-slate-50 p-6 pt-12 max-w-5xl mx-auto space-y-6">
    {/* Header Skeleton */}
    <div className="flex justify-between items-center mb-8">
      <div className="flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-2xl" />
        <div className="space-y-2">
          <Skeleton className="w-32 h-6" />
          <Skeleton className="w-20 h-4" />
        </div>
      </div>
      <Skeleton className="w-10 h-10 rounded-xl" />
    </div>

    {/* Bento Grid Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Big Square (Wheel) */}
      <div className="md:col-span-2 h-[350px] bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100/50">
        <Skeleton className="w-48 h-8 mb-6" />
        <div className="flex justify-center items-center h-full pb-10">
           <Skeleton className="w-48 h-48 rounded-full" />
        </div>
      </div>

      {/* Side Stack (Stats) */}
      <div className="flex flex-col gap-6">
        <Skeleton className="h-40 w-full rounded-[2rem] bg-white shadow-sm" />
        <Skeleton className="h-40 w-full rounded-[2rem] bg-white shadow-sm" />
      </div>
    </div>

    {/* Expense List Skeleton */}
    <div className="h-96 bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100/50 space-y-4">
       <div className="flex justify-between items-center mb-6">
         <Skeleton className="w-32 h-8" />
         <Skeleton className="w-24 h-10 rounded-xl" />
       </div>
       {[1, 2, 3, 4].map(i => (
         <div key={i} className="flex justify-between items-center py-2">
           <div className="flex gap-4 items-center">
             <Skeleton className="w-12 h-12 rounded-2xl" />
             <div className="space-y-2">
               <Skeleton className="w-24 h-5" />
               <Skeleton className="w-16 h-3" />
             </div>
           </div>
           <Skeleton className="w-16 h-8 rounded-lg" />
         </div>
       ))}
    </div>
  </div>
);

// --- NEW: SWIPEABLE EXPENSE ROW ---
const SwipeableExpenseRow = ({ children, onEdit, onDelete, isMobile }) => {
  const [offset, setOffset] = useState(0);
  const startX = React.useRef(null);

  // If not mobile, just render normal row
  if (!isMobile) return <div className="relative group">{children}</div>;

  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    if (!startX.current) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - startX.current;
    
    // Limit swipe range: -120px (Right/Delete) to +80px (Left/Edit)
    if (diff < -120) setOffset(-120);
    else if (diff > 80) setOffset(80);
    else setOffset(diff);
  };

  const handleTouchEnd = () => {
    if (offset < -60) {
       // Swiped Left fully -> Delete Logic could trigger here, 
       // but for safety, keep the button exposed
       setOffset(-70); 
    } else if (offset > 60) {
       setOffset(70); // Keep edit exposed
    } else {
       setOffset(0); // Snap back
    }
    startX.current = null;
  };

  return (
    <div className="relative overflow-hidden mb-1">
      {/* Background Actions Layer */}
      <div className="absolute inset-y-0 left-0 w-full flex justify-between items-center px-4">
         {/* Left Action (Edit) */}
         <div className={`flex items-center justify-start w-1/2 h-full transition-opacity ${offset > 0 ? 'opacity-100' : 'opacity-0'}`}>
            <button onClick={() => { onEdit(); setOffset(0); }} className="bg-emerald-500 text-white p-3 rounded-full shadow-sm">
               <Edit2 className="w-5 h-5" />
            </button>
         </div>
         {/* Right Action (Delete) */}
         <div className={`flex items-center justify-end w-1/2 h-full transition-opacity ${offset < 0 ? 'opacity-100' : 'opacity-0'}`}>
            <button onClick={() => { onDelete(); setOffset(0); }} className="bg-rose-500 text-white p-3 rounded-full shadow-sm">
               <Trash2 className="w-5 h-5" />
            </button>
         </div>
      </div>

      {/* Foreground Content Layer */}
      <div 
        className="relative bg-white transition-transform duration-200 ease-out border-b border-slate-50 last:border-0"
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
};


const BankSelector = ({ selectedBank, selectedBanks = [], onSelect }) => {
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const LOGO_PUBLIC_KEY = import.meta.env.VITE_LOGO_DEV_PUBLIC_KEY;

  // Checks if the bank is the main salary bank OR in the additional banks array
  const isSelected = (bankName) => {
    if (selectedBank && selectedBank.name === bankName) return true;
    if (selectedBanks && selectedBanks.some(b => b.name === bankName)) return true;
    return false;
  };

  return (
    <div className="space-y-4">
      {!isSearching ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-1">
            {UK_BANKS.map(bank => {
              const active = isSelected(bank.name);
              return (
              <button
                key={bank.id}
                onClick={() => onSelect({ name: bank.name, logo: `https://img.logo.dev/${bank.domain}?token=${LOGO_PUBLIC_KEY}`, color: bank.color })}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all relative ${active ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
              >
                {active && (
                  <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-0.5 shadow-sm animate-in zoom-in">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
                <img 
                  src={`https://img.logo.dev/${bank.domain}?token=${LOGO_PUBLIC_KEY}`} 
                  alt={bank.name} 
                  className="w-8 h-8 object-contain rounded-full"
                />
                <span className={`text-xs font-bold ${active ? 'text-emerald-700' : 'text-slate-700'}`}>{bank.name}</span>
              </button>
            )})}
          </div>
          <button 
            onClick={() => setIsSearching(true)}
            className="w-full py-3 text-sm font-bold text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl border border-dashed border-slate-300 transition"
          >
            My bank isn't listed
          </button>
        </>
      ) : (
        <div className="animate-in fade-in">
           <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Search Bank</label>
              <button onClick={() => setIsSearching(false)} className="text-xs text-indigo-500 font-bold">Back to list</button>
           </div>
           <BrandSearchInput 
              placeholder="e.g. Chase, Virgin Money..."
              value={searchTerm}
              onChange={setSearchTerm}
              onSelectBrand={(name, logo) => {
                 onSelect({ name, logo, color: '#64748b' });
                 setSearchTerm('');
                 setIsSearching(false);
              }}
              className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              autoFocus
           />
        </div>
      )}
    </div>
  );
};

// --- UPDATED ADMIN DASHBOARD ---
const AdminDashboard = ({ user, onExitAdmin, onSelectDemo }) => {
  const [view, setView] = useState('logs'); // 'logs' or 'simulator'
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filterUser, setFilterUser] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  // --- AI CACHE WIPE LOGIC ---
  const handleClearAICache = async (targetUserId) => {
    if (!window.confirm("Wipe AI brand cache for this user?")) return;
    try {
        const dictRef = doc(db, 'artifacts', appId, 'users', targetUserId, 'settings', 'merchantDictionary');
        await deleteDoc(dictRef);
        alert("User cache wiped! Logos will refresh on next visit.");
    } catch (e) { console.error(e); }
  };

  const handleGlobalCacheWipe = async () => {
    const msg = "⚠️ NUCLEAR OPTION: Wipe AI cache for EVERY user?\n\nThis will trigger new AI calls for everyone next time they log in.";
    if (!window.confirm(msg)) return;
    
    try {
      const usersSnap = await getDocs(collection(db, 'artifacts', appId, 'users'));
      const wipePromises = usersSnap.docs.map(uDoc => 
        deleteDoc(doc(db, 'artifacts', appId, 'users', uDoc.id, 'settings', 'merchantDictionary'))
      );
      await Promise.all(wipePromises);
      alert(`Successfully wiped AI cache for ${wipePromises.length} users.`);
    } catch (e) { console.error(e); alert("Wipe failed."); }
  };

  useEffect(() => {
    if (view !== 'logs') return;
    const fetchLogs = async () => {
      try {
        const q = query(
          collection(db, 'artifacts', appId, 'system_logs'),
          orderBy('timestamp', 'desc'),
          limit(50)
        );
        const snapshot = await getDocs(q);
        setLogs(snapshot.docs.map(doc => ({
            id: doc.id, 
            ...doc.data(), 
            timestamp: doc.data().timestamp?.toDate().toLocaleString()
        })));
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetchLogs();
  }, [view]);

  const filteredLogs = logs.filter(log => {
    const matchUser = log.userEmail?.toLowerCase().includes(filterUser.toLowerCase());
    const matchType = filterType === 'ALL' || log.type === filterType;
    return matchUser && matchType;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-6 font-mono">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">System Admin</h1>
              <div className="flex gap-4 text-xs font-bold uppercase tracking-wider mt-1">
                 <button onClick={() => setView('logs')} className={view === 'logs' ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'}>System Logs</button>
                 <button onClick={() => setView('simulator')} className={view === 'simulator' ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}>Test Lab</button>
              </div>
            </div>
          </div>
          <button onClick={onExitAdmin} className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold transition flex items-center gap-2">
            <LogOut className="w-4 h-4" /> Exit
          </button>
        </div>

        {/* VIEW: LOGS */}
        {view === 'logs' && (
           <div className="space-y-4 animate-in fade-in">
              <div className="grid grid-cols-2 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                <div>
                   <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Search User</label>
                   <input type="text" placeholder="e.g. yaseen..." value={filterUser} onChange={(e) => setFilterUser(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white" />
                </div>
                <div>
                   <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Action Type</label>
                   <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white">
                     <option value="ALL">All Actions</option>
                     <option value="login">Logins</option>
                     <option value="action">User Actions</option>
                     <option value="config">Settings Updates</option>
                   </select>
                </div>
              </div>
              <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950 text-slate-400 uppercase font-bold">
                    <tr><th className="p-4">Time</th><th className="p-4">User</th><th className="p-4">Type</th><th className="p-4">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredLogs.map(log => (
                      <tr key={log.id} className="hover:bg-white/5">
                        <td className="p-4 text-slate-500">{log.timestamp}</td>
                        <td className="p-4 font-bold text-indigo-300">{log.userEmail}</td>
                        <td className="p-4">{log.type}</td>
                        <td className="p-4 text-slate-300">{log.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </div>
        )}

        {/* VIEW: TEST LAB (Simulator) */}
        {view === 'simulator' && (
           <div className="space-y-6 animate-in slide-in-from-right-4">
              
              {/* --- NEW SYSTEM TOOLS --- */}
              <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">System Tools</h3>
                 <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={handleGlobalCacheWipe}
                      className="flex items-center gap-2 px-6 py-3 bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 border border-rose-500/30 rounded-xl font-bold transition active:scale-95"
                    >
                       <AlertTriangle className="w-4 h-4" /> Global AI Cache Wipe
                    </button>
                    <button 
                      onClick={() => handleClearAICache(user.uid)}
                      className="flex items-center gap-2 px-6 py-3 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 border border-indigo-500/30 rounded-xl font-bold transition active:scale-95"
                    >
                       <RefreshCw className="w-4 h-4" /> Wipe My Test Cache
                    </button>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {Object.entries(DEMO_SCENARIOS).map(([key, scenario]) => (
                    <button 
                      key={key}
                      onClick={() => onSelectDemo(key)}
                      className="bg-slate-900 border border-slate-800 hover:border-indigo-500 hover:bg-slate-800 p-6 rounded-2xl text-left transition group relative overflow-hidden"
                    >
                       <div className="relative z-10">
                          <h3 className="font-bold text-white text-lg mb-1 group-hover:text-indigo-400 transition">{scenario.label}</h3>
                          <p className="text-sm text-slate-400">{scenario.description}</p>
                       </div>
                       <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition transform translate-x-4 group-hover:translate-x-0">
                          <ArrowRight className="w-6 h-6 text-indigo-500" />
                       </div>
                    </button>
                 ))}
              </div>
           </div>
        )}
      </div>
    </div>
  );
};

const DailyPaceModal = ({ isOpen, onClose, currentTargets, onSave, currency }) => {
  const [low, setLow] = useState(currentTargets?.low || 10);
  const [high, setHigh] = useState(currentTargets?.high || 30);

  // --- FIX: Sync state with Settings whenever modal opens ---
  useEffect(() => {
    if (isOpen && currentTargets) {
      setLow(currentTargets.low || 10);
      setHigh(currentTargets.high || 30);
    }
  }, [isOpen, currentTargets]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4 animate-in fade-in">
       <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-spring">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
             <h3 className="font-bold text-lg text-slate-800">Daily Pace Settings</h3>
             <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full"><X className="w-5 h-5 text-slate-500" /></button>
          </div>
          <div className="p-6 space-y-6">
             <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 text-xs text-indigo-800 leading-relaxed">
                <strong>How is this calculated?</strong><br/>
                We take your <em>Safe-to-Spend</em> balance and divide it by the number of days left until payday. This is your speed limit.
             </div>
             
             <div className="space-y-4">
                 <div>
                    <label className="flex items-center gap-2 text-xs font-bold text-rose-500 uppercase tracking-wider mb-2">
                       <TrendingDown className="w-4 h-4" /> Panic Zone (Low)
                    </label>
                    <div className="relative">
                       <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{currency === 'GBP' ? '£' : currency === 'USD' ? '$' : '€'}</span>
                       <input 
                         type="number" 
                         value={low}
                         onChange={(e) => setLow(e.target.value)}
                         className="w-full pl-10 p-4 bg-rose-50 border border-rose-100 rounded-xl text-lg font-bold text-rose-600 outline-none focus:ring-2 focus:ring-rose-200"
                       />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Widget throbs red if your daily pace drops below this.</p>
                 </div>

                 <div>
                    <label className="flex items-center gap-2 text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2">
                       <TrendingUp className="w-4 h-4" /> Healthy Zone (High)
                    </label>
                    <div className="relative">
                       <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{currency === 'GBP' ? '£' : currency === 'USD' ? '$' : '€'}</span>
                       <input 
                         type="number" 
                         value={high}
                         onChange={(e) => setHigh(e.target.value)}
                         className="w-full pl-10 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-lg font-bold text-emerald-600 outline-none focus:ring-2 focus:ring-emerald-200"
                       />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Widget breathes green if your daily pace is above this.</p>
                 </div>
             </div>

             <button 
               onClick={() => {
                  onSave(parseFloat(low), parseFloat(high));
                  onClose();
               }}
               className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 active:scale-95 transition"
             >
               Save Goals
             </button>
          </div>
       </div>
    </div>
  );
};

// --- MARKETING LANDING PAGE ---
const LandingPage = ({ onGetStarted, onDemo }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">

      
      
      {/* 1. NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-slate-900 text-white p-2 rounded-xl"><Wallet className="w-6 h-6" /></div>
             <span className="font-bold text-xl tracking-tight">Budget Planner</span>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={onGetStarted} className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-full font-bold text-sm transition shadow-lg shadow-emerald-500/20 active:scale-95">
               Launch App
             </button>
          </div>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <header className="relative pt-20 pb-32 px-6 overflow-hidden">
         {/* Background Blobs */}
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-emerald-300/20 rounded-full blur-[100px] -z-10 animate-pulse"></div>
         <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-indigo-300/20 rounded-full blur-[100px] -z-10"></div>

         <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
            {/* LIVE DEMO BUTTON */}
            <button 
               onClick={onDemo}
               className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider animate-in slide-in-from-bottom-4 fade-in duration-700 transition cursor-pointer hover:scale-105"
            >
               <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
               Click to try Live Demo
            </button>

            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 leading-[1.1] animate-in slide-in-from-bottom-8 fade-in duration-700 delay-100">
               Stop Tracking. <br/>
               <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 to-indigo-600">Start Forecasting.</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto leading-relaxed animate-in slide-in-from-bottom-8 fade-in duration-700 delay-200">
               Most apps tell you where your money <em>went</em>. We tell you exactly what is safe to spend <em>today</em>.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in zoom-in-50 fade-in duration-700 delay-300">
               <button onClick={onGetStarted} className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition shadow-xl hover:shadow-2xl active:scale-95 flex items-center justify-center gap-2">
                  Get Started for Free <ArrowRight className="w-5 h-5" />
               </button>
               <button onClick={() => {
                   document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
               }} className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition flex items-center justify-center gap-2">
                  How it works
               </button>
            </div>
         </div>
      </header>

      {/* 3. APP PREVIEW (Responsive Mockup) */}
      <section className="px-4 mb-24 relative z-20 -mt-10">
         <div className="max-w-5xl mx-auto bg-white rounded-[2rem] md:rounded-[2.5rem] p-2 md:p-4 shadow-2xl border border-slate-200/50 transform rotate-0 md:rotate-1 md:hover:rotate-0 transition duration-500">
            <div className="bg-slate-100 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden border border-slate-200 relative flex flex-col md:flex-row">
               
               {/* SIDEBAR MOCKUP (Hidden on Mobile) */}
               <div className="hidden md:flex w-64 bg-slate-900 p-6 flex-col gap-6 shrink-0">
                  <div className="flex items-center gap-2 text-white opacity-50 mb-4">
                     <div className="w-8 h-8 rounded-lg bg-white/10"></div>
                     <div className="w-20 h-4 rounded bg-white/10"></div>
                  </div>
                  {[1,2,3,4,5].map(i => (
                     <div key={i} className="h-4 w-full rounded bg-white/5"></div>
                  ))}
               </div>

               {/* MAIN CONTENT MOCKUP */}
               <div className="flex-1 p-4 md:p-8 bg-slate-50 relative min-h-[400px]">
                  {/* Fake Header */}
                  <div className="flex justify-between items-center mb-6 md:mb-8">
                     <div>
                        <div className="h-6 md:h-8 w-32 md:w-48 bg-slate-200 rounded-lg mb-2"></div>
                        <div className="h-3 md:h-4 w-24 md:w-32 bg-slate-200/50 rounded-lg"></div>
                     </div>
                     <div className="h-8 w-8 md:h-10 md:w-10 bg-slate-200 rounded-full"></div>
                  </div>

                  {/* Dashboard Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 relative z-10">
                     
                     {/* BUDGET WHEEL MOCKUP */}
                     <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                        <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full" 
                             style={{ background: 'conic-gradient(#10b981 0% 55%, #6366f1 55% 75%, #f43f5e 75% 100%)' }}>
                             <div className="absolute inset-4 bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
                                <span className="text-[10px] md:text-sm text-slate-400 font-bold uppercase tracking-wider">Safe to Spend</span>
                                <span className="text-2xl md:text-3xl font-black text-slate-800">£1,240</span>
                             </div>
                        </div>
                        {/* Legend */}
                        <div className="hidden xs:flex gap-4 mt-6">
                           <div className="flex items-center gap-2"><span className="w-2 h-2 md:w-3 md:h-3 bg-emerald-500 rounded-full"></span> <span className="text-[10px] md:text-xs font-bold text-slate-500">Free</span></div>
                           <div className="flex items-center gap-2"><span className="w-2 h-2 md:w-3 md:h-3 bg-indigo-500 rounded-full"></span> <span className="text-[10px] md:text-xs font-bold text-slate-500">Saved</span></div>
                        </div>
                     </div>

                     {/* EXPENSE LIST MOCKUP */}
                     <div className="space-y-3">
                        <div className="h-4 w-24 bg-slate-200 rounded mb-2 hidden md:block"></div>
                        {[
                           { name: 'Rent', amt: '£1,200', icon: 'bg-indigo-100 text-indigo-500' },
                           { name: 'Groceries', amt: '£85.50', icon: 'bg-emerald-100 text-emerald-500' },
                           { name: 'Netflix', amt: '£15.99', icon: 'bg-indigo-100 text-indigo-500' },
                        ].map((item, i) => (
                           <div key={i} className="bg-white p-3 md:p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                 <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl ${item.icon} flex items-center justify-center font-bold text-xs md:text-base`}>£</div>
                                 <div className="text-xs md:text-sm font-bold text-slate-700">{item.name}</div>
                              </div>
                              <div className="text-xs md:text-sm font-bold text-slate-800">{item.amt}</div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
               
               {/* OVERLAY GRADIENT */}
               <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-slate-900/5 to-transparent pointer-events-none z-0"></div>
            </div>
         </div>
      </section>

      {/* 4. FEATURES GRID */}
      <section id="features" className="py-24 bg-white">
         <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
               <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">Your Financial GPS</h2>
               <p className="text-lg text-slate-500">We don't just show you numbers. We show you the future of your bank balance.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
               {[
                  { icon: PieChart, title: 'Visual Budgeting', desc: 'See your salary split into clear slices. Know exactly where every penny goes before you spend it.', color: 'text-purple-500', bg: 'bg-purple-50' },
                  { icon: TrendingUp, title: 'Daily Pace', desc: 'We calculate a "Safe-to-Spend" daily limit. Stay below it, and you will never run out of money.', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                  { icon: FlaskConical, title: 'Sandbox Mode', desc: 'Want to buy a car? Enter "Simulation Mode" to test huge purchases without messing up your real data.', color: 'text-indigo-500', bg: 'bg-indigo-50' }
               ].map((f, i) => (
                  <div key={i} className="p-8 rounded-[2rem] border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition duration-300">
                     <div className={`w-14 h-14 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-6`}>
                        <f.icon className="w-7 h-7" />
                     </div>
                     <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                     <p className="text-slate-500 leading-relaxed">{f.desc}</p>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
         <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 text-white">
               <Wallet className="w-5 h-5" />
               <span className="font-bold text-lg">Budget Planner</span>
            </div>
            <p className="text-sm">© {new Date().getFullYear()} Designed & Built by Yaseen Hussain</p>
         </div>
      </footer>
    </div>
  );
};

// --- UPGRADED CONFIGURE MONTH MODAL ---
const ConfigureMonthModal = ({ 
  isOpen, onClose, 
  settings, 
  expenses, monthAllocations, actualSavings, 
  excludedItems, onToggleItem 
}) => {
  if (!isOpen) return null;

  const globalBills = [
    ...(settings.defaultFixedExpenses || []).map(e => ({ ...e, group: 'fixed' })),
    ...(settings.creditCards || []).map(c => ({ ...c, group: 'credit_card' })),
    ...(settings.mortgages || []).map(m => ({ ...m, group: 'mortgage' }))
  ];
  const globalPots = settings.allocationRules || [];

  // This checks the historical month to see if it's currently active
  const checkIsActive = (name, isPot) => {
     const currentMonthPots = monthAllocations || settings.allocationRules;
     const isInMonth = isPot 
         ? currentMonthPots.some(p => p.name === name)
         : expenses.some(e => e.name === name);
     return isInMonth && !excludedItems.includes(name);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-in fade-in">
       <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
             <div>
                <h3 className="font-bold text-lg text-slate-800">Configure Month</h3>
                <p className="text-xs text-slate-500 mt-0.5">Toggle items ON/OFF for this month only</p>
             </div>
             <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition"><X className="w-5 h-5 text-slate-500" /></button>
          </div>
          
          <div className="p-4 overflow-y-auto custom-scrollbar space-y-6">
             
             {/* BILLS & DEBTS */}
             <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2 flex items-center gap-2"><TrendingDown className="w-4 h-4"/> Bills & Debts</h4>
                <div className="space-y-2">
                   {globalBills.map(bill => {
                      const isActive = checkIsActive(bill.name, false);
                      
                      const monthExp = expenses.find(e => e.name === bill.name);
                      const isPaid = monthExp?.paid;
                      const hasAssignedAmount = monthExp?.type === 'credit_card' && parseFloat(monthExp.amount) > 0;
                      const isDisabled = isActive && (isPaid || hasAssignedAmount);

                      return (
                         <div key={bill.name} className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${!isActive ? 'bg-slate-50 border-slate-200 opacity-60' : 'bg-white border-emerald-100 shadow-sm'}`}>
                            <div className="flex items-center gap-3">
                               {bill.logo ? <img src={bill.logo} className="w-6 h-6 object-contain rounded-md mix-blend-multiply" /> : <div className="w-6 h-6 bg-slate-100 rounded-md flex items-center justify-center"><Zap className="w-3 h-3 text-slate-400" /></div>}
                               <div>
                                  <div className={`text-sm font-bold ${!isActive ? 'text-slate-500' : 'text-slate-800'}`}>{bill.name}</div>
                                  <div className="text-[10px] font-medium text-slate-400 uppercase">{bill.group.replace('_', ' ')}</div>
                               </div>
                            </div>
                            <button 
                               disabled={isDisabled}
                               onClick={() => onToggleItem(bill, false)}
                               title={isDisabled ? "Cannot hide: Bill is paid or assigned" : ""}
                               className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''} ${isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}
                            >
                               <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                         </div>
                      );
                   })}
                   {globalBills.length === 0 && <div className="text-xs text-slate-400 italic px-2">No fixed bills in settings.</div>}
                </div>
             </div>

             {/* SPENDING POTS */}
             <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2 flex items-center gap-2"><Target className="w-4 h-4"/> Savings Pots</h4>
                <div className="space-y-2">
                   {globalPots.map(pot => {
                      const isActive = checkIsActive(pot.name, true);
                      const hasMoney = isActive && actualSavings[pot.id] && parseFloat(actualSavings[pot.id]) > 0;

                      return (
                         <div key={pot.id} className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${!isActive ? 'bg-slate-50 border-slate-200 opacity-60' : 'bg-white border-indigo-100 shadow-sm'}`}>
                            <div className="flex items-center gap-3">
                               <div className="w-6 h-6 rounded-full shadow-sm" style={{ backgroundColor: pot.hex || '#10b981' }}></div>
                               <div>
                                  <div className={`text-sm font-bold ${!isActive ? 'text-slate-500' : 'text-slate-800'}`}>{pot.name}</div>
                                  <div className="text-[10px] font-medium text-slate-400">{pot.percentage}% Allocation</div>
                               </div>
                            </div>
                            <button 
                               disabled={hasMoney}
                               onClick={() => onToggleItem(pot, true)}
                               title={hasMoney ? "Cannot hide: Money is deposited this month" : ""}
                               className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${hasMoney ? 'opacity-40 cursor-not-allowed' : ''} ${isActive ? 'bg-indigo-500' : 'bg-slate-300'}`}
                            >
                               <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                         </div>
                      );
                   })}
                </div>
             </div>

          </div>
       </div>
    </div>
  );
};

const LinkExpenseModal = ({ isOpen, onClose, expense, bankTransactions, onLink, currency }) => {
  const [selected, setSelected] = useState([]);

  useEffect(() => {
      if (expense) {
          const existing = expense.linkedMerchants || (expense.linkedMerchant ? [expense.linkedMerchant] : []);
          setSelected(existing);
      }
  }, [expense]);

  if (!isOpen || !expense) return null;
  
  // 1. Math Engine: Calculate Payment Frequency
  const getFrequency = (dates) => {
      if (dates.length < 2) return "One-off";
      const diffs = [];
      for (let i = 0; i < dates.length - 1; i++) {
          const d1 = new Date(dates[i]);
          const d2 = new Date(dates[i+1]);
          diffs.push(Math.abs((d1 - d2) / (1000 * 60 * 60 * 24)));
      }
      const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;

      if (avgDiff >= 6 && avgDiff <= 8) return "Weekly";
      if (avgDiff >= 13 && avgDiff <= 15) return "Fortnightly";
      if (avgDiff >= 27 && avgDiff <= 33) return "Monthly";
      if (avgDiff >= 85 && avgDiff <= 95) return "Quarterly";
      if (avgDiff >= 355 && avgDiff <= 375) return "Annually";
      return `Every ${Math.round(avgDiff)} days`;
  };

  // 2. Format Date to UK Standard (DD/MM/YYYY)
  const formatUKDate = (dateStr) => {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  // 3. Group and Process all Bank Transactions
  const merchantData = {};
  bankTransactions.forEach(tx => {
      if (!merchantData[tx.merchant]) merchantData[tx.merchant] = [];
      merchantData[tx.merchant].push(tx);
  });

  const processedMerchants = Object.keys(merchantData).map(merchant => {
      // Sort transactions newest to oldest
      const txs = merchantData[merchant].sort((a, b) => new Date(b.date) - new Date(a.date));
      const dates = txs.map(t => t.date);
      
      return {
          merchant,
          count: txs.length,
          lastAmount: txs[0].amount,
          lastDate: txs[0].date,
          frequency: getFrequency(dates),
          isSelected: selected.includes(merchant)
      };
  });

  // 4. THE FILTER: Only show expenses that occur > 1 time (Regular) OR are already selected
  const regularMerchants = processedMerchants
      .filter(m => m.count > 0 || m.isSelected)
      .sort((a, b) => a.merchant.localeCompare(b.merchant));

  const toggleMerchant = (merchant) => {
      setSelected(prev => prev.includes(merchant) ? prev.filter(m => m !== merchant) : [...prev, merchant]);
  };

  const currencySymbol = currency === 'GBP' ? '£' : currency === 'USD' ? '$' : '€';

  return (
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl flex flex-col max-h-[85vh]">
              <div className="shrink-0 mb-4">
                  <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><LinkIcon className="w-5 h-5 text-indigo-500" /> Link Regular Expenses</h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">We have filtered out one-off purchases. Select the regular merchants for <strong>{expense.name}</strong>.</p>
              </div>
              
              <div className="overflow-y-auto custom-scrollbar space-y-2 mb-4 pr-2 flex-1">
                  <button 
                      onClick={() => setSelected([])}
                      className="w-full text-left px-4 py-3 rounded-xl border border-rose-100 text-rose-600 hover:bg-rose-50 text-sm font-bold transition flex items-center gap-2 mb-2"
                  >
                      <X className="w-4 h-4" /> Clear All Selections
                  </button>
                  
                  {regularMerchants.map(item => (
                      <button 
                          key={item.merchant}
                          onClick={() => toggleMerchant(item.merchant)}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition flex gap-3 items-center ${item.isSelected ? 'bg-indigo-50 border-indigo-200 shadow-inner' : 'bg-white border-slate-200 hover:border-indigo-200'}`}
                      >
                          <div className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${item.isSelected ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300'}`}>
                              {item.isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                          
                          <div className="flex flex-col gap-0.5 w-full min-w-0">
                              <div className="flex justify-between items-center w-full gap-2">
                                  <span className={`text-sm font-bold truncate ${item.isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{item.merchant}</span>
                                  <span className="text-sm font-bold text-slate-800 shrink-0">{currencySymbol}{item.lastAmount.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between items-center w-full text-[10px] sm:text-xs text-slate-500 font-medium">
                                  <span>Last Paid {formatUKDate(item.lastDate)}</span>
                                  <span className="bg-slate-100/80 px-1.5 py-0.5 rounded text-slate-600">{item.frequency}</span>
                              </div>
                          </div>
                      </button>
                  ))}
                  {regularMerchants.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No regular bank transactions found.</p>}
              </div>
              
              <div className="flex gap-3 shrink-0">
                  <button onClick={onClose} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition">Cancel</button>
                  <button onClick={() => onLink(expense.id, selected)} className="flex-1 py-3 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 transition shadow-lg shadow-indigo-200">Save Links</button>
              </div>
          </div>
      </div>
  );
};

export default function App() {

  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [showLandingPage, setShowLandingPage] = useState(true);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // UI State
  const [showSettings, setShowSettings] = useState(false);
  const [showMoneyMapTooltip, setShowMoneyMapTooltip] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showReportSelector, setShowReportSelector] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTutorial, setActiveTutorial] = useState(null); // 'add_expense' or 'advanced_features'
  const [tutorialStep, setTutorialStep] = useState(0);

  const [isLegacyUser, setIsLegacyUser] = useState(false);

  const [showTransactions, setShowTransactions] = useState(false);

  const [showConfigureModal, setShowConfigureModal] = useState(false);
  const [excludedItems, setExcludedItems] = useState([]);
  const [sandboxExcludedItems, setSandboxExcludedItems] = useState([]);

  const [bankTransactions, setBankTransactions] = useState([]);

  const handleLinkExpenseLocal = (expenseId, merchantNamesArray) => {
    // Safe haptic feedback (since triggerHaptic might not be passed down to settings)
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50);
    }
    
    setDefaultExpenses(prev => prev.map(e => 
        e.id === expenseId ? { ...e, linkedMerchants: merchantNamesArray, linkedMerchant: null } : e
    ));
    setExpenseToLink(null);
};

  // --- ADMIN DEMO STATE ---
  const [activeDemoId, setActiveDemoId] = useState(null);

  const [bankingData, setBankingData] = useState(null);

  // Add these new states
  const [showPaceModal, setShowPaceModal] = useState(false);
  const [paceView, setPaceView] = useState('daily'); // 'daily' or 'weekly'

  const [touchStart, setTouchStart] = useState(null); // <--- ADD THIS
  const [touchEnd, setTouchEnd] = useState(null);     // <--- ADD THIS

  const [isFindingSalary, setIsFindingSalary] = useState(false);

  

  const isMobile = window.innerWidth < 768;

  // --- AURORA STYLES (Fixed) ---
  const auroraStyles = `
    @keyframes drift {
      0% { transform: translate(0, 0) scale(1); }
      33% { transform: translate(30px, -50px) scale(1.1); }
      66% { transform: translate(-20px, 20px) scale(0.9); }
      100% { transform: translate(0, 0) scale(1); }
    }
    .animate-aurora-1 { animation: drift 10s infinite ease-in-out; }
    .animate-aurora-2 { animation: drift 15s infinite ease-in-out reverse; }
    .animate-aurora-3 { animation: drift 12s infinite ease-in-out; }
  `;

  

  // --- DAYS LEFT CALCULATION ---
  const getDaysLeft = () => {
    const now = new Date();
    // Only calculate "remaining" if we are looking at the current month
    if (currentDate.getMonth() === now.getMonth() && currentDate.getFullYear() === now.getFullYear()) {
       const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
       const diffTime = Math.abs(lastDay - now);
       return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    }
    // Otherwise show total days in that month
    return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  };


  // --- NEW: LOGGING HELPER ---
  // Added "directUser" parameter to handle login events immediately
  const logSystemEvent = async (action, type = 'click', directUser = null) => {
    const activeUser = directUser || user; // Use the direct user if provided, otherwise use state
    
    if (!activeUser) return; // Guard clause

    try {
      const logsRef = collection(db, 'artifacts', appId, 'system_logs');
      await addDoc(logsRef, {
        action: action,
        type: type,
        userId: activeUser.uid,
        userEmail: activeUser.email,
        timestamp: new Date()
      });
    } catch (e) {
      console.error("Log error", e);
    }
  };

  const getTutorialSteps = (id) => {
    switch(id) {
      case 'add_expense': return [
        { 
          target: '#fab-add-expense', 
          title: 'Start Here', 
          content: 'Tap this button to open the "New Expense" form.',
          action: () => setIsAddingExpense(false)
        },
        { 
          target: '#modal-add-expense', 
          title: 'The Form', 
          content: 'This is where you add your details.',
          action: () => setIsAddingExpense(true)
        },
        { 
          target: '#input-expense-name',
          title: 'Smart Search', 
          content: 'Type a brand name like "Netflix" here. We automatically find the logo.',
          action: () => {}
        },
        { 
          target: '#input-expense-amount',
          title: 'The Cost', 
          content: 'Enter the monthly cost here.',
          action: () => {}
        }
      ];
      case 'advanced_features': return [
        {
          // IF MOBILE: Target the mobile button, ELSE target desktop button
          target: isMobile ? '#btn-analytics-mobile' : '#btn-analytics',
          title: 'Analytics Dashboard',
          content: 'Tap here to see graphs of your spending and savings over time.',
          action: () => { 
             setShowAnalytics(false); 
             // IF MOBILE: Open the menu so the button is visible!
             if(isMobile) setMobileMenuOpen(true);
          }
        },
        {
          target: isMobile ? '#btn-sandbox-mobile' : '#btn-sandbox',
          title: 'Sandbox Mode',
          content: 'This toggle activates "Simulation Mode". Test safe scenarios here.',
          action: () => {
             // Keep menu open for second step on mobile
             if(isMobile) setMobileMenuOpen(true);
          }
        }
      ];
      case 'settings': return [
        {
          target: isMobile ? '#btn-settings-mobile' : '#btn-settings',
          title: 'Global Settings',
          content: 'Tap here to configure your profile, currency, and recurring budget rules.',
          action: () => {
             setShowSettings(false); // Ensure modal is closed initially
             if(isMobile) setMobileMenuOpen(true); // Open menu on mobile
          }
        },
        {
          target: '#settings-spending-plan',
          title: 'Spending Plan',
          content: 'Adjust your savings pots here. Ensure total equals 100%.',
          action: () => {
              setMobileMenuOpen(false); // Close mobile menu now
              setShowSettings(true);    // Open Settings Modal
          }
        },
        {
          target: '#settings-fixed-expenses',
          title: 'Recurring Bills',
          content: 'Add bills here that you pay every single month (Rent, Gym, etc).',
          action: () => {}
        },
        {
          target: '#settings-new-expense-amount',
          title: 'Variable Bills',
          content: 'Leave this amount blank for bills that change every month (like Credit Cards).',
          action: () => {}
        }
      ];
      default: return [];
    }
  };

  const startTutorial = (id) => {
    setShowHelp(false); // Close help menu
    setActiveTutorial(id);
    setTutorialStep(0);
    // Execute the action for the first step immediately
    const steps = getTutorialSteps(id);
    if(steps[0] && steps[0].action) steps[0].action();
  };

  const handleTutorialNext = () => {
    const steps = getTutorialSteps(activeTutorial);
    if (tutorialStep < steps.length - 1) {
      const nextStepIndex = tutorialStep + 1;
      setTutorialStep(nextStepIndex);
      
      // Run the action for the next step
      if (steps[nextStepIndex].action) {
          steps[nextStepIndex].action();
      }
    } else {
      // Finish
      setActiveTutorial(null);
      setIsAddingExpense(false);
      setMobileMenuOpen(false); // Close menu on finish
    }
  };
  const [activeReport, setActiveReport] = useState(null); // 'month' or 'history'
  const [reportData, setReportData] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false); // New state for analytics dashboard
  const [isSandbox, setIsSandbox] = useState(false); // New state for sandbox mode
  const [showSandboxInfo, setShowSandboxInfo] = useState(false);

  const [isAdminMode, setIsAdminMode] = useState(false);

  // --- NEW: SCROLL DETECTION FOR MONTH SELECTOR ---
  const [showMonthNav, setShowMonthNav] = useState(true);
  const lastScrollY = React.useRef(0);

  useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== 'undefined') {
        // Always show if near the very top
        if (window.scrollY < 50) {
            setShowMonthNav(true);
            lastScrollY.current = window.scrollY;
            return;
        }
        // Hide if scrolling down, Show if scrolling up
        if (window.scrollY > lastScrollY.current) {
          setShowMonthNav(false); 
        } else {
          setShowMonthNav(true);  
        }
        lastScrollY.current = window.scrollY;
      }
    };
    window.addEventListener('scroll', controlNavbar);
    return () => window.removeEventListener('scroll', controlNavbar);
  }, []);

  // Data State
  const [salary, setSalary] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [actualSavings, setActualSavings] = useState({}); // New State for Actuals
  const [monthAllocations, setMonthAllocations] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(new Date().getFullYear());
  
  // Sandbox Data State
  const [sandboxSalary, setSandboxSalary] = useState('');
  const [sandboxExpenses, setSandboxExpenses] = useState([]);
  const [sandboxActualSavings, setSandboxActualSavings] = useState({});
  const [potTransfers, setPotTransfers] = useState({}); // Pots ticked as transferred this month: { [potId]: true }
  const [sandboxPotTransfers, setSandboxPotTransfers] = useState({});
  const [sandboxSettings, setSandboxSettings] = useState(null);

  const [userSettings, setUserSettings] = useState({
    displayName: '',
    currency: 'GBP',
    allocationRules: DEFAULT_ALLOCATIONS,
    defaultFixedExpenses: DEFAULT_FIXED_EXPENSES,
    creditCards: [],
    mortgages: []
  });

  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [newExpenseName, setNewExpenseName] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [isAddingExpense, setIsAddingExpense] = useState(false); // For Modal
  const [searchTerm, setSearchTerm] = useState(''); // Added search state
  const [sortMode, setSortMode] = useState('date');

  const [highlightedSlice, setHighlightedSlice] = useState(null); // 'expenses' or pot ID

  // --- DATA SOURCE LOGIC (Real vs Sandbox vs Admin Demo) ---

  // 1. Define Tutorial Mode First (Fixes ReferenceError)
  const isTutorialMode = activeTutorial !== null;

  // 2. Define Tutorial Fallbacks
  const tutorialAllocations = TUTORIAL_POTS;
  const tutorialDefaultExpenses = TUTORIAL_EXPENSES.filter(e => e.type === 'fixed');

  // 3. Get the Mock Data if in Admin Demo Mode
  const demoData = activeDemoId ? DEMO_SCENARIOS[activeDemoId].overrides : null;

  // 4. Determine "Effective" Data
  // If Demo: Use Demo Data. If Sandbox: Use Sandbox Data. Else: Use Real DB Data.
  const effectiveSalary = demoData?.salary !== undefined ? demoData.salary : (isSandbox ? sandboxSalary : salary);
  
  const effectiveExpenses = demoData?.expenses !== undefined ? demoData.expenses : (
     isTutorialMode ? TUTORIAL_EXPENSES : (isSandbox ? sandboxExpenses : expenses)
  );

  const effectiveActuals = demoData?.actualSavings !== undefined ? demoData.actualSavings : (
     isTutorialMode ? { t1: 400, t2: 240 } : (isSandbox ? sandboxActualSavings : actualSavings)
  );

  const effectivePotTransfers = (demoData || isTutorialMode) ? {} : (isSandbox ? sandboxPotTransfers : potTransfers);

  // 5. Settings & Onboarding Overrides
  const effectiveSettings = demoData?.userSettings || (
    isTutorialMode ? { 
      ...userSettings, 
      allocationRules: tutorialAllocations, 
      defaultFixedExpenses: tutorialDefaultExpenses 
    } : (isSandbox && sandboxSettings ? sandboxSettings : userSettings) // <--- UPDATED THIS LINE
 );

  const effectiveOnboardingComplete = demoData?.onboardingComplete !== undefined ? demoData.onboardingComplete : onboardingComplete;
  
  // 6. Legacy Check Logic
  const isEffectiveLegacyUser = !effectiveSettings.bankDetails || !effectiveSettings.payDay;

  // 7. Allocations (Pots)
  const activeRules = monthAllocations || effectiveSettings.allocationRules;
  const effectiveAllocations = isTutorialMode ? tutorialAllocations : activeRules;
  
  // --- EXCLUSION FILTER LOGIC ---
  const effectiveExcludedItems = demoData?.excludedItems !== undefined ? demoData.excludedItems : (isSandbox ? sandboxExcludedItems : excludedItems);

  // 8. Display Variables (Filtered to hide items toggled off in the Configure modal)
  const displayAllocations = effectiveAllocations.filter(plan => !effectiveExcludedItems.includes(plan.name));
  const displayDefaultExpenses = effectiveSettings.defaultFixedExpenses;
  const displayActualSavings = effectiveActuals;
  // --- NEW: THE AUTO-TICK ENGINE ---
  const displayExpensesAllRaw = withoutHiddenBills(effectiveExpenses, effectiveExcludedItems);
  
  // Every bill in the month, hidden ones included. Edits must save THIS list, or hidden bills get wiped.
  const allMonthExpenses = effectiveExpenses.map(expense => {
    const globalCounterpart = effectiveSettings.defaultFixedExpenses?.find(ge => ge.name === expense.name);
    
    // Upgrade path: Support legacy strings or new arrays
    let activeLinks = globalCounterpart?.linkedMerchants || [];
    if (activeLinks.length === 0 && globalCounterpart?.linkedMerchant) {
        activeLinks = [globalCounterpart.linkedMerchant];
    }

    if (activeLinks.length > 0 && bankTransactions.length > 0) {
        const monthStart = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-01`;
        const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString().split('T')[0];
        
        // Find ALL transactions that match ANY of the linked merchants
        const matchedTxs = bankTransactions.filter(tx => 
            activeLinks.includes(tx.merchant) && 
            tx.date >= monthStart && 
            tx.date <= monthEnd
        );

        if (matchedTxs.length > 0) {
            const totalAmount = matchedTxs.reduce((sum, tx) => sum + tx.amount, 0);
            const latestTx = matchedTxs.sort((a, b) => new Date(b.date) - new Date(a.date))[0];

            return {
                ...expense,
                linkedMerchants: activeLinks, 
                paid: true,
                amount: totalAmount, // Adds up every single matched bill!
                paidDate: matchedTxs.length > 1 ? 'Multiple' : latestTx.date,
                paidBank: matchedTxs.length > 1 ? 'Multiple' : latestTx.bankName
            };
        } else {
            return { ...expense, linkedMerchants: activeLinks };
        }
    }
    return expense;
});
  const displayExpensesAll = withoutHiddenBills(allMonthExpenses, effectiveExcludedItems);
  const displayExpenses = displayExpensesAll; // Keeps legacy components safe

  // Toast Helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 8000);
  };

  useEffect(() => {
    const initAuth = async () => {
      const config = getFirebaseConfig();
      if (!config.apiKey) return;

      // --- FIX 1: Set Persistence Here (Once on Load) ---
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch (e) {
        console.error("Persistence setting failed", e);
      }

      // Check for custom tokens (existing logic)
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        try {
          if (YOUR_FIREBASE_KEYS.apiKey === "") {
             await signInWithCustomToken(auth, __initial_auth_token);
          }
        } catch (e) {
          console.error("Auth error", e);
        }
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log("Auth State Changed:", currentUser ? "User Found" : "No User");
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const settingsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'config');
    
    // THE RESCUE MISSION: Checks if you have old budget data to prove you aren't a new user
    const checkRescue = async (isMissingDoc) => {
        const budgetDataRef = collection(db, 'artifacts', appId, 'users', user.uid, 'budgetData');
        const q = query(budgetDataRef, limit(1));
        const budgetSnap = await getDocs(q);
        const hasData = !budgetSnap.empty; // True if you have ANY old entries

        if (hasData) {
           // You are an existing user! Rescue you from the wizard!
           setOnboardingComplete(true);
           const fixData = { onboardingComplete: true };
           if (isMissingDoc) {
              fixData.displayName = user.displayName || '';
              fixData.currency = 'GBP';
              fixData.allocationRules = DEFAULT_ALLOCATIONS;
              fixData.defaultFixedExpenses = DEFAULT_FIXED_EXPENSES;
              fixData.creditCards = [];
              fixData.mortgages = [];
           }
           await setDoc(settingsRef, fixData, { merge: true }); // Permanently fix your DB
           if (isMissingDoc) setUserSettings(fixData);
        } else {
           // You are genuinely a brand new user. Show the wizard.
           setOnboardingComplete(false);
           if (isMissingDoc) {
              setUserSettings({
                displayName: user.displayName || '',
                currency: 'GBP',
                allocationRules: [], 
                defaultFixedExpenses: [],
                creditCards: [],
                mortgages: []
              });
           }
        }
    };

    const unsub = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        const safeData = {
          ...data,
          creditCards: data.creditCards || [],
          mortgages: data.mortgages || []
        };
        setUserSettings(safeData);
        
        // If the DB thinks you are mid-way through a draft, trigger the rescue check just in case!
        if (data.onboardingComplete === false) {
           checkRescue(false);
        } else {
           // Normal, established user
           setOnboardingComplete(true);
           setIsLegacyUser(false);
           setShowSettings(false); 
        }
      } else {
        // Document missing entirely. Trigger rescue check.
        checkRescue(true);
      }
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const monthId = getMonthId(currentDate);
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'budgetData', monthId);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        let currentExpenses = data.expenses || [];
        let needsUpdate = false; 

        // 1. Inject Credit Cards (Variable = 0)
        if (userSettings.creditCards && userSettings.creditCards.length > 0) {
           userSettings.creditCards.forEach(card => {
              const exists = currentExpenses.some(e => e.name === card.name && e.type === 'credit_card');
              if (!exists) {
                 currentExpenses.push({
                    id: `cc_${Date.now()}_${Math.random().toString(36).substr(2,9)}`,
                    name: card.name,
                    amount: 0, // Credit cards are variable
                    type: 'credit_card',
                    logo: card.logo
                 });
                 needsUpdate = true;
              }
           });
        }

        // 2. Inject Mortgages (FIXED AMOUNT)
        if (userSettings.mortgages && userSettings.mortgages.length > 0) {
           userSettings.mortgages.forEach(mort => {
              const exists = currentExpenses.some(e => e.name === mort.name && e.type === 'mortgage');
              // Only inject if it doesn't exist. If it exists, we respect the existing month's data.
              if (!exists) {
                 currentExpenses.push({
                    id: `mort_${Date.now()}_${Math.random().toString(36).substr(2,9)}`,
                    name: mort.name,
                    amount: parseFloat(mort.amount) || 0, // <--- USE USER SETTING AMOUNT
                    type: 'mortgage',
                    logo: mort.logo
                 });
                 needsUpdate = true;
              }
           });
        }
           
        if (needsUpdate && !isSandbox && !activeDemoId) {
            setDoc(docRef, { ...data, expenses: currentExpenses }, { merge: true });
        }
        
        setExpenses(currentExpenses);
        setSalary(data.salary || '');
        setActualSavings(data.actualSavings || {});
        setPotTransfers(data.potTransfers || {});
        setExcludedItems(data.excludedItems || []);

        if (data.salary && !data.allocationRules) {
           setDoc(docRef, { ...data, allocationRules: userSettings.allocationRules }, { merge: true });
           setMonthAllocations(userSettings.allocationRules);
        } else {
           setMonthAllocations(data.allocationRules || null);
        }

      } else {
        // --- NEW/EMPTY MONTH INITIALIZATION ---
        
        // CHECK: Is this a Demo User? If so, SEED DATA!
        const isDemo = auth.currentUser?.isAnonymous;

        if (isDemo) {
           // --- SEED DEMO DATA ---
           setSalary(3200); // Fake Salary
           
           // Fake Expenses
           const demoExpenses = [
             { id: 'd1', name: 'Rent', amount: 1200, type: 'fixed' },
             { id: 'd2', name: 'Council Tax', amount: 150, type: 'fixed' },
             { id: 'd3', name: 'Netflix', amount: 15.99, type: 'fixed' },
             { id: 'd4', name: 'Grocery Run', amount: 85.50, type: 'variable' },
             { id: 'd5', name: 'Uber Eats', amount: 24.00, type: 'variable' },
           ];
           setExpenses(demoExpenses);
           
           // Fake Pots
           const demoPots = [
             { id: 'p1', name: 'Holiday', percentage: 10, hex: '#10b981' }, // Emerald
             { id: 'p2', name: 'Emergency', percentage: 20, hex: '#6366f1' }, // Indigo
           ];
           setMonthAllocations(demoPots);
           
        } else {
           // --- NORMAL NEW USER (Empty) ---
           setSalary('');
           
           // Start with Fixed Expenses
           const initialExpenses = [...(userSettings.defaultFixedExpenses || [])];
           
           // Add Credit Cards
           if (userSettings.creditCards) {
              userSettings.creditCards.forEach(card => {
                 initialExpenses.push({
                    id: `cc_${Date.now()}_${Math.random().toString(36).substr(2,9)}`,
                    name: card.name,
                    amount: 0,
                    type: 'credit_card',
                    logo: card.logo
                 });
              });
           }

           // Add Mortgages with FIXED AMOUNT
           if (userSettings.mortgages) {
              userSettings.mortgages.forEach(mort => {
                 initialExpenses.push({
                    id: `mort_${Date.now()}_${Math.random().toString(36).substr(2,9)}`,
                    name: mort.name,
                    amount: parseFloat(mort.amount) || 0,
                    type: 'mortgage',
                    logo: mort.logo
                 });
              });
           }
           
           setExpenses(initialExpenses);
           setMonthAllocations(null);
           setExcludedItems([]);
        }

        setActualSavings({});
        setPotTransfers({});
        setMonthAllocations(null);
      }
    });

    return () => unsubscribe();
  }, [user, currentDate, userSettings.defaultFixedExpenses]);

  useEffect(() => {
    if (!user) return;
    
    // Listen to the openBanking document to see live connection status
    const bankingRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'openBanking');
    const unsub = onSnapshot(bankingRef, (docSnap) => {
      if (docSnap.exists()) {
        setBankingData(docSnap.data());
      } else {
        setBankingData(null);
      }
    });
    
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const txRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'bankTransactions');
    const unsubTx = onSnapshot(txRef, (docSnap) => {
        if (docSnap.exists() && docSnap.data().transactions) {
            setBankTransactions(docSnap.data().transactions);
        }
    });
    return () => unsubTx();
  }, [user]);

  const handleReportSelection = async (type) => {
    if (type === 'month') {
      setActiveReport('month');
      setShowReportSelector(false);
    } else if (type === 'history') {
      try {
        const colRef = collection(db, 'artifacts', appId, 'users', user.uid, 'budgetData');
        const snapshot = await getDocs(colRef);
        const data = [];
        snapshot.forEach(doc => {
          const val = doc.data();
          if (val.salary && parseFloat(val.salary) > 0) {
            data.push({ id: doc.id, ...val });
          }
        });
        data.sort((a, b) => a.id.localeCompare(b.id));
        setReportData(data);
        setActiveReport('history');
        setShowReportSelector(false);
      } catch (e) {
        console.error("Error generating history", e);
        showToast("Could not load history.");
      }
    }
  };

  const handleLogin = async () => {
    try {
        // Must be Popup, NOT Redirect
        const userCredential = await signInWithPopup(auth, provider);
        const loggedInUser = userCredential.user;

        // --- FIX: CREATE THE REAL PARENT DOCUMENT ---
        // This ensures the user appears in the Admin Dashboard!
        await setDoc(doc(db, 'artifacts', appId, 'users', loggedInUser.uid), {
            email: loggedInUser.email,
            displayName: loggedInUser.displayName || 'Unknown User',
            lastLogin: new Date().toISOString()
        }, { merge: true }); // merge: true prevents overwriting existing data
        // --------------------------------------------

        triggerHaptic();
    } catch (error) {
        console.error("Login failed", error);
        if (error.code === 'auth/popup-closed-by-user') {
            showToast("Login cancelled.");
        } else {
            showToast("Login failed. Please try again.");
        }
    }
  };

  // --- OPEN BANKING API LOGIC ---

  // --- OPEN BANKING API LOGIC ---

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    // THE GATEKEEPER: If there's no user yet, don't try to sync!
    // Firebase takes a second to load the user after a redirect.
    if (!user) return; 

    if (code && !sessionStorage.getItem(`used_code_${code}`)) {
       sessionStorage.setItem(`used_code_${code}`, 'true');
       
       window.history.replaceState({}, document.title, window.location.pathname);
       
       // Now it is safe to call because 'user.uid' definitely exists
       fetchBankingData(code);
    }
  }, [user]); // Add 'user' as a dependency so it fires as soon as the user is found

  const fetchBankingData = async (code) => {
    try {
      showToast("Securing your bank connection...");
      
      const redirectUri = window.location.origin + '/callback'; 
      const clientId = import.meta.env.VITE_TL_CLIENT_ID; 

      const response = await fetch('/api/truelayer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirectUri, clientId })
      });

      const data = await response.json();

      if (data.error) {
        // Log it for good measure
        console.error("TRUELAYER RAW ERROR:", data.error);
        
        // Force the toast to show us the exact problem!
        showToast(`Bank Error: ${data.error}`);
        return;
    }

      if (data.success && data.refresh_token && data.accounts.length > 0) {
          // Identify which bank was just connected
          const providerId = data.accounts[0].provider_id;
          
          const bankingRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'openBanking');
          const docSnap = await getDoc(bankingRef);
          
          // Get existing connections, or start a new dictionary
          let connections = docSnap.exists() ? (docSnap.data().connections || {}) : {};

          // Add or overwrite just this specific bank
          connections[providerId] = {
              refreshToken: data.refresh_token,
              accounts: data.accounts,
              lastConnected: new Date().toISOString()
          };
          
          await setDoc(bankingRef, { connections }, { merge: true });

          showToast(`Successfully linked ${data.accounts[0].name}!`);
      }

    } catch (err) {
      console.error("CRITICAL FETCH ERROR:", err);
      // This will now print the actual raw JavaScript or Network error to your screen!
      showToast(`Server Crash: ${err.message}`);
    }
  };

  // Now accepts an optional providerId!
  const startBankConnection = (providerId = null) => {
    const clientId = import.meta.env.VITE_TL_CLIENT_ID;
    const redirectUri = window.location.origin + '/callback'; 
    
    if (!clientId) {
        showToast("Error: Client ID is missing.");
        return;
    }

    let authUrl = `https://auth.truelayer.com/?response_type=code` +
                  `&client_id=${clientId}` +
                  // Add 'cards' to this string!
                  `&scope=info%20accounts%20balance%20transactions%20cards%20offline_access` +
                  `&redirect_uri=${encodeURIComponent(redirectUri)}`;

    // If we have a specific bank ID, skip the selection screen!
    if (providerId) {
        authUrl += `&provider_id=${providerId}`;
    } else {
        authUrl += `&providers=uk-ob-all`;
    }
    
    console.log("Directing to Bank:", authUrl);
    window.location.href = authUrl;
  };

  const handleDemoLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    try {
      // 1. Sign in Anonymously (No password needed)
      const result = await signInAnonymously(auth);
      setUser(result.user);
      logSystemEvent('Demo User Started', 'demo', result.user);
    } catch (error) {
      console.error("Demo Login Failed", error);
      alert("Could not start demo. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    logSystemEvent('User Logged Out', 'login'); 
    signOut(auth);
  };

  const copyFromPreviousMonth = async () => {
    if (!user) return;
    triggerHaptic(); // Haptic
    if (!confirm("Overwrite current month with last month's data?")) return;

    try {
      const prevDate = new Date(currentDate);
      prevDate.setMonth(prevDate.getMonth() - 1);
      const prevMonthId = getMonthId(prevDate);
      
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'budgetData', prevMonthId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (isSandbox) {
             setSandboxSalary(data.salary || '');
             setSandboxExpenses(data.expenses || []);
             // sandbox doesn't save to DB
        } else {
            setSalary(data.salary || '');
            setExpenses(data.expenses || []);
            saveData(data.salary, data.expenses, {}, excludedItems, monthAllocations, {}); // Don't copy actuals or transfer ticks, they are new
        }
        showToast("Copied from last month!");
      } else {
        showToast("No data found for previous month.");
      }
    } catch (e) {
      console.error("Error copying data", e);
      showToast("Failed to copy data.");
    }
  };

  // --- UPDATED SAVE DATA ---
  const saveData = async (newSalary, newExpenses, newActuals, excluded = excludedItems, rules = monthAllocations, transfers = potTransfers) => {
    if (!user || isSandbox || activeDemoId) return; 
    const monthId = getMonthId(currentDate);
    const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'budgetData', monthId);
    
    // Uses the passed rules, or falls back to global settings for brand new months
    const rulesToSave = rules || userSettings.allocationRules;

    await setDoc(docRef, { 
      salary: newSalary, 
      expenses: newExpenses, 
      actualSavings: newActuals || actualSavings,
      potTransfers: transfers,
      allocationRules: rulesToSave, 
      excludedItems: excluded,
      lastUpdated: new Date() 
    });
  };

  const saveSettings = async (newSettings) => {
    // GUARD: Block saving in Demo Mode
    if (activeDemoId) {
       showToast("Demo Mode: Settings NOT saved to database.");
       return;
    }

    // FIX: BLOCK DATABASE WRITES IN SANDBOX MODE
    if (isSandbox) {
       showToast("Sandbox: Settings updated temporarily.");
       setSandboxSettings(newSettings); 
       return; 
    }
    
    if (!user) return;
    triggerHaptic(); 
    logSystemEvent('Settings & Pots Configuration Saved', 'config');
    const settingsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'config');
    
    const previousBillIds = (userSettings.defaultFixedExpenses || []).map(e => e.id);
    const newBills = (newSettings.defaultFixedExpenses || []).filter(e => !previousBillIds.includes(e.id));

    // FIX: Enforce the complete flag and safely merge data!
    const finalDataToSave = { ...newSettings, onboardingComplete: true };
    await setDoc(settingsRef, finalDataToSave, { merge: true });
    
    setUserSettings(finalDataToSave); 
    showToast("Settings saved!");

    if (newBills.length > 0 && !isTutorialMode) await offerNewBillsForMonth(newBills);
  };

  // Months that are already saved don't pick up new fixed bills by themselves, so offer to add them
  const offerNewBillsForMonth = async (newBills) => {
    try {
      const monthRef = doc(db, 'artifacts', appId, 'users', user.uid, 'budgetData', getMonthId(currentDate));
      const monthSnap = await getDoc(monthRef);
      if (!monthSnap.exists()) return; // Unsaved months use the Settings list automatically

      const monthExpenses = monthSnap.data().expenses || [];
      const missing = newBills.filter(b => !monthExpenses.some(e => e.name === b.name));
      if (missing.length === 0) return;

      const monthLabel = `${FULL_MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
      const names = missing.map(b => b.name).join(', ');
      if (!confirm(`Add ${names} to ${monthLabel} too?`)) return;

      await setDoc(monthRef, {
        expenses: [...monthExpenses, ...missing.map(b => ({ ...b, paid: false }))]
      }, { merge: true });
      showToast(`Added to ${monthLabel}!`);
    } catch (e) {
      console.error("Error adding new bills to month", e);
      showToast("Settings saved, but the new bill wasn't added to this month.");
    }
  };

  const resetCurrentMonth = async () => {
    if (!user) return;
    triggerHaptic(); // Haptic
    if (isSandbox) {
        setSandboxSalary('');
        setSandboxExpenses([]);
        setSandboxActualSavings({});
        setSandboxPotTransfers({});
        showToast("Sandbox reset.");
        setShowSettings(false);
        return;
    }

    if (confirm("Are you sure? This will clear all data for this month.")) {
      const monthId = getMonthId(currentDate);
      const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'budgetData', monthId);
      await deleteDoc(docRef);
      setShowSettings(false);
      showToast("Month reset.");
    }
  };

  const toggleMonthItem = async (globalItem, isPot) => {
    triggerHaptic();
    
    const name = globalItem.name;
    const currentExcluded = isSandbox ? sandboxExcludedItems : excludedItems;
    
    // 1. Get the current arrays for this specific month
    const currentExpenses = [...expenses];
    const currentAllocations = monthAllocations ? [...monthAllocations] : [...effectiveSettings.allocationRules];

    // 2. Check if the item actually exists in this month's snapshot
    const isInMonth = isPot 
        ? currentAllocations.some(p => p.name === name)
        : currentExpenses.some(e => e.name === name);
        
    const isExcluded = currentExcluded.includes(name);
    
    // 3. It is "Active" ONLY if it exists in the month AND hasn't been hidden
    const isActive = isInMonth && !isExcluded;

    let newExcluded = [...currentExcluded];
    let newExpenses = currentExpenses;
    let newAllocations = currentAllocations;

    if (isActive) {
        // TURN OFF -> Hide it by adding to the exclusion list
        if (!newExcluded.includes(name)) newExcluded.push(name);
    } else {
        // TURN ON -> Remove from exclusion list
        newExcluded = newExcluded.filter(n => n !== name);
        
        // INJECTION: If it wasn't in the month's snapshot at all, we add it now!
        if (!isInMonth) {
            if (isPot) {
                newAllocations.push(globalItem);
            } else {
                newExpenses.push({
                    id: globalItem.id || `item_${Date.now()}`,
                    name: globalItem.name,
                    amount: globalItem.amount || 0,
                    type: globalItem.group || 'fixed',
                    paid: false
                });
            }
        }
    }

    // 4. Update States instantly for snappy UI
    if (isSandbox) setSandboxExcludedItems(newExcluded);
    else setExcludedItems(newExcluded);
    
    setExpenses(newExpenses);
    setMonthAllocations(newAllocations);
    
    // 5. Save the updated arrays to Firebase
    saveData(salary, newExpenses, actualSavings, newExcluded, newAllocations);
 };

  const updateSalary = (val) => {
    if (isSandbox) {
        setSandboxSalary(val);
    } else {
      // Log removed from here to prevent spamming while typing
      setSalary(val);
      saveData(val, expenses, actualSavings);
    }
  };

  // --- NEW: AUTO-FIND SALARY MAGIC (STRICT MONTH MATCHING) ---
  const handleFindSalary = async () => {
    // 1. Validate setup
    const salaryBank = effectiveSettings?.bankDetails?.name;
    
    if (!salaryBank) {
        showToast("Please select your Salary Bank in Settings first.");
        return;
    }

    // 2. Map to TrueLayer Provider ID
    const searchName = salaryBank.toLowerCase().trim();
    const matchedKey = Object.keys(TRUELAYER_PROVIDERS).find(key => searchName.includes(key));
    const providerId = matchedKey ? TRUELAYER_PROVIDERS[matchedKey] : null;

    if (!providerId || !bankingData?.connections?.[providerId]) {
        showToast("⚠️ Please go to Transactions to connect or re-connect this bank.");
        return;
    }
    const connection = bankingData.connections[providerId];

    // 3. Identify the SPECIFIC month the user is viewing
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth(); // 0-indexed
    const monthName = currentDate.toLocaleString('en-GB', { month: 'long' });
    const today = new Date();
    today.setHours(0,0,0,0);

    // GUARD CLAUSE: If looking at a future month
    if (year > today.getFullYear() || (year === today.getFullYear() && month > today.getMonth())) {
        showToast(`Hold tight! You haven't been paid for ${monthName} yet.`);
        return;
    }

    setIsFindingSalary(true);
    triggerHaptic();

    try {
        // 4. Fetch Window: 100 days back from the end of the viewed month
        let toDate = new Date(year, month + 1, 0, 23, 59, 59);
        if (toDate > new Date()) toDate = new Date();

        const fromDate = new Date(toDate);
        fromDate.setDate(toDate.getDate() - 100); 
        
        const response = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                refreshToken: connection.refreshToken,
                clientId: import.meta.env.VITE_TL_CLIENT_ID,
                accounts: connection.accounts,
                from: fromDate.toISOString(),
                to: toDate.toISOString()
            })
        });

        const data = await response.json();
        
        if (data.error || !data.success) {
            showToast("⚠️ Bank connection expired. Please reconnect.");
            return;
        }

        if (data.new_refresh_token && data.new_refresh_token !== connection.refreshToken) {
             const bankingRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'openBanking');
             await setDoc(bankingRef, {
                 connections: {
                     [providerId]: { ...connection, refreshToken: data.new_refresh_token, lastConnected: new Date().toISOString() }
                 }
             }, { merge: true });
        }

        // STEP A: Filter valid incoming money
        const allIncomes = (data.transactions || []).filter(tx => 
            tx.amount > 0 && 
            tx.category !== 'Transfer' &&
            !tx.is_pending
        );

        if (allIncomes.length === 0) {
            showToast(`No income history found.`);
            return;
        }

        // STEP B: Base Employer Name Extraction 
        const sortedIncomes = [...allIncomes].sort((a, b) => b.amount - a.amount);
        const absoluteLargestTx = sortedIncomes[0];
        const rawEmployer = (absoluteLargestTx.merchant && absoluteLargestTx.merchant !== 'Unknown') 
            ? absoluteLargestTx.merchant 
            : absoluteLargestTx.description;
        
        const employerWords = rawEmployer.replace(/[^a-zA-Z0-9 ]/g, '').split(' ').filter(w => w.length > 2);
        const baseEmployerName = employerWords.length > 0 ? employerWords[0].toLowerCase() : rawEmployer.toLowerCase();

        // STEP C: Isolate transactions meant for the specific employer
        const employerIncomes = allIncomes.filter(tx => {
            const name = (tx.merchant && tx.merchant !== 'Unknown') ? tx.merchant : tx.description;
            return name.toLowerCase().includes(baseEmployerName);
        });

        if (employerIncomes.length === 0) {
            showToast(`Could not identify employer.`);
            return;
        }

        // Exclude tiny transactions (e.g. expenses reimbursements from the same employer)
        const maxSalaryAmount = Math.max(...employerIncomes.map(t => t.amount));
        const validSalaries = employerIncomes.filter(t => t.amount > (maxSalaryAmount * 0.5));

        // STEP D: STRICT MONTH MATCHING (This solves the February/March spillover)
        // We only look for paychecks that occurred IN the exact calendar month you are viewing.
        const viewedMonthIncomes = validSalaries.filter(tx => {
            const txDate = new Date(tx.date);
            return txDate.getMonth() === month && txDate.getFullYear() === year;
        });

        // If no paycheck occurred in that month yet, ask them to wait
        if (viewedMonthIncomes.length === 0) {
            const cleanName = rawEmployer.substring(0, 15).trim();
            showToast(`Hold tight! You haven't been paid by ${cleanName} for ${monthName} yet.`);
            return;
        }

        // STEP E: Apply it! (Grab the largest if paid multiple times in the month)
        viewedMonthIncomes.sort((a, b) => b.amount - a.amount);
        const finalSalaryTx = viewedMonthIncomes[0];

        updateSalary(finalSalaryTx.amount.toString());
        const finalName = (finalSalaryTx.merchant && finalSalaryTx.merchant !== 'Unknown') 
            ? finalSalaryTx.merchant 
            : finalSalaryTx.description;
            
        showToast(`Salary synced: £${finalSalaryTx.amount} from ${finalName.substring(0, 15)}`);
        triggerHaptic();
        if (typeof playJuiceSound === 'function') playJuiceSound('success');

    } catch (error) {
        console.error("Failed to fetch salary", error);
        showToast("Network error while finding salary.");
    } finally {
        setIsFindingSalary(false);
    }
  };

  const fillRemainder = (targetPlanId) => {
    const salaryNum = parseFloat(displaySalary) || 0;
    const totalExp = displayExpenses.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const remainder = Math.max(0, salaryNum - totalExp);

    // Calculate total allocated to other plans
    const otherAllocated = userSettings.allocationRules.reduce((sum, plan) => {
      if (plan.id === targetPlanId) return sum;
      const val = displayActualSavings[plan.id];
      return sum + (parseFloat(val) || 0);
    }, 0);
    
    const remainingToAllocate = Math.max(0, remainder - otherAllocated);
    updateActualSavings(targetPlanId, remainingToAllocate.toFixed(2)); // 2 decimal places for currency
    triggerHaptic();
  };

  const updateActualSavings = (planId, val) => {
     if (isSandbox) {
         setSandboxActualSavings({ ...sandboxActualSavings, [planId]: val });
     } else {
         const newActuals = { ...actualSavings, [planId]: val };
         setActualSavings(newActuals);
         saveData(salary, expenses, newActuals);
     }
  };

  const togglePotTransferred = (planId) => {
     if (activeDemoId || isTutorialMode) return;
     triggerHaptic();
     if (isSandbox) {
         setSandboxPotTransfers({ ...sandboxPotTransfers, [planId]: !sandboxPotTransfers[planId] });
     } else {
         const newTransfers = { ...potTransfers, [planId]: !potTransfers[planId] };
         setPotTransfers(newTransfers);
         saveData(salary, expenses, actualSavings, excludedItems, monthAllocations, newTransfers);
     }
  };

  const handleAddExpenseSave = (name, amount, logo) => {
    triggerHaptic(); // Haptic
    logSystemEvent(`Added expense: ${name}`, 'action');
    const newExp = {
      id: Date.now().toString(),
      name: name,
      amount: parseFloat(amount),
      type: 'variable',
      logo: logo
    };
    if (isSandbox) {
        setSandboxExpenses([...sandboxExpenses, newExp]);
    } else {
        const updatedExpenses = [...expenses, newExp];
        setExpenses(updatedExpenses);
        saveData(salary, updatedExpenses, actualSavings);
    }
    setIsAddingExpense(false);
    showToast("Bill added!");
  };

  const handleLinkExpense = async (expenseId, merchantNamesArray) => {
    triggerHaptic();
    if (!user || isSandbox) {
       setExpenseToLink(null);
       return;
    }

    const targetExpenseName = expenseToLink?.name;
    if (!targetExpenseName) return;

    const updatedDefaults = (userSettings.defaultFixedExpenses || []).map(e => 
        // We clear out the old string version and use the array version
        e.name === targetExpenseName ? { ...e, linkedMerchants: merchantNamesArray, linkedMerchant: null } : e
    );

    const settingsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'userSettings');
    await setDoc(settingsRef, { defaultFixedExpenses: updatedDefaults }, { merge: true });

    setUserSettings(prev => ({ ...prev, defaultFixedExpenses: updatedDefaults }));
    setExpenseToLink(null);
};


  const updateExpenseAmount = (id, newAmount) => {
    const updatedExpenses = allMonthExpenses.map(e => 
      e.id === id ? { ...e, amount: parseFloat(newAmount) || 0 } : e
    );
    
    if (isSandbox) {
        setSandboxExpenses(updatedExpenses);
    } else {
        setExpenses(updatedExpenses);
        saveData(salary, updatedExpenses, actualSavings);
    }
    // Removed setEditingExpenseId(null) to keep edit mode open
  };

  const updateExpenseName = (id, newName) => {
    const updatedExpenses = allMonthExpenses.map(e => 
      e.id === id ? { ...e, name: newName } : e
    );

    if (isSandbox) {
        setSandboxExpenses(updatedExpenses);
    } else {
        setExpenses(updatedExpenses);
        saveData(salary, updatedExpenses, actualSavings);
    }
    // Removed setEditingExpenseId(null)
  };

  const toggleExpensePaid = (id) => {
    triggerHaptic();
    const updatedExpenses = allMonthExpenses.map(e => 
      e.id === id ? { ...e, paid: !e.paid } : e
    );

    if (isSandbox) {
        setSandboxExpenses(updatedExpenses);
    } else {
        setExpenses(updatedExpenses);
        saveData(salary, updatedExpenses, actualSavings);
    }
  };

  const removeExpense = (id) => {
    triggerHaptic(); // Haptic
    const expName = displayExpenses.find(e => e.id === id)?.name || 'Unknown Bill';
    logSystemEvent(`Deleted expense: ${expName}`, 'action');
    const updatedExpenses = allMonthExpenses.filter(e => e.id !== id);
    
    if (isSandbox) {
        setSandboxExpenses(updatedExpenses);
    } else {
        setExpenses(updatedExpenses);
        saveData(salary, updatedExpenses, actualSavings);
    }
    showToast("Bill removed.");
  };

  const changeMonth = (delta) => {
    triggerHaptic(); // Haptic
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentDate(newDate);
    // If changing month while in sandbox, maybe reset sandbox or load that month into sandbox?
    // For simplicity, let's exit sandbox or load that month's data INTO sandbox
    if (isSandbox) {
        // When changing month in sandbox, we should probably just load the new month's data
        // But since we don't want to fetch inside this handler easily, let's just reset sandbox to empty or maybe toggle off?
        // Better UX: stay in sandbox, load data for that month (handled by useEffect but we need to intercept it)
        // Actually, the main useEffect for fetching data will fire when currentDate changes.
        // We need to make sure that effect updates SANDBOX state if isSandbox is true.
        // Let's modify the main useEffect.
    }
  };

  const jumpToDate = (monthIndex) => {
    triggerHaptic();
    // Create new date for the selected year and month
    const newDate = new Date(pickerYear, monthIndex, 1);
    setCurrentDate(newDate);
    setShowDatePicker(false);
  };
  
  const toggleSort = () => {
    triggerHaptic();
    if (sortMode === 'date') setSortMode('amount-desc');
    else if (sortMode === 'amount-desc') setSortMode('name');
    else setSortMode('date');
    showToast(`Sorting by ${sortMode === 'date' ? 'Amount' : sortMode === 'amount-desc' ? 'Name' : 'Date'}`);
  };

  const toggleSandbox = () => {
      triggerHaptic();
      playJuiceSound('toggle');
      if (isSandbox) {
          // Exit immediately
          setIsSandbox(false);
          showToast("Exited Sandbox Mode.");
      } else {
          // Show info modal before entering
          setShowSandboxInfo(true);
      }
  };

  const confirmEnterSandbox = () => {
    setSandboxSalary(salary);
    setSandboxExpenses([...expenses]);
    setSandboxActualSavings({...actualSavings});
    setSandboxPotTransfers({...potTransfers});
    
    // FIX: Clone your real settings into the sandbox
    setSandboxSettings(JSON.parse(JSON.stringify(userSettings))); 
    
    setIsSandbox(true);
    setShowSandboxInfo(false);
    showToast("Entered Sandbox Mode.");
};

  // --- UPDATED MATH USING EFFECTIVE DATA ---
  const totalExpenses = displayExpensesAllRaw.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const salaryNum = parseFloat(effectiveSalary) || 0;
  const remainder = Math.max(0, salaryNum - totalExpenses);

  // 1. Calculate Target for Current Account
  // Note: We use effectiveSettings here
  const allocatedPercent = effectiveSettings.allocationRules.reduce((sum, p) => sum + p.percentage, 0);
  const currentAccountPercent = Math.max(0, 100 - allocatedPercent);
  const currentAccountTarget = remainder * (currentAccountPercent / 100);

  // 2. Calculate ACTUAL Current Account
  // Note: We use effectiveActuals here
  const totalDepositedToPots = Object.values(effectiveActuals).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  const currentAccountActual = Math.max(0, remainder - totalDepositedToPots);
  
  // 3. Payday Logic
  // Note: We pass effectiveSettings.payDay and effectiveSalary
  const { days: daysUntilPayday, targetDate: targetPaydayDate } = calculatePaydayLogic(effectiveSettings.payDay, effectiveSalary);
  
  // 4. Daily Pace
  const rawPace = daysUntilPayday > 0 ? (currentAccountActual / daysUntilPayday) : 0;
  const dailyAllowance = parseFloat(rawPace.toFixed(2));
  const daysLeftLabel = `Next Payday`;

  // Count filled plans using effectiveSettings & effectiveActuals
  const filledPlansCount = effectiveSettings.allocationRules.filter(plan => {
      const val = effectiveActuals[plan.id];
      return val !== undefined && val !== '';
  }).length;

  // Filter Expenses using displayExpensesAll (This correctly hides excluded items)
  let filteredExpenses = displayExpensesAll.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  if (sortMode === 'amount-desc') {
    filteredExpenses.sort((a, b) => b.amount - a.amount);
  } else if (sortMode === 'name') {
    filteredExpenses.sort((a, b) => a.name.localeCompare(b.name));
  }
  
  let finalExpenses = filteredExpenses;
  
  // If "Expenses" slice is clicked, show ALL expenses. If a POT slice is clicked, hide expenses.
  // Note: Since this table only shows expenses, clicking a Savings Pot effectively hides the table content 
  // or we could show nothing. For better UX, let's say clicking 'expenses' shows this table, 
  // and clicking a pot shows NOTHING here (focusing user on the Pot cards).
  
  // Actually, a better UX for the list: 
  // If highlightedSlice is 'expenses', show all expenses.
  // If highlightedSlice is null, show all.
  // If highlightedSlice is a pot ID, show nothing (or maybe filter if we had categories).
  
  if (highlightedSlice && highlightedSlice !== 'expenses') {
     finalExpenses = []; // Hide expenses if focusing on a savings pot
  }

  const fixedExpenses = finalExpenses.filter(e => e.type === 'fixed');
  const variableExpenses = finalExpenses.filter(e => e.type === 'variable');

  // 1. If Loading, show nothing or a spinner (optional)
  if (loading) return <DashboardSkeleton />; // (I kept your Skeleton here as it looks better than null)

  // 2. If User is NOT logged in...
  if (!user) {
    if (showLandingPage) {
       return (
          <LandingPage 
             onGetStarted={() => setShowLandingPage(false)} 
             onDemo={handleDemoLogin} 
             onLogin={() => setShowLandingPage(false)} 
          />
       );
    }
    // Pass the onBack prop here
    return (
      <LoginScreen 
        onLogin={handleLogin} 
        isLoggingIn={isLoggingIn} 
        onBack={() => setShowLandingPage(true)} 
      />
    );
  }

  // --- ADMIN RENDER CHECK ---
  if (user && isAdminMode && user.email === "yaseen.hussain2001@gmail.com") {
    return (
      <AdminDashboard 
        user={user} 
        onExitAdmin={() => setIsAdminMode(false)} 
        // Pass the selector function
        onSelectDemo={(id) => {
           setActiveDemoId(id);
           setIsAdminMode(false);
           showToast(`Entered Test State: ${DEMO_SCENARIOS[id].label}`);
        }}
      />
    );
  }


  // ... inside render ...
  // Calculate Target Logic
  const paceLow = effectiveSettings.dailyPaceTargets?.low || 10;
  const paceHigh = effectiveSettings.dailyPaceTargets?.high || 30;
  
  // Calculate Display Values
  const weeklyAllowance = dailyAllowance * 7;
  const isWeekly = paceView === 'weekly';
  const displayPace = isWeekly ? weeklyAllowance : dailyAllowance;
  
  // Animation Logic (Scale targets if weekly)
  const targetLow = isWeekly ? paceLow * 7 : paceLow;
  const targetHigh = isWeekly ? paceHigh * 7 : paceHigh;
  
  const isLow = displayPace < targetLow && displayPace > 0;
  const isHealthy = displayPace > targetHigh;

  return (
    <div className={`relative min-h-screen pb-24 font-sans transition-colors duration-500 ${isSandbox ? 'bg-slate-50' : ''} print:bg-white print:pb-0`}>
      <style>{`
        @media print {
          @page { margin: 10mm; size: A4 landscape; }
          body { -webkit-print-color-adjust: exact; background-color: white !important; }
        }
        /* Hide scrollbar for clean UI */
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* --- 1. AURORA BACKGROUND (FULL PAGE) --- */}
      {!isSandbox && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          
          {/* UPDATE THIS LINE HERE: */}
          <style>{auroraStyles + springStyles + juiceStyles}</style>
          
          {/* Base Layer (White/Slate) */}
          <div className="absolute inset-0 bg-slate-50"></div>
          
          {/* Top Blobs (Visible immediately) */}
          <div className="absolute top-[300px] left-[-10%] w-[500px] h-[500px] bg-purple-300 rounded-full mix-blend-multiply filter blur-[90px] opacity-60 animate-aurora-1"></div>
          <div className="absolute top-[300px] right-[-10%] w-[500px] h-[500px] bg-cyan-300 rounded-full mix-blend-multiply filter blur-[90px] opacity-60 animate-aurora-2"></div>
          
          {/* Middle Blobs (Visible as you look down) */}
          <div className="absolute top-[60%] left-[20%] w-[600px] h-[600px] bg-pink-300 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 animate-aurora-3"></div>
          
          {/* Bottom Blobs (Anchoring the bottom of the screen) */}
          <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] bg-emerald-300 rounded-full mix-blend-multiply filter blur-[90px] opacity-50 animate-aurora-2"></div>

          {/* >>> INSERT THIS NEW NOISE LAYER <<< */}
          <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" 
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
          </div>
        </div>
      )}

      {/* Sandbox Banner */}
      {isSandbox && (
        <div className="bg-indigo-600 text-white px-4 py-2 text-center text-sm font-bold sticky top-0 z-50 shadow-md flex justify-between items-center animate-in slide-in-from-top-full">
            <span className="flex items-center gap-2"><FlaskConical className="w-4 h-4" /> Sandbox Mode Active - Changes are NOT saved</span>
            <button onClick={toggleSandbox} className="bg-white/20 p-1 rounded hover:bg-white/30 transition"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Admin Demo Banner */}
      {activeDemoId && (
        <div className="bg-slate-900 text-white px-4 py-3 text-center text-sm font-bold sticky top-0 z-[300] shadow-md flex justify-between items-center animate-in slide-in-from-top-full border-b border-white/10">
            <span className="flex items-center gap-2 text-indigo-300">
               <Shield className="w-4 h-4" /> 
               Test Lab: {DEMO_SCENARIOS[activeDemoId].label}
            </span>
            <button onClick={() => setActiveDemoId(null)} className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs transition">
               Exit Test
            </button>
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      <button 
        id="fab-add-expense"
        onClick={() => {
          triggerHaptic();
          setIsAddingExpense(true);
        }}
        className={`fixed bottom-6 right-6 text-white px-6 py-4 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 z-40 print:hidden flex items-center gap-2 font-bold ${isSandbox ? 'bg-indigo-600' : 'bg-slate-900'}`}
      >
        <Plus className="w-5 h-5" /> <span className="hidden sm:inline">Add One-Off Expense</span>
      </button>

      {/* Toast Notification */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}

      {/* MODALS */}
      <AddExpenseModal 
        isOpen={isAddingExpense} 
        onClose={() => setIsAddingExpense(false)}
        onSave={handleAddExpenseSave}
      />

      <ConfigureMonthModal 
         isOpen={showConfigureModal}
         onClose={() => setShowConfigureModal(false)}
         settings={effectiveSettings}
         expenses={effectiveExpenses}
         monthAllocations={monthAllocations} 
         actualSavings={effectiveActuals}
         excludedItems={effectiveExcludedItems}
         onToggleItem={toggleMonthItem}
      />


  {showSettings && (
        <SettingsScreen 
          user={user} 
          currentSettings={effectiveSettings}
          onClose={() => setShowSettings(false)}
          onSaveSettings={saveSettings}
          onResetMonth={resetCurrentMonth}
          isTutorial={isTutorialMode}
          bankTransactions={bankTransactions}
          onExitTutorial={() => {
             setActiveTutorial(null);
             setShowSettings(false);
             setMobileMenuOpen(false);
             setShowHelp(true);
          }}
          // --- ADD THIS LINE ---
          isLegacyMode={isEffectiveLegacyUser} // <--- CHANGED
          currentMonthId={getMonthId(currentDate)}
          // --------------------
        />
      )}

      {showHelp && (
        <HelpModal 
          onClose={() => setShowHelp(false)} 
          onStartTutorial={startTutorial} 
        />
      )}

      {activeTutorial && (
        <TutorialOverlay 
          steps={getTutorialSteps(activeTutorial)}
          currentStep={tutorialStep}
          onNext={handleTutorialNext}
          onPrev={() => setTutorialStep(s => Math.max(0, s - 1))}
          onClose={() => {
            setActiveTutorial(null);
            setIsAddingExpense(false);
            setMobileMenuOpen(false);
            setShowSettings(false); // Close Settings if open
            setShowHelp(true); // Redirect to Help
          }}
        />
      )}

      {showReportSelector && (
        <ReportSelector 
          onClose={() => setShowReportSelector(false)}
          onSelect={handleReportSelection}
        />
      )}
      

      {/* --- 1. PASTE THE BANNER HERE --- */}
      {user?.isAnonymous && (
        <div className="fixed top-0 left-0 right-0 w-full bg-indigo-600 text-white px-4 py-3 shadow-md flex justify-between items-center z-[300] print:hidden animate-in slide-in-from-top">
          <div className="flex items-center gap-3">
             <div className="bg-white/20 p-1.5 rounded-full animate-pulse">
                <FlaskConical className="w-4 h-4 text-white" />
             </div>
             <div>
                <p className="text-xs font-bold opacity-80 uppercase tracking-wider">Demo Mode</p>
                <p className="text-sm font-bold">You are using a temporary account.</p>
             </div>
          </div>
          <button 
            onClick={async () => {
               await signOut(auth);
               setShowLandingPage(true);
            }}
            className="bg-white text-indigo-700 hover:bg-indigo-50 px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm"
          >
            EXIT DEMO
          </button>
        </div>
      )}

      {/* Onboarding Wizard Logic */}
      {!loading && !effectiveOnboardingComplete && user && ( 
        <OnboardingWizard 
          user={user}
          currentSettings={userSettings || {}} 
          bankingData={bankingData} 
          onConnectBank={startBankConnection} 
          onSaveDraft={async (draftSettings) => {
             if (activeDemoId) return; 
             const settingsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'config');
             await setDoc(settingsRef, draftSettings, { merge: true });
             setUserSettings(draftSettings);
          }}
          onComplete={async (newSettings) => {
             if (activeDemoId) {
                showToast("Demo Completed! No data was saved.");
                setActiveDemoId(null); 
                return;
             }

             const settingsRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'config');
             // ADDED MERGE TRUE HERE:
             await setDoc(settingsRef, newSettings, { merge: true });
             setUserSettings(newSettings);
             setOnboardingComplete(true);
             setShowHelp(true); 
          }}
        />
      )}

      {showAnalytics && (
        <AnalyticsDashboard 
          user={user} 
          onClose={() => setShowAnalytics(false)}
          currency={effectiveSettings.currency} // <--- CHANGED
          allocationRules={effectiveSettings.allocationRules} // <--- CHANGED
        />
      )}

{showTransactions && (
        <Transactions 
          user={user} 
          appId={appId} 
          db={db}
          onClose={() => setShowTransactions(false)}
          onConnectBank={startBankConnection}
          currency={effectiveSettings.currency} 
          bankDetails={effectiveSettings.bankDetails} // <--- Added
          additionalBanks={effectiveSettings.additionalBanks}
          expenses={finalExpenses} // <--- Added
        />
      )}

      {showSandboxInfo && (
        <SandboxInfoModal 
            onClose={() => setShowSandboxInfo(false)}
            onConfirm={confirmEnterSandbox}
        />
      )}

      {activeReport === 'month' && (
        <MonthReportView 
          date={currentDate}
          salary={effectiveSalary} 
          expenses={displayExpensesAllRaw} 
          allocations={effectiveAllocations} 
          actuals={effectiveActuals} 
          onClose={() => setActiveReport(null)}
          currency={effectiveSettings.currency} 
          // ADD THIS LINE:
          bankDetails={effectiveSettings.bankDetails} 
        />
      )}

      {activeReport === 'history' && (
        <HistoryReportView 
          data={reportData}
          allocations={effectiveAllocations} 
          onClose={() => setActiveReport(null)}
          currency={effectiveSettings.currency} 
          // ADD THIS LINE:
          bankDetails={effectiveSettings.bankDetails}
        />
      )}


      <DailyPaceModal 
        isOpen={showPaceModal}
        onClose={() => setShowPaceModal(false)}
        currentTargets={{ low: paceLow, high: paceHigh }}
        currency={effectiveSettings.currency}
        onSave={(low, high) => saveSettings({ 
           ...effectiveSettings, 
           dailyPaceTargets: { low, high } 
        })}
      />

      {/* --- 2. PREMIUM HEADER --- */}
      <header className={`pt-8 pb-32 px-6 rounded-b-[3rem] shadow-2xl relative z-10 print:hidden transition-all duration-500 ease-in-out overflow-hidden ${isSandbox ? 'bg-indigo-900' : 'bg-slate-900'}`}>
        
        {/* TEXTURE OVERLAY (The "Nice" Part) */}
        <div className="absolute inset-0 opacity-20 mix-blend-overlay pointer-events-none" 
             style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
        </div>

        {/* GRADIENT BLOBS (Subtle Lighting) */}
        <div className={`absolute top-[-50%] left-[-20%] w-[600px] h-[600px] rounded-full blur-[100px] opacity-40 pointer-events-none ${isSandbox ? 'bg-indigo-500' : 'bg-emerald-900'}`}></div>
        <div className={`absolute top-[-50%] right-[-20%] w-[600px] h-[600px] rounded-full blur-[100px] opacity-40 pointer-events-none ${isSandbox ? 'bg-purple-500' : 'bg-teal-900'}`}></div>

        <div className="max-w-3xl mx-auto flex justify-between items-center mb-6 relative z-10">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-5">
            {/* ICON CHANGE: Replaced Wallet with Landmark, cleaner container */}
            <div className={`p-3.5 rounded-2xl shadow-lg border border-white/10 backdrop-blur-md ${isSandbox ? 'bg-indigo-500/20 text-indigo-200' : 'bg-white/10 text-emerald-100'}`}>
              {isSandbox ? <FlaskConical className="w-6 h-6" /> : <Landmark className="w-6 h-6" />}
            </div>
            
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white leading-none mb-1">
                {effectiveSettings.displayName || (user.displayName ? user.displayName.split(' ')[0] : 'Guest')}
              </h1>
              <div className="flex items-center gap-2">
                 <div className={`w-1.5 h-1.5 rounded-full ${isSandbox ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400'}`}></div>
                 <p className={`text-xs font-bold tracking-wide uppercase opacity-70 ${isSandbox ? 'text-indigo-200' : 'text-slate-300'}`}>
                   {isSandbox ? 'Simulation Mode' : 'Financial Dashboard'}
                 </p>
              </div>
            </div>
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden md:flex gap-3">
             {/* Admin Button */}
            {user.email === "yaseen.hussain2001@gmail.com" && (
               <button 
                 onClick={() => setIsAdminMode(true)} 
                 className="p-3 rounded-xl bg-indigo-500 text-white hover:bg-indigo-400 transition shadow-lg shadow-indigo-500/20 border border-white/10 group"
                 title="Admin Panel"
               >
                 <Shield className="w-5 h-5 group-hover:scale-110 transition" />
               </button>
            )}

            
             <button id="btn-sandbox" onClick={toggleSandbox} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white/70 hover:text-white backdrop-blur-md" title="Sandbox Mode">
              <FlaskConical className={`w-5 h-5`} />
            </button>
            <button id="btn-transactions" onClick={() => setShowTransactions(true)} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white/70 hover:text-white backdrop-blur-md" title="Transactions">
              <CreditCard className={`w-5 h-5`} />
            </button>
            <button id="btn-analytics" onClick={() => setShowAnalytics(true)} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white/70 hover:text-white backdrop-blur-md" title="Trends">
              <BarChart3 className={`w-5 h-5`} />
            </button>
            <button onClick={() => setShowReportSelector(true)} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white/70 hover:text-white backdrop-blur-md" title="Reports">
              <FileText className={`w-5 h-5`} />
            </button>
            <button id="btn-settings" onClick={() => setShowSettings(true)} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white/70 hover:text-white backdrop-blur-md">
              <Settings className="w-5 h-5" />
            </button>
            <button onClick={() => setShowHelp(true)} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition border border-white/5 text-white/70 hover:text-white backdrop-blur-md">
              <HelpCircle className="w-5 h-5" />
            </button>
            <button onClick={handleLogout} className="p-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-200 hover:text-white transition border border-white/5 backdrop-blur-md">
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          {/* MOBILE MENU TRIGGER */}
          <button 
            onClick={() => {
              triggerHaptic();
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className="md:hidden p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition active:scale-95 border border-white/5"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </header>

      {/* MAIN CONTENT (BENTO GRID) */}
      <div className="px-4 -mt-24 max-w-5xl mx-auto pb-12 relative z-10 print:mt-0 print:px-0">
        
        {/* Month Selector Pill (Sticky) */}
        <div className={`sticky top-6 z-50 mx-auto max-w-[280px] mb-8 print:hidden relative transition-all duration-500 ease-in-out transform ${showMonthNav ? 'translate-y-0 opacity-100' : '-translate-y-16 opacity-0 pointer-events-none'}`}>
          
          {/* Main Pill Controls*/}
          <div className="flex items-center justify-between bg-white backdrop-blur-xl p-1.5 rounded-full shadow-2xl border border-white/40 ring-1 ring-white/60 transition-all duration-300">
            <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-100 rounded-full transition text-slate-500">
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            {/* Clickable Label to toggle Menu*/}
            <button 
              onClick={() => {
                setPickerYear(currentDate.getFullYear()); // Sync year when opening
                setShowDatePicker(!showDatePicker);
              }}
              className="font-bold text-sm text-slate-800 uppercase tracking-wider px-4 py-1.5 hover:bg-slate-100 rounded-xl transition"
            >
              {MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}
            </button>
            
            <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-100 rounded-full transition text-slate-500">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* THE POPUP MENU */}
          {showDatePicker && (
             <>
               {/* Invisible Backdrop to close when clicking outside */}
               <div className="fixed inset-0 z-40" onClick={() => setShowDatePicker(false)}></div>
               
               {/* The Menu Card */}
               <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-64 bg-white rounded-3xl shadow-2xl border border-slate-100 p-4 z-50 animate-in zoom-in-95 origin-top">
                  
                  {/* Year Selector */}
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-50">
                     <button onClick={() => setPickerYear(y => y - 1)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-600"><ChevronLeft className="w-4 h-4" /></button>
                     <span className="font-bold text-lg text-slate-800">{pickerYear}</span>
                     <button onClick={() => setPickerYear(y => y + 1)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-600"><ChevronRight className="w-4 h-4" /></button>
                  </div>

                  {/* Month Grid */}
                  <div className="grid grid-cols-3 gap-2">
                     {MONTH_NAMES.map((m, i) => {
                        const isCurrent = currentDate.getMonth() === i && currentDate.getFullYear() === pickerYear;
                        return (
                          <button 
                             key={m} 
                             onClick={() => jumpToDate(i)}
                             className={`py-2 rounded-xl text-xs font-bold transition ${isCurrent ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
                          >
                             {m}
                          </button>
                        );
                     })}
                  </div>
               </div>
             </>
          )}
        </div>

        {/* --- BENTO GRID LAYOUT --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          
          {/* TILE 1: THE COCKPIT (Salary + Wheel) - Spans 2 Columns */}
          <TiltCard className="md:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200/60 relative overflow-hidden group">
             {/* Subtle background mesh for the "Cockpit" feel */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-16 -mt-16 group-hover:bg-emerald-50/50 transition duration-700"></div>
             
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between h-full gap-8">
              {/* Left: Salary Input */}
              <div className="w-full md:w-1/2 space-y-2">
                  <div className="flex items-center gap-2 mb-4">
                  <div className="bg-slate-900 text-white p-2 rounded-xl"><Wallet className="w-4 h-4" /></div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Income</span>
                  </div>
                  
                  {/* NEW FLEX WRAPPER FOR INPUT + BUTTON */}
                  <div className="relative flex flex-row md:flex-col items-center md:items-start gap-2 sm:gap-4 md:gap-3 w-full">
                      <div className="relative flex-1 md:w-full min-w-0">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-2xl sm:text-3xl font-medium text-slate-300">
                            {effectiveSettings.currency === 'GBP' ? '£' : effectiveSettings.currency === 'USD' ? '$' : '€'}
                        </span>
                        <input 
                            type="text" 
                            value={formatNumberWithCommas(effectiveSalary)} 
                            onChange={(e) => {
                                const rawVal = e.target.value.replace(/,/g, '');
                                if (!isNaN(rawVal)) updateSalary(rawVal);
                            }}
                            onBlur={(e) => {
                                const finalVal = safeCalculate(e.target.value.replace(/,/g, ''));
                                updateSalary(finalVal);
                                if (!isSandbox && finalVal) logSystemEvent(`Salary Updated: ${finalVal}`, 'action');
                            }}
                            placeholder="0.00"
                            className="w-full min-w-0 bg-transparent border-none text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-800 placeholder-slate-200 outline-none pl-6 sm:pl-8 pr-2 sm:pr-4 tracking-tight truncate"
                        />
                      </div>
                      
                      {/* THE RECTANGULAR MAGIC BUTTON */}
                      <button 
                        onClick={handleFindSalary}
                        disabled={isFindingSalary || isSandbox}
                        title="Auto-detect from bank"
                        className="flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100 hover:border-indigo-200 rounded-xl transition-all active:scale-95 shadow-sm group shrink-0 disabled:opacity-50 disabled:cursor-not-allowed w-auto"
                      >
                        {isFindingSalary ? (
                           <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                        ) : (
                           <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:scale-110 transition-transform" />
                        )}
                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">
                            {isFindingSalary ? 'Syncing...' : 'Auto-Find'}
                        </span>
                      </button>
                  </div>
                  
                  <p className="text-sm text-slate-400 font-medium pl-1 md:mt-1">
                    Tap to edit manually or Auto-Find
                  </p>
              </div>

               {/* Right: The Wheel */}
               <div className="w-full md:w-1/2 flex justify-center scale-110">
                 {parseFloat(effectiveSalary) > 0 ? (
                    <BudgetWheel 
                      salary={effectiveSalary}
                      expenses={displayExpensesAllRaw}
                      allocations={effectiveAllocations}
                      currency={effectiveSettings.currency}
                      activeSlice={highlightedSlice}
                      onSliceClick={setHighlightedSlice}
                      bankColor={effectiveSettings.bankDetails?.color}
                    />
                 ) : (
                   <div className="h-48 flex items-center justify-center text-slate-300 font-bold border-2 border-dashed border-slate-100 rounded-full w-48 aspect-square">
                     No Budget Set
                   </div>
                 )}
               </div>
             </div>
          </TiltCard>

          {/* TILE 2 & 3: STATS STACK - Spans 1 Column */}
          <div className="flex flex-col gap-5">
             
             {/* Stat 1: Total Spent & Remaining (UPDATED) */}
             <div className="flex-1 bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-200/60 flex flex-col justify-center relative overflow-hidden group">
                {/* Subtle Background Blob */}
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-8 -mb-8 group-hover:scale-110 transition duration-500"></div>
                
                <div className="relative z-10 grid grid-cols-2 gap-2 border-slate-100">
                  {/* Left: Total Bills */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="p-1.5 bg-rose-100 text-rose-600 rounded-lg"><TrendingDown className="w-3 h-3" /></div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bills</span>
                    </div>
                    <span className="text-xl md:text-2xl font-black text-slate-800 tracking-tight block">
                      -<RollingNumber value={totalExpenses} currency={effectiveSettings.currency} />
                    </span>
                  </div>

                  {/* Right: Left from Salary */}
                  <div className="text-right border-l border-slate-100 pl-4">
                    <div className="flex items-center justify-end gap-1.5 mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Left</span>
                      <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg"><TrendingUp className="w-3 h-3" /></div>
                    </div>
                    <span className="text-xl md:text-2xl font-black text-emerald-500 tracking-tight block">
                      <RollingNumber value={salaryNum - totalExpenses} currency={effectiveSettings.currency} />
                    </span>
                  </div>
                </div>
             </div>

             {/* Stat 2: Days Left */}
             <div className="flex-1 bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200/60 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-8 -mb-8 group-hover:scale-110 transition duration-500"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Calendar className="w-4 h-4" /></div>
                    <span className="text-xs font-bold text-slate-400 uppercase">{daysLeftLabel}</span>
                  </div>
                  <div className="flex items-baseline">
                     <span className="text-3xl font-bold text-slate-800 tracking-tight">
                       {daysUntilPayday}
                     </span>
                     <span className="text-xs text-slate-400 ml-1 font-bold lowercase">
                       days
                     </span>
                  </div>
                  {/* Displays the actual date, e.g. "until 28 Jan" */}
                  <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                     until {targetPaydayDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
             </div>
             
             {/* --- PASTE THIS NEW WIDGET BELOW --- */}
             {/* Stat 3: Daily/Weekly Pace Widget (SWIPEABLE + 2 DECIMALS) */}
             <div 
                // SWIPE HANDLERS START
                onTouchStart={(e) => {
                  setTouchEnd(null); 
                  setTouchStart(e.targetTouches[0].clientX);
                }}
                onTouchMove={(e) => setTouchEnd(e.targetTouches[0].clientX)}
                onTouchEnd={() => {
                  if (!touchStart || !touchEnd) return;
                  const distance = touchStart - touchEnd;
                  const isLeftSwipe = distance > 50;
                  const isRightSwipe = distance < -50;
                  
                  if (isLeftSwipe) {
                     setPaceView('weekly');
                     if (window.navigator.vibrate) window.navigator.vibrate(10);
                  }
                  if (isRightSwipe) {
                     setPaceView('daily');
                     if (window.navigator.vibrate) window.navigator.vibrate(10);
                  }
                }}
                // SWIPE HANDLERS END
                className={`flex-1 p-6 rounded-[2.5rem] shadow-sm border flex flex-col justify-center text-center relative overflow-hidden group transition-all duration-500 cursor-grab active:cursor-grabbing
                ${isLow ? 'bg-rose-50 border-rose-200 animate-throb' : 
                  isHealthy ? 'bg-emerald-50 border-emerald-200 animate-breathe' : 
                  'bg-indigo-50 border-indigo-100'}`}
             >
                {/* Decorative Top Bar */}
                <div className={`absolute top-0 left-0 w-full h-1.5 ${isLow ? 'bg-rose-400' : isHealthy ? 'bg-emerald-400' : 'bg-indigo-200/50'}`}></div>
                
                {/* Settings Icon (Top Right) */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent swipe when clicking settings
                    setShowPaceModal(true);
                  }}
                  className={`absolute top-3 right-3 p-1.5 rounded-full transition hover:bg-black/5 ${isLow ? 'text-rose-400' : isHealthy ? 'text-emerald-500' : 'text-indigo-300'}`}
                >
                   <Settings className="w-3.5 h-3.5" />
                </button>

                {/* Main Label */}
                <div className="flex items-center justify-center gap-2 mb-1">
                   {/* Left Arrow Hint (Only visible on Weekly) */}
                   <ChevronLeft className={`w-3 h-3 transition-opacity ${isWeekly ? 'opacity-30' : 'opacity-0'}`} />
                   
                   <span className={`text-[10px] font-bold uppercase tracking-widest ${isLow ? 'text-rose-600' : isHealthy ? 'text-emerald-600' : 'text-indigo-400'}`}>
                      {isWeekly ? 'Weekly Pace' : 'Daily Pace'}
                   </span>

                   {/* Right Arrow Hint (Only visible on Daily) */}
                   <ChevronRight className={`w-3 h-3 transition-opacity ${!isWeekly ? 'opacity-30' : 'opacity-0'}`} />
                </div>
                
                {/* Rolling Number Display (UPDATED DECIMALS) */}
                <div className="flex items-baseline justify-center gap-1 min-h-[40px]">
                   <span className={`text-3xl font-black tracking-tight ${isLow ? 'text-rose-700' : isHealthy ? 'text-emerald-700' : 'text-indigo-700'}`}>
                     <RollingNumber 
                        value={displayPace} 
                        currency={effectiveSettings.currency} 
                        decimals={2}  // <--- CHANGED TO 2 DECIMAL PLACES
                     />
                   </span>
                </div>
                
                <p className={`text-[10px] mt-2 font-medium opacity-80 px-2 min-h-[30px] ${isLow ? 'text-rose-600' : isHealthy ? 'text-emerald-600' : 'text-indigo-400'}`}>
                   {isLow ? 'Running Low! Slow down.' : isHealthy ? 'Healthy budget. Doing great!' : 'Safe spend limit.'}
                </p>

                {/* Pagination Dots (Bottom) */}
                <div className="flex justify-center gap-1.5 mt-3">
                   <button 
                     onClick={() => setPaceView('daily')}
                     className={`w-2 h-2 rounded-full transition-all ${!isWeekly ? (isLow ? 'bg-rose-400' : isHealthy ? 'bg-emerald-500' : 'bg-indigo-400') : 'bg-black/10 hover:bg-black/20'}`}
                   />
                   <button 
                     onClick={() => setPaceView('weekly')}
                     className={`w-2 h-2 rounded-full transition-all ${isWeekly ? (isLow ? 'bg-rose-400' : isHealthy ? 'bg-emerald-500' : 'bg-indigo-400') : 'bg-black/10 hover:bg-black/20'}`}
                   />
                </div>
             </div>
             {/* ----------------------------------- */}
          </div>
        </div>

        

        {/* TILE 3: ALLOCATIONS STRIP (UNIFIED GRID) */}
        {salaryNum > 0 && (
          <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-200/60 mb-6 animate-in slide-in-from-bottom-4">
             
             {/* 1. Header Row (Updated with Help) */}
             <div className="flex items-center justify-between mb-6 relative z-30">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-amber-100 text-amber-600 rounded-xl"><Target className="w-4 h-4" /></div>
                   <div>
                      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Your Money Map</h3>
                      {effectiveAllocations.length > 0 && (
                         <p className="text-xs font-medium text-slate-500 mt-0.5">
                            {effectiveAllocations.filter(p => effectivePotTransfers[p.id]).length} of {effectiveAllocations.length} pots transferred
                         </p>
                      )}
                   </div>
                </div>


                
                {/* Help Icon Wrapper */}
                <div className="relative">
                   <button 
                     onClick={() => setShowMoneyMapTooltip(!showMoneyMapTooltip)}
                     className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-indigo-500 transition"
                   >
                     <HelpCircle className="w-5 h-5" />
                   </button>

                   {/* The Tooltip Popup */}
                   {showMoneyMapTooltip && (
                      <>
                        <div className="fixed inset-0 z-40 cursor-default" onClick={() => setShowMoneyMapTooltip(false)}></div>
                        <div className="absolute right-0 top-full mt-2 w-64 bg-slate-800 text-white text-xs rounded-2xl p-4 shadow-2xl z-50 animate-in fade-in zoom-in-95 origin-top-right">
                           <div className="absolute -top-1.5 right-3 w-3 h-3 bg-slate-800 rotate-45"></div>
                           
                           <h4 className="font-bold text-sm mb-2 text-white">What is this?</h4>
                           <p className="text-slate-300 leading-relaxed mb-3">
                              This map lets you decide what to do with your remaining money once bills are paid.
                           </p>
                           
                           <button 
                             onClick={() => {
                               setShowMoneyMapTooltip(false);
                               setShowHelp(true); // Open the main Help Modal
                             }}
                             className="w-full bg-white text-slate-900 py-2 rounded-lg font-bold hover:bg-indigo-50 transition"
                           >
                             Learn More
                           </button>
                        </div>
                      </>
                   )}
                </div>
             </div>

             {/* 2. UNIFIED MONEY GRID (With Isolation Logic) */}
             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                
                {/* A. MASTER CARD: CURRENT ACCOUNT */}
                {/* Logic: Show if NO slice selected OR if 'current_account' is selected. Hide if a Pot or Expenses are selected. */}
                {(!highlightedSlice || highlightedSlice === 'current_account') && (
                  <div 
                     className={`col-span-1 sm:col-span-2 md:col-span-3 relative overflow-hidden rounded-[2.5rem] p-6 text-white shadow-xl transition-all duration-500 group animate-in zoom-in-95
                        ${highlightedSlice === 'current_account' ? 'ring-4 ring-offset-2 ring-slate-200 scale-[1.02]' : ''}`}
                     style={{ backgroundColor: userSettings.bankDetails?.color || '#1e293b' }}
                  >
                     {/* Background Decoration */}
                     {/* CHANGED: effectiveSettings.bankDetails */}
                     {effectiveSettings.bankDetails?.logo && (
                        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12 group-hover:rotate-6 group-hover:scale-110 transition duration-700">
                           <img src={effectiveSettings.bankDetails.logo} className="w-56 h-56 object-contain invert" />
                        </div>
                     )}

                     <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                        {/* Left: Identity */}
                        <div className="flex items-center gap-4 w-full md:w-auto">
                           <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md shadow-inner border border-white/10 shrink-0">
                              {/* CHANGED: effectiveSettings.bankDetails */}
                              {effectiveSettings.bankDetails?.logo ? (
                                 <img src={effectiveSettings.bankDetails.logo} className="w-8 h-8 object-contain rounded-full bg-white p-0.5" />
                              ) : (
                                 <Wallet className="w-8 h-8 text-white" />
                              )}
                           </div>
                           <div>
                              <h3 className="text-xl font-bold leading-tight">Keep in {effectiveSettings.bankDetails?.name || 'Current Account'}</h3>
                              <div className="flex items-center gap-2 text-sm font-medium opacity-70">
                                 <span>Do not transfer</span>
                                 <span className="w-1 h-1 bg-white rounded-full"></span>
                                 <span>{currentAccountPercent.toFixed(0)}% Allocation</span>
                              </div>
                           </div>
                        </div>

                        {/* Right: Stats (Target vs Actual) */}
                        <div className="flex items-center gap-2 md:gap-6 w-full md:w-auto justify-between md:justify-end">
                           <div className="opacity-80 text-right">
                              <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5">Target</p>
                              <p className="text-xl font-bold">{formatCurrency(currentAccountTarget, effectiveSettings.currency)}</p>
                           </div>
                           <div className="w-px h-10 bg-white/20"></div>
                           <div className="bg-black/20 px-5 py-3 rounded-2xl border border-white/5 backdrop-blur-sm shadow-lg text-right">
                              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1 text-emerald-200">Actual</p>
                              <p className="text-3xl font-black tracking-tight text-white">{formatCurrency(currentAccountActual, effectiveSettings.currency)}</p>
                           </div>
                        </div>
                     </div>
                  </div>
                )}

                {/* B. REGULAR SAVINGS POTS */}
                {/* Logic: Filter the list based on highlightedSlice */}
                {effectiveAllocations
                  .filter(plan => !highlightedSlice || highlightedSlice === plan.id)
                  .map(plan => {
                    const target = remainder * (plan.percentage / 100);
                    const isLastToFill = (displayAllocations.length - filledPlansCount === 1);
                    
                    return (
                      <div key={plan.id} className="animate-in zoom-in-95 duration-300">
                        <AllocationCard 
                          title={plan.name} 
                          targetAmount={target}
                          actualAmount={effectiveActuals[plan.id]}
                          percentage={plan.percentage}
                          hexColor={plan.hex || '#10b981'} 
                          currency={effectiveSettings.currency}
                          onUpdateActual={(val) => updateActualSavings(plan.id, val)}
                          showRemainderButton={isLastToFill}
                          onFillRemainder={() => fillRemainder(plan.id)}
                          isTransferred={!!effectivePotTransfers[plan.id]}
                          onToggleTransferred={() => togglePotTransferred(plan.id)}
                        />
                      </div>
                  );
                })}

                {/* C. EMPTY STATE BUTTON (If no pots exist) */}
                {effectiveAllocations.length === 0 && (
                   <button 
                     onClick={() => setShowSettings(true)}
                     className="col-span-1 sm:col-span-2 min-h-[160px] flex flex-col items-center justify-center gap-3 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-slate-400 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-500 transition-all group bg-slate-50/50"
                   >
                      <div className="bg-white group-hover:bg-indigo-100 p-4 rounded-full shadow-sm transition-colors duration-300">
                         <Plus className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      </div>
                      <span className="font-bold text-sm">Create your first Pot</span>
                   </button>
                )}
             </div>
          </div>
        )}

        {/* TILE 4: EXPENSES LIST (The Wide Rectangle) */}
        <SpotlightCard className="overflow-hidden min-h-[400px]">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-white/50 backdrop-blur-sm sticky top-0 z-20">
             <div className="flex items-center gap-3 w-full md:w-auto">
               <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-lg shadow-slate-200"><TrendingUp className="w-5 h-5" /></div>
               <h3 className="font-bold text-slate-800 text-lg">Expenses</h3>
             </div>
             
             {/* Search & Actions */}
             <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition" />
                  <input 
                    type="text" 
                    placeholder="Find a bill..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-2xl border border-transparent focus:bg-white focus:border-emerald-100 focus:ring-4 focus:ring-emerald-500/10 text-sm font-medium transition outline-none"
                  />
                </div>
                <button onClick={() => setShowConfigureModal(true)} className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-3 rounded-2xl transition border border-transparent hover:border-slate-200" title="Configure Bills">
                   <Settings className="w-5 h-5" />
                </button>
                <button onClick={toggleSort} className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-3 rounded-2xl transition border border-transparent hover:border-slate-200"><ArrowUpDown className="w-5 h-5" /></button>
                <button onClick={copyFromPreviousMonth} className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-3 rounded-2xl transition border border-transparent hover:border-slate-200" title="Copy Previous"><Copy className="w-5 h-5" /></button>
             </div>
          </div>

          <div className="divide-y divide-slate-50">
             {/* --- NEW: CATEGORIZATION & COLLAPSIBLE LOGIC --- */}
             {(() => {
                // 1. Separate the expenses
                const fixed = finalExpenses.filter(e => e.type === 'fixed');
                const variable = finalExpenses.filter(e => e.type === 'variable');
                const cards = finalExpenses.filter(e => e.type === 'credit_card');
                const mortgages = finalExpenses.filter(e => e.type === 'mortgage');

                // 2. Define Groups
                const groups = [
                  { id: 'mort', title: 'Mortgages', items: mortgages, defaultOpen: true },
                  { id: 'fix', title: 'Fixed Bills', items: fixed, defaultOpen: true },
                  { id: 'var', title: 'One-Off Expenses', items: variable, defaultOpen: true },
                  { id: 'cc',  title: 'Credit Cards', items: cards, defaultOpen: true } 
                ];
                
                // 3. Render Groups
                return groups.map(group => (
                  group.items.length > 0 && (
                    <CollapsibleSection key={group.id} title={group.title} count={group.items.length} defaultOpen={group.defaultOpen}>
                       {group.items.map((expense) => {
                          const Icon = getExpenseIcon(expense.name);
                          const isEditing = editingExpenseId === expense.id;
                          
                          return (
                            <VacuumItem key={expense.id} onRemove={() => removeExpense(expense.id)}>
                              {(handleVacuum) => (
                                <SwipeableExpenseRow 
                                   isMobile={isMobile}
                                   onEdit={() => { triggerHaptic(); setEditingExpenseId(expense.id); }}
                                   onDelete={handleVacuum}
                                >
                                  <div className="p-3 sm:p-4 sm:px-6 flex justify-between items-center group hover:bg-slate-50/80 transition-all duration-200 gap-2 sm:gap-4">
                                    
                                    {/* ✅ LEFT SIDE */}
                                    <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                                      
                                      {/* ✅ CHECKBOX */}
                                      {expense.linkedMerchant ? (
                                          <div className={`shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center ${expense.paid ? 'bg-emerald-100 text-emerald-500' : 'bg-slate-100 text-slate-400'}`}>
                                              {expense.paid ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-spin-slow" />}
                                          </div>
                                      ) : (
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              toggleExpensePaid(expense.id);
                                            }}
                                            className={`shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded-md border-2 flex items-center justify-center transition-all ${expense.paid ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm' : 'border-slate-300 bg-slate-50 hover:border-emerald-400'}`}
                                          >
                                            {expense.paid && <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />}
                                          </button>
                                      )}

                                      {/* ✅ ICON */}
                                      <div className={`shrink-0 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-slate-50 text-slate-400 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center border border-slate-100 shadow-sm group-hover:scale-110 transition duration-300 ${expense.paid ? 'opacity-40 grayscale' : ''}`}>
                                         {expense.logo ? (
                                           <img src={expense.logo} alt={expense.name} className="w-full h-full object-contain mix-blend-multiply" />
                                         ) : (
                                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                                         )}
                                      </div>
                                      
                                      <div className={`flex-1 min-w-0 transition-opacity duration-300 ${expense.paid ? 'opacity-40' : 'opacity-100'}`}>
                                        {isEditing ? (
                                          <input 
                                            autoFocus
                                            type="text"
                                            defaultValue={expense.name}
                                            className="font-medium text-slate-800 w-full bg-white border border-emerald-200 rounded px-2 py-1 outline-none ring-2 ring-emerald-100 text-sm sm:text-base"
                                            onBlur={(e) => updateExpenseName(expense.id, e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && setEditingExpenseId(null)}
                                          />
                                          ) : (
                                            <div className="flex items-center gap-2">
                                                <p className={`font-bold text-slate-700 truncate text-sm sm:text-base transition-all ${expense.paid ? 'line-through decoration-slate-500 decoration-2' : ''}`}>{expense.name}</p>
                                            </div>
                                          )}
                                        <p className="text-[10px] sm:text-xs text-slate-400 flex items-center gap-1 truncate mt-0.5">
                                           <span className={`shrink-0 w-1.5 h-1.5 rounded-full ${expense.type === 'fixed' ? 'bg-indigo-400' : expense.type === 'credit_card' ? 'bg-purple-400' : expense.type === 'mortgage' ? 'bg-blue-500' : 'bg-emerald-400'}`}></span>
                                           <span className="truncate capitalize">{expense.type.replace('_', ' ')}</span>
                                           
                                           {/* UPDATED BADGE */}
                                           {expense.linkedMerchants?.length > 0 && (
                                          <div className="text-[9px] text-slate-400 pr-2 sm:pr-3 text-right">
                                              {expense.paid ? (
                                                  <span className="text-emerald-500 font-bold">Paid: {expense.paidDate}</span>
                                              ) : (
                                                  <span className="flex items-center gap-1 opacity-70"><RefreshCw className="w-2.5 h-2.5 animate-spin-slow" /> Awaiting Sync</span>
                                              )}
                                          </div>
                                      )}
                                        </p>
                                      </div>
                                    </div>
                                    
                                    {/* ✅ RIGHT SIDE */}
                                    <div className="flex flex-col items-end gap-1 shrink-0">
                                      <div className="flex items-center gap-1 sm:gap-2">
                                        {isEditing ? (
                                          <div className="flex items-center gap-1">
                                            <input 
                                              autoFocus
                                              type="text"
                                              defaultValue={expense.amount}
                                              onBlur={(e) => updateExpenseAmount(expense.id, safeCalculate(e.target.value))}
                                              onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                   updateExpenseAmount(expense.id, safeCalculate(e.currentTarget.value));
                                                   setEditingExpenseId(null);
                                                }
                                              }}
                                              className="w-20 sm:w-24 p-1.5 sm:p-2 border border-emerald-200 rounded-lg bg-white text-right font-bold text-slate-800 ring-2 ring-emerald-100 outline-none text-sm sm:text-base"
                                            />
                                          </div>
                                        ) : (
                                          <button 
                                            onClick={() => { triggerHaptic(); setEditingExpenseId(expense.id); }}
                                            className={`flex items-center gap-1 sm:gap-2 hover:bg-white px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl transition ${expense.amount === 0 ? 'bg-orange-50 ring-1 ring-orange-200 text-orange-600' : 'text-slate-700'} ${expense.paid && !expense.linkedMerchant ? 'line-through decoration-slate-500 decoration-2 opacity-40' : ''} print:hover:bg-transparent print:p-0 print:ring-0`}
                                          >
                                            {expense.amount === 0 ? (
                                              <span className="text-xs sm:text-sm font-bold flex items-center gap-1">
                                                Set <span className="hidden sm:inline">Amount</span> <Edit2 className="w-3 h-3" />
                                              </span>
                                            ) : (
                                              <span className={`font-bold text-base sm:text-lg ${expense.linkedMerchant && expense.paid ? 'text-emerald-600' : ''}`}>{formatCurrency(expense.amount, effectiveSettings.currency)}</span>
                                            )}
                                          </button>
                                        )}
                                        
                                        {isEditing ? (
                                           <button onClick={() => setEditingExpenseId(null)} className="bg-emerald-500 text-white p-1.5 sm:p-2 rounded-full hover:bg-emerald-600 transition shadow-lg shadow-emerald-200">
                                             <Check className="w-3 h-3 sm:w-4 sm:h-4" />
                                           </button>
                                        ) : (
                                          <button onClick={handleVacuum} className="text-slate-300 hover:text-red-500 transition p-1.5 sm:p-2 rounded-xl hover:bg-red-50 opacity-0 group-hover:opacity-100 print:hidden hidden md:block">
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        )}
                                      </div>
                                      
                                      {/* LINKED STATUS TEXT */}
                                      {expense.linkedMerchant && (
                                          <div className="text-[9px] text-slate-400 pr-2 sm:pr-3 text-right">
                                              {expense.paid ? (
                                                  <span className="text-emerald-500 font-bold">Paid: {expense.paidDate}</span>
                                              ) : (
                                                  <span className="flex items-center gap-1 opacity-70"><RefreshCw className="w-2.5 h-2.5 animate-spin-slow" /> Awaiting Sync</span>
                                              )}
                                          </div>
                                      )}
                                    </div>
                                  </div>
                                </SwipeableExpenseRow>
                              )}
                            </VacuumItem>
                          );
                       })}
                    </CollapsibleSection>
                  )
                ));
             })()}
             
             {expenses.length === 0 && (
              <div className="py-20 text-center flex flex-col items-center justify-center">
                <div className="relative mb-6">
                   <div className="absolute inset-0 bg-emerald-100 rounded-full blur-xl opacity-50 animate-pulse"></div>
                   <div className="relative bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                      <ShoppingCart className="w-10 h-10 text-emerald-200" />
                   </div>
                   <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-1.5 rounded-full border-4 border-white shadow-sm">
                      <Plus className="w-4 h-4" />
                   </div>
                </div>
                <h3 className="text-slate-800 font-bold text-lg mb-1">A fresh start!</h3>
                <p className="text-slate-400 text-sm max-w-[200px] leading-relaxed mx-auto">
                  No expenses for this month yet. Tap the button below to add your first bill.
                </p>
              </div>
            )}
          </div>
          
           {/* Footer Summary */}
           <div className="p-6 bg-slate-50/50 text-right border-t border-slate-100">
             <span className="text-sm font-medium text-slate-500 mr-3">Total Outgoings:</span>
             <span className="text-xl font-bold text-slate-800 tracking-tight">{formatCurrency(totalExpenses, effectiveSettings.currency)}</span>
          </div>
        </SpotlightCard>
        
        {/* Creator Footer (Boxed) */}
        <div className="py-12 flex justify-center print:hidden relative z-10">
           <div className="bg-white/60 backdrop-blur-md px-6 py-3 rounded-2xl shadow-sm border border-white/50 text-center">
              <p className="text-slate-500 text-xs font-medium">
                 Designed & Built by <span className="text-slate-800 font-bold">Yaseen Hussain</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 font-bold tracking-wide uppercase opacity-70">
                 © {new Date().getFullYear()} Budget Planner
              </p>
           </div>
        </div>

      </div>

      {/* --- MOBILE MENU OVERLAY --- */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in" onClick={() => setMobileMenuOpen(false)} />
            
            <div className="absolute top-20 right-6 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 grid grid-cols-2 gap-2 animate-in slide-in-from-top-4 fade-in">
                {/* --- PASTE HERE: ADMIN BUTTON (MOBILE) --- */}
                {user.email === "yaseen.hussain2001@gmail.com" && (
                    <button 
                      onClick={() => { setMobileMenuOpen(false); setIsAdminMode(true); }}
                      className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-indigo-50 hover:scale-95 transition"
                    >
                      <Shield className="w-6 h-6 text-indigo-600" />
                      <span className="text-xs font-bold text-indigo-600">Admin</span>
                    </button>
                )}
                {[
                  { id: 'btn-sandbox-mobile', label: 'Sandbox', icon: FlaskConical, action: toggleSandbox, color: 'text-purple-600', bg: 'bg-purple-50' },
                  { id: 'btn-transactions-mobile', label: 'Transactions', icon: CreditCard, action: () => setShowTransactions(true), color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { id: 'btn-analytics-mobile', label: 'Analytics', icon: BarChart3, action: () => setShowAnalytics(true), color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Reports', icon: FileText, action: () => setShowReportSelector(true), color: 'text-blue-600', bg: 'bg-blue-50' },
                  { id: 'btn-settings-mobile', label: 'Settings', icon: Settings, action: () => setShowSettings(true), color: 'text-slate-600', bg: 'bg-slate-100' },
                  { label: 'Help', icon: HelpCircle, action: () => setShowHelp(true), color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Logout', icon: LogOut, action: handleLogout, color: 'text-red-600', bg: 'bg-red-50' },
                ].map((item, i) => (
                  <button 
                    key={i}
                    id={item.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      item.action();
                    }}
                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl hover:scale-95 transition ${item.bg}`}
                  >
                    <item.icon className={`w-6 h-6 ${item.color}`} />
                    <span className={`text-xs font-bold ${item.color}`}>{item.label}</span>
                  </button>
                ))}
            </div>
        </div>
      )}
    </div>
  );
}