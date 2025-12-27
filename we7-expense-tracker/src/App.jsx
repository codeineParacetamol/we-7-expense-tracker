import React, { useState, useEffect, useMemo } from 'react';
import { Trash2, Plus, TrendingDown, TrendingUp, Users, DollarSign, Activity, AlertTriangle, WifiOff, RotateCcw, RefreshCw, X, LogOut, Shield, CheckCircle, Clock, Download, Home, List } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithCustomToken, 
 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  deleteDoc, 
  updateDoc,
  doc, 
  serverTimestamp 
} from 'firebase/firestore';

// --- FIREBASE SETUP ---
// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID
// };
const firebaseConfig = {
  apiKey: "AIzaSyD8GhAvVZKaAjHotTJX4ELtFojLGQaENgk",
  authDomain: "we7-expense-tracker.firebaseapp.com",
  projectId: "we7-expense-tracker",
  storageBucket: "we7-expense-tracker.firebasestorage.app",
  messagingSenderId: "700792484630",
  appId: "1:700792484630:web:aeddd38512a8257d859637",
  measurementId: "G-T6MP7F1LGK"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, 'we-7');

// --- CONSTANTS & CONFIG ---
const ALLOWED_EMAILS = [
  'adl.slme22@gmail.com',
  'battlogic.nafas@gmail.com',
  'sabithmohamed22@gmail.com',
  'ahmadhatheek@gmail.com',
  'amdinshaf@gmail.com',
  'dffafra@gmail.com'
];

const FRIENDS = [
  { id: 'u1', name: 'INSHAF', emoji: '🤖', email: 'amdinshaf@gmail.com' },
  { id: 'u2', name: 'AADHIL', emoji: '🥷', email: 'adl.slme22@gmail.com' },
  { id: 'u3', name: 'SABITH', emoji: '👽', email: 'sabithmohamed22@gmail.com' },
  { id: 'u4', name: 'AATHIF', emoji: '👻', email: null},
  { id: 'u5', name: 'ATHEEK', emoji: '👾', email: 'ahmadhatheek@gmail.com' },
  { id: 'u6', name: 'NAFAS', emoji: '📼', email: 'battlogic.nafas@gmail.com' },
  { id: 'u7', name: 'SHIRAF', emoji: '⚡', email: null },
];

// --- COMPONENTS ---

// 1. Neo-Brutalist Button
const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const baseStyle = "font-mono font-bold uppercase border-2 border-black transition-all active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-black text-[#F4F4F0] hover:bg-gray-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    secondary: "bg-white text-black hover:bg-gray-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    accent: "bg-[#00FF94] text-black hover:bg-[#00DD7A] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    danger: "bg-[#FF0055] text-white hover:bg-[#CC0044] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    ghost: "bg-transparent border-transparent hover:bg-black/5 shadow-none border-0"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

// 2. Card Container
const Card = ({ children, title, color = 'bg-white', className = '' }) => (
  <div className={`border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${color} p-4 sm:p-6 ${className}`}>
    {title && (
      <div className="border-b-2 border-black pb-2 mb-4 flex items-center justify-between">
        <h3 className="font-mono text-lg font-black uppercase tracking-tighter flex items-center gap-2">
          {title}
        </h3>
        <div className="flex gap-1">
          <div className="w-2 h-2 bg-black rounded-full"></div>
          <div className="w-2 h-2 bg-black rounded-full"></div>
          <div className="w-2 h-2 bg-black rounded-full"></div>
        </div>
      </div>
    )}
    {children}
  </div>
);

// 3. User Badge
const UserBadge = ({ user, selected, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`
        relative group w-full flex flex-col items-center justify-center p-3 border-2 border-black transition-all
        ${selected ? 'bg-[#FFD700] shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] -translate-y-1' : 'bg-white hover:bg-gray-50'}
      `}
    >
      <span className="text-2xl mb-1 filter drop-shadow-sm">{user.emoji}</span>
      <span className="font-mono text-xs font-bold tracking-tight">{user.name}</span>
      {selected && (
        <div className="absolute top-1 right-1 w-2 h-2 bg-black"></div>
      )}
    </button>
  );
};

// 4. Custom Modal
const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center border-b-2 border-black pb-4 mb-4">
          <h3 className="font-mono font-black text-xl uppercase">{title}</h3>
          <button onClick={onCancel}><X size={24} /></button>
        </div>
        <p className="font-mono font-bold mb-8 text-lg">{message}</p>
        <div className="flex gap-4">
          <Button variant="secondary" onClick={onCancel} className="flex-1">CANCEL</Button>
          <Button variant="primary" onClick={onConfirm} className="flex-1">CONFIRM</Button>
        </div>
      </div>
    </div>
  );
};

// 5. Notification Toast
const Notification = ({ message, type = 'error', onClose }) => {
  if (!message) return null;
  const colors = type === 'error' ? 'bg-[#FF0055] text-white' : 'bg-[#00FF94] text-black';
  return (
    <div className={`fixed top-4 right-4 left-4 md:left-auto md:w-96 ${colors} border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-4 z-50 flex items-start justify-between font-mono font-bold animate-in slide-in-from-top-2`}>
       <div className="flex gap-2">
         {type === 'error' ? <AlertTriangle size={20} /> : <Activity size={20} />}
         <span>{message}</span>
       </div>
       <button onClick={onClose}><X size={20} /></button>
    </div>
  );
};

// 6. Install Modal
const InstallModal = ({ isOpen, onInstall, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-end sm:items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-sm bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,255,148,1)] p-6 animate-in slide-in-from-bottom-10 sm:zoom-in duration-300 relative overflow-hidden">
        {/* Decorative Background */}
         <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Download size={120} />
         </div>

        <div className="relative z-10">
          <div className="inline-block bg-[#00FF94] border-2 border-black p-3 rounded-full mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
             <Download size={32} />
          </div>
          
          <h3 className="font-mono font-black text-2xl uppercase mb-2">Install App</h3>
          <p className="font-mono font-bold text-gray-500 mb-6 text-sm">
            Install ExpenseTracker on your home screen for quick access and offline use.
          </p>
          
          <div className="flex flex-col gap-3">
            <Button variant="primary" onClick={onInstall} className="w-full py-3 text-lg">
              INSTALL NOW
            </Button>
            <Button variant="ghost" onClick={onCancel} className="w-full text-xs text-gray-400">
              MAYBE LATER
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 7. Login Page
const LoginPage = ({ onGoogleLogin, error }) => {
  return (
    <div className="min-h-screen bg-[#F4F4F0] flex flex-col items-center justify-center p-4 font-mono text-black">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter leading-none">
            WE<span className="text-[#FF0055]">_</span>7
          </h1>
          <p className="font-bold text-gray-500 tracking-widest uppercase">Group Expense Equalizer</p>
        </div>

        {/* Card */}
        <div className="bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8">
          <div className="mb-8 text-center">
            <div className="inline-block bg-[#00FF94] border-2 border-black p-4 rounded-full mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Shield size={48} className="stroke-[2]" />
            </div>
            <h2 className="text-2xl font-black uppercase">Authentication Required</h2>
            <p className="font-bold text-gray-400 mt-2">SECURE GATEWAY v2.3.1</p>
          </div>

          <div className="space-y-4">
            <Button onClick={onGoogleLogin} variant="primary" className="w-full py-4 text-lg">
              <svg className="w-6 h-6 mr-2" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign in with Google
            </Button>
            

          </div>

          {error && (
            <div className="mt-6 p-3 bg-red-100 border-2 border-red-500 flex items-start gap-2 text-red-600 font-bold text-xs uppercase animate-in shake">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="text-center font-bold text-xs text-gray-400">
          SECURED BY FIREBASE AUTHENTICATION
        </div>
      </div>
    </div>
  );
};

// 8. Bottom Navigation
const BottomNav = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Home size={24} /> },
    { id: 'add', label: 'Add', icon: <Plus size={24} /> },
    { id: 'activity', label: 'Activity', icon: <List size={24} /> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black p-2 flex justify-around items-center z-50 md:hidden pb-safe">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center justify-center p-2 w-full transition-colors ${activeTab === tab.id ? 'text-[#00FF94] bg-black' : 'text-gray-400 hover:text-black'}`}
        >
          {tab.icon}
          <span className="text-[10px] font-bold uppercase mt-1">{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false); // Data loading
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  
  // Modal State
  const [modalConfig, setModalConfig] = useState({ 
    isOpen: false, 
    title: '', 
    message: '', 
    onConfirm: () => {} 
  });
  const [expandedTxnId, setExpandedTxnId] = useState(null);
  
  // Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  
  // Mobile Nav State
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const handler = (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      // Update UI notify the user they can install the PWA
      setShowInstallModal(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    // Hide the app provided install promotion
    setShowInstallModal(false);
    // Show the install prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
  };


  // Form State
  const [payerId, setPayerId] = useState(FRIENDS[0].id);
  const [amount, setAmount] = useState('');
  const [attendeeIds, setAttendeeIds] = useState(FRIENDS.map(f => f.id)); // Default everyone
  const [description, setDescription] = useState('');

  // --- AUTH & DATA SYNC ---
  useEffect(() => {
    // Listen for auth changes
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        if (ALLOWED_EMAILS.includes(u.email)) {
          setUser(u);
          setAuthLoading(false);
          setLoading(false);
        } else {
          try {
            await signOut(auth);
          } catch(e) {
            console.error(e);
          }
          setUser(null);
          setAuthLoading(false);
          setError("Contact Inshaf to add you");
        }
      } else {
        setUser(null);
        setAuthLoading(false);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Handle Initial Token if present (Legacy/Custom support)
  useEffect(() => {
    const checkCustomToken = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token && !user) {
        try {
          await signInWithCustomToken(auth, __initial_auth_token);
        } catch (e) {
          console.error("Custom Token Auth Failed", e);
        }
      }
    };
    checkCustomToken();
  }, []);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }
    
    setLoading(true);
    const q = collection(db, 'transactions');
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // NOTIFICATION LOGIC REMOVED AS PER USER REQUEST

      // Sort in memory (Newest first)
      data.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
      setTransactions(data);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Firestore error:", err);
      setLoading(false);
      setError("CONNECTION LOST: RUNNING OFFLINE MODE");
    });

    return () => unsubscribe();
  }, [user, loading, transactions]);

  // --- LOGIC: The Engine ---
  const balances = useMemo(() => {
    const bals = {};
    FRIENDS.forEach(f => bals[f.id] = 0);
    
    transactions.forEach(txn => {
      // SKIP VOIDED OR PENDING TRANSACTIONS
      if (txn.status === 'void' || txn.status === 'pending') return;

      const amt = parseFloat(txn.amount);
      if (isNaN(amt) || !txn.attendeeIds || txn.attendeeIds.length === 0) return;

      const splitAmount = amt / txn.attendeeIds.length;

      if (bals[txn.payerId] !== undefined) bals[txn.payerId] += amt;
      
      txn.attendeeIds.forEach(attId => {
        if (bals[attId] !== undefined) bals[attId] -= splitAmount;
      });
    });

    return Object.entries(bals)
      .map(([id, amount]) => ({ 
        ...FRIENDS.find(f => f.id === id), 
        balance: amount 
      }))
      .sort((a, b) => a.balance - b.balance);
  }, [transactions]);

  const whoPaysNext = balances.length > 0 ? balances[0] : null;

  // --- HANDLERS ---
  const showNotification = (msg, type = 'error') => {
    setNotification({ message: msg, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleAddTransaction = async () => {
    if (!user) return;
    if (!amount || parseFloat(amount) <= 0) return showNotification("ENTER VALID AMOUNT (> 0)");
    if (attendeeIds.length === 0) return showNotification("SELECT AT LEAST ONE ATTENDEE");

    const currentUserFriend = FRIENDS.find(f => f.email === user.email);
    const creatorFriendId = currentUserFriend?.id;

    // Approvals: Creator approves automatically. Others pending.
    const initialApprovals = {};
    attendeeIds.forEach(id => {
      initialApprovals[id] = id === creatorFriendId; // true if creator, else false
    });

    try {
      await addDoc(collection(db, 'transactions'), {
        payerId,
        amount: parseFloat(amount),
        attendeeIds,
        description: description || 'NO DESC',
        timestamp: serverTimestamp(),
        creatorId: user.uid,
        creatorName: user.displayName || user.email,
        status: 'pending', // DEFAULT STATUS IS NOW PENDING
        approvals: initialApprovals
      });
      
      setAmount('');
      setDescription('');
      showNotification("DRAFT CREATED - PENDING APPROVALS", "success");
    } catch (err) {
      console.error("Error adding:", err);
      showNotification("ERROR SAVING: " + err.message);
    }
  };

  // --- ACTIONS ---
  const handleApprove = async (txn) => {
    if (!user) return;
    const currentUserFriend = FRIENDS.find(f => f.email === user.email);
    if (!currentUserFriend) return showNotification("USER NOT LINKED TO FRIEND PROFILE");

    const myId = currentUserFriend.id;
    const newApprovals = { ...txn.approvals, [myId]: true };
    
    // Check if everyone approved
    // We need to check against attendeeIds. 
    // If an attendee is NOT in approvals map (e.g. added later), treat as false.
    const allApproved = txn.attendeeIds.every(id => newApprovals[id] === true);
    
    try {
      await updateDoc(doc(db, 'transactions', txn.id), {
        [`approvals.${myId}`]: true,
        status: allApproved ? 'active' : 'pending'
      });
      showNotification(allApproved ? "TRANSACTION APPROVED & ACTIVE" : "APPROVAL RECORDED", "success");
    } catch(err) {
      console.error(err);
      showNotification("APPROVAL FAILED: " + err.message);
    }
  };

  const handleToggleStatus = (id, currentStatus) => {
    if (!user) return;
    
    const newStatus = currentStatus === 'void' ? 'active' : 'void';
    const actionName = newStatus === 'void' ? 'REVERT/VOID' : 'RESTORE';

    setModalConfig({
      isOpen: true,
      title: `// ${actionName}_TXN`,
      message: `CONFIRM ACTION: ${actionName} TRANSACTION? THIS WILL UPDATE BALANCE CALCULATIONS.`,
      onConfirm: async () => {
        try {
          await updateDoc(doc(db, 'transactions', id), {
            status: newStatus
          });
          setModalConfig({ ...modalConfig, isOpen: false });
          showNotification(`TRANSACTION ${newStatus === 'void' ? 'VOIDED' : 'RESTORED'}`, "success");
        } catch (err) {
          console.error("Update error", err);
          showNotification("ERROR UPDATING: " + err.message);
        }
      }
    });
  };

  const handleDelete = (id) => {
    if (!user) return;
    setModalConfig({
      isOpen: true,
      title: '// DELETE_RECORD',
      message: 'PERMANENTLY DELETE THIS RECORD? THIS CANNOT BE UNDONE.',
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'transactions', id));
          setModalConfig({ ...modalConfig, isOpen: false });
          showNotification("RECORD DELETED", "success");
        } catch (err) {
           showNotification("DELETE FAILED: " + err.message);
        }
      }
    });
  };

  const toggleAttendee = (id) => {
    setAttendeeIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectAllAttendees = () => setAttendeeIds(FRIENDS.map(f => f.id));
  const clearAttendees = () => setAttendeeIds([]);

  // --- AUTH HANDLERS ---
  const handleGoogleLogin = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      // Auth state listener will handle the rest
    } catch (err) {
      console.error("Google Auth Error:", err);
      setError("GOOGLE SIGN-IN FAILED: " + err.message);
    }
  };


  const handleLogout = async () => {
    try {
      await signOut(auth);
      setNotification(null);
      setError(null);
    } catch (err) {
       console.error("Logout Error:", err);
    }
  };

  // --- RENDER ---

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col items-center justify-center font-mono space-y-4">
        <div className="w-16 h-16 border-4 border-black border-t-[#00FF94] animate-spin rounded-full"></div>
        <p className="font-bold text-xl tracking-widest">CONNECTING TO SECURE NET...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onGoogleLogin={handleGoogleLogin} error={error} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-black font-mono p-4 md:p-8 selection:bg-[#00FF94]">
      {/* GLOBAL UI OVERLAYS */}
      <Notification 
        message={notification?.message} 
        type={notification?.type} 
        onClose={() => setNotification(null)} 
      />
      
      <ConfirmModal 
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onCancel={() => setModalConfig({ ...modalConfig, isOpen: false })}
      />

      <InstallModal 
        isOpen={showInstallModal}
        onInstall={handleInstallClick}
        onCancel={() => setShowInstallModal(false)}
      />

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="max-w-4xl mx-auto space-y-8 mb-20 md:mb-0">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-end justify-between border-b-4 border-black pb-4 gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between md:justify-start gap-4 mb-2">
               <div className="inline-block bg-black text-white px-2 py-1 text-xs font-bold">v2.5.0</div>
               <button onClick={handleLogout} className="md:hidden text-xs font-bold underline text-red-500">SIGN OUT</button>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
              WE_7<span className="text-[#FF0055]">_</span>ROTATION
            </h1>
            <p className="font-bold text-gray-500 mt-2">GROUP EXPENSE EQUALIZER PROTOCOL</p>
          </div>
          <div className="text-right hidden md:block">
            <div className="flex items-center justify-end gap-4 mb-2">
               <div className="text-xs font-bold text-gray-400">LOGGED IN AS: {user.displayName || user.email}</div>
               <button onClick={handleLogout} className="flex items-center gap-1 text-xs font-bold bg-white border border-black px-2 py-1 hover:bg-black hover:text-white transition-colors">
                 <LogOut size={12} /> EXIT_SESSION
               </button>
            </div>
            <div className={`flex items-center justify-end gap-2 font-bold ${error ? 'text-red-500' : 'text-[#00AA66]'}`}>
              {error ? <WifiOff size={16} /> : <Activity size={16} />}
              {error ? 'OFFLINE' : 'ONLINE'}
            </div>
          </div>
        </header>

        {/* ERROR BANNER */}
        {error && (
          <div className="bg-red-100 border-2 border-red-500 text-red-600 p-4 font-bold flex items-center gap-3">
             <AlertTriangle size={24} />
             <div>
               <div className="uppercase">Connection Error</div>
               <div className="text-xs opacity-75">{error}. Data may not sync live.</div>
             </div>
          </div>
        )}

        {/* HERO: WHO PAYS NEXT */}
        {whoPaysNext && (
          <section className={`relative ${activeTab === 'overview' ? 'block' : 'hidden'} md:block`}>
            {/* Background pattern */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-10 pointer-events-none"></div>
            
            <Card color="bg-[#00FF94]" className="transform md:-rotate-1 transition-transform hover:rotate-0">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <h2 className="text-sm font-black tracking-[0.2em] mb-2 uppercase border-b-2 border-black inline-block">System Recommendation</h2>
                  <div className="text-5xl md:text-7xl font-black mt-2 leading-none flex items-center gap-4">
                    <span>{whoPaysNext.emoji}</span>
                    <span className="underline decoration-4 decoration-black">{whoPaysNext.name}</span>
                  </div>
                  <p className="mt-4 font-bold text-lg">
                    SHOULD PAY NEXT
                  </p>
                </div>
                
                <div className="bg-black text-[#00FF94] p-4 border-2 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] text-center min-w-[150px]">
                  <div className="text-xs text-white/70 uppercase mb-1">Current Balance</div>
                  <div className="text-3xl font-bold">
                    ${whoPaysNext.balance.toFixed(0)}
                  </div>
                  <div className="text-xs text-white/70 mt-1">Lowest in Group</div>
                </div>
              </div>
            </Card>
          </section>
        )}

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COL: INPUT (8 cols) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* TRANSACTION FORM */}
            <div className={`${activeTab === 'add' ? 'block' : 'hidden'} md:block`}>
            <Card title="// NEW_TRANSACTION" color="bg-white">
              <div className="space-y-6">
                
                {/* 1. Who Paid */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                    <span className="bg-black text-white w-5 h-5 flex items-center justify-center rounded-sm">1</span>
                    Source (Payer)
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {FRIENDS.map(f => (
                      <UserBadge 
                        key={f.id} 
                        user={f} 
                        selected={payerId === f.id} 
                        onClick={() => setPayerId(f.id)}
                      />
                    ))}
                  </div>
                </div>

                {/* 2. Amount & Desc */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                      <span className="bg-black text-white w-5 h-5 flex items-center justify-center rounded-sm">2</span>
                      Value ($)
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</div>
                      <input 
                        type="number" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-[#F4F4F0] border-2 border-black p-3 pl-8 font-mono font-bold focus:outline-none focus:ring-0 focus:bg-[#FFD700] transition-colors placeholder:text-gray-300"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                       <span className="bg-black text-white w-5 h-5 flex items-center justify-center rounded-sm">?</span>
                       Context
                    </label>
                    <input 
                      type="text" 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g. PIZZA"
                      className="w-full bg-[#F4F4F0] border-2 border-black p-3 font-mono font-bold focus:outline-none focus:ring-0 focus:bg-[#FFD700] transition-colors placeholder:text-gray-300"
                    />
                  </div>
                </div>

                {/* 3. Attendees */}
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="block text-xs font-black uppercase tracking-widest flex items-center gap-2">
                      <span className="bg-black text-white w-5 h-5 flex items-center justify-center rounded-sm">3</span>
                      Targets (Attendees)
                    </label>
                    <div className="flex gap-2">
                      <button onClick={selectAllAttendees} className="text-[10px] font-bold hover:bg-black hover:text-white px-1 border border-black uppercase">All</button>
                      <button onClick={clearAttendees} className="text-[10px] font-bold hover:bg-black hover:text-white px-1 border border-black uppercase">None</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {FRIENDS.map(f => (
                      <UserBadge 
                        key={f.id} 
                        user={f} 
                        selected={attendeeIds.includes(f.id)} 
                        onClick={() => toggleAttendee(f.id)}
                      />
                    ))}
                  </div>
                  <div className="mt-2 text-right text-xs font-bold text-gray-400">
                    SPLIT: ${(amount && attendeeIds.length) ? (amount / attendeeIds.length).toFixed(2) : '0.00'} / PERSON
                  </div>
                </div>

                {/* Submit */}
                <Button onClick={handleAddTransaction} variant="primary" className="w-full py-4 text-lg">
                  <Plus size={20} className="stroke-[3]" /> CONFIRM TRANSACTION
                </Button>
              </div>
            </Card>
            </div>

            {/* HISTORY */}
            <div className={`space-y-4 ${activeTab === 'activity' ? 'block' : 'hidden'} md:block`}>
            {/* SEPARATE PENDING AND HISTORY */}
            {(() => {
              const pendingTxns = transactions.filter(t => t.status === 'pending');
              const historyTxns = transactions.filter(t => t.status !== 'pending');

              return (
                <div className="space-y-8">
                  
                  {/* PENDING APPROVALS */}
                  {pendingTxns.length > 0 && (
                     <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-4 animate-pulse">
                            <div className="bg-[#FFD700] text-black px-2 py-1 text-xs font-bold uppercase flex items-center gap-1">
                              <Clock size={12} /> PENDING_APPROVALS ({pendingTxns.length})
                            </div>
                            <div className="h-0.5 bg-[#FFD700] flex-grow"></div>
                        </div>
                        {pendingTxns.map(txn => {
                          const payer = FRIENDS.find(f => f.id === txn.payerId);
                          const currentUserFriend = FRIENDS.find(f => f.email === user.email);
                          
                          // Am I involved?
                          const amIInvolved = txn.attendeeIds.includes(currentUserFriend?.id);
                          // Have I approved? (Only if I am involved)
                          const haveIApproved = txn.approvals?.[currentUserFriend?.id];
                          // Am I Creator?
                          const amICreator = txn.creatorId === user.uid;

                          return (
                            <div key={txn.id} className="bg-white border-2 border-[#FFD700] p-4 relative shadow-[4px_4px_0px_0px_rgba(255,215,0,1)]">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <div className="font-bold uppercase text-lg">{txn.description}</div>
                                  <div className="text-xs font-bold text-gray-500">
                                    {payer?.name} PAID ${txn.amount.toFixed(2)} FOR {txn.attendeeIds.length} PEOPLE
                                  </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-black text-xl">${txn.amount.toFixed(2)}</div>
                                    <div className="text-[10px] font-bold text-gray-400">WAITING FOR APPROVAL</div>
                                </div>
                              </div>

                              {/* APPROVAL STATUS GRID */}
                              <div className="bg-gray-50 p-2 border border-gray-200 mb-4">
                                <div className="text-[10px] font-bold text-gray-400 uppercase mb-2">Approval Status</div>
                                <div className="flex flex-wrap gap-2">
                                  {txn.attendeeIds.map(attId => {
                                    const friend = FRIENDS.find(f => f.id === attId);
                                    const isApproved = txn.approvals?.[attId];
                                    return (
                                      <div key={attId} className={`flex items-center gap-1 px-2 py-1 border ${isApproved ? 'bg-[#00FF94]/20 border-[#00FF94] text-green-800' : 'bg-white border-gray-300 text-gray-400'} rounded-sm text-xs font-bold`}>
                                         {isApproved ? <CheckCircle size={10} /> : <div className="w-2.5 h-2.5 rounded-full border border-gray-300"></div>}
                                         {friend?.name}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                {amIInvolved && !haveIApproved && (
                                  <Button onClick={() => handleApprove(txn)} className="flex-1" variant="accent">
                                    <CheckCircle size={16} /> APPROVE TRANSACTION
                                  </Button>
                                )}
                                {amICreator && (
                                  <button onClick={() => handleDelete(txn.id)} className="text-xs font-bold text-red-500 underline hover:text-red-700">
                                    DELETE DRAFT
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                     </div>
                  )}

                  {/* HISTORY */}
                  <div className="space-y-4">
                     <div className="flex items-center gap-2 mb-4">
                        <div className="bg-black text-white px-2 py-1 text-xs font-bold">LOG_DATA</div>
                        <div className="h-0.5 bg-black flex-grow"></div>
                     </div>

                     {historyTxns.length === 0 ? (
                       <div className="text-center p-8 border-2 border-dashed border-gray-300 text-gray-300 font-bold">NO HISTORY FOUND</div>
                     ) : (
                       historyTxns.map(txn => {
                         const payer = FRIENDS.find(f => f.id === txn.payerId);
                         const isVoid = txn.status === 'void';
                         const isExpanded = expandedTxnId === txn.id;

                         return (
                           <div 
                              key={txn.id} 
                              onClick={() => setExpandedTxnId(isExpanded ? null : txn.id)}
                              className={`
                                group relative border-2 p-4 transition-all cursor-pointer
                                ${isVoid 
                                  ? 'bg-gray-100 border-gray-300 opacity-60' 
                                  : 'bg-white border-black hover:translate-x-1'
                                }
                              `}
                            >
                             <div className="flex items-center justify-between">
                               <div className="flex items-center gap-4">
                                 <div className={`
                                    w-12 h-12 flex items-center justify-center border-2 text-2xl
                                    ${isVoid ? 'bg-gray-200 border-gray-400 grayscale' : 'bg-[#F4F4F0] border-black'}
                                 `}>
                                   {payer?.emoji}
                                 </div>
                                 <div>
                                   <div className={`font-bold uppercase text-sm leading-tight ${isVoid ? 'line-through decoration-2 decoration-red-500' : ''}`}>
                                     {txn.description} {isVoid && <span className="text-red-500 ml-2 no-underline">[VOID]</span>}
                                   </div>
                                   <div className="text-xs text-gray-500 font-bold mt-1">
                                     PAID BY {payer?.name} FOR {txn.attendeeIds?.length} PPL
                                   </div>
                                   {txn.creatorName && (
                                     <div className="text-[10px] text-gray-400 font-bold mt-0.5 uppercase">
                                       ENTERED BY: {txn.creatorName}
                                     </div>
                                   )}
                                 </div>
                               </div>
                               
                               <div className="flex items-center gap-4">
                                 <div className={`text-xl font-black ${isVoid ? 'line-through decoration-2 decoration-red-500' : ''}`}>
                                   ${txn.amount.toFixed(2)}
                                 </div>
                                 
                                 {/* Action Buttons */}
                                 <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                   <button 
                                     onClick={() => handleToggleStatus(txn.id, txn.status)}
                                     className={`
                                       p-2 transition-colors
                                       ${isVoid ? 'text-gray-400 hover:text-green-600' : 'text-gray-300 hover:text-black'}
                                     `}
                                     title={isVoid ? "Restore Transaction" : "Revert/Void Transaction"}
                                   >
                                     {isVoid ? <RefreshCw size={16} /> : <RotateCcw size={16} />}
                                   </button>
                                   {!isVoid && (
                                     <button 
                                       onClick={() => handleDelete(txn.id)}
                                       className="text-gray-300 hover:text-red-500 transition-colors p-2"
                                       title="Permanently Delete"
                                     >
                                       <Trash2 size={16} />
                                     </button>
                                   )}
                                 </div>
                               </div>
                             </div>
                             
                             {/* Expanded Details */}
                             {isExpanded && (
                               <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-200 animate-in slide-in-from-top-2">
                                 <div className="text-xs font-black uppercase text-gray-400 mb-2">Split Between:</div>
                                 <div className="flex flex-wrap gap-2">
                                   {txn.attendeeIds.map(id => {
                                     const attendee = FRIENDS.find(f => f.id === id);
                                     return (
                                       <span key={id} className="inline-flex items-center gap-1 bg-[#F4F4F0] border border-black px-2 py-1 text-xs font-bold rounded-sm">
                                         <span>{attendee?.emoji}</span>
                                         <span>{attendee?.name}</span>
                                       </span>
                                     );
                                   })}
                                 </div>
                               </div>
                             )}
                           </div>
                         );
                       })
                     )}
                  </div>
                </div>
              );
            })()}
            </div>
          </div>

          {/* RIGHT COL: LEADERBOARD (4 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className={`${activeTab === 'overview' ? 'block' : 'hidden'} md:block`}>
            <Card title="// LIVE_METRICS" color="bg-[#FFD700]">
              <div className="space-y-3">
                {balances.map((user, idx) => {
                  const isNegative = user.balance < 0;
                  const barWidth = Math.min(Math.abs(user.balance) / (Math.max(...balances.map(b => Math.abs(b.balance))) || 1) * 100, 100);
                  
                  return (
                    <div key={user.id} className="bg-white border-2 border-black p-3 relative overflow-hidden">
                      {/* Progress Bar Background */}
                      <div 
                        className={`absolute top-0 bottom-0 ${isNegative ? 'right-0 bg-red-100' : 'left-0 bg-[#00FF94]/30'} transition-all duration-500`}
                        style={{ width: `${barWidth}%`, opacity: 0.5 }}
                      ></div>

                      <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{user.emoji}</span>
                          <span className="font-bold">{user.name}</span>
                        </div>
                        <div className={`font-black text-lg ${isNegative ? 'text-[#FF0055]' : 'text-[#00AA66]'}`}>
                          {user.balance > 0 ? '+' : ''}{user.balance.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 text-xs font-bold text-center opacity-60 border-t-2 border-black/10 pt-2">
                NEGATIVE = OWES MONEY (PAY NEXT) <br/>
                POSITIVE = OWED MONEY (RELAX)
              </div>
            </Card>
            </div>

            {/* <div className="bg-black text-[#F4F4F0] p-6 border-2 border-black shadow-[6px_6px_0px_0px_rgba(100,100,100,1)]">
              <h3 className="font-bold uppercase text-[#00FF94] mb-2">// How it works</h3>
              <p className="text-sm leading-relaxed opacity-80 mb-4">
                We use a circular debt protocol. No cash transfers required. 
                The system simply tracks net value flow.
              </p>
              <ul className="text-sm space-y-2 list-disc list-inside marker:text-[#FF0055]">
                <li>Payer gets credited (+).</li>
                <li>Attendees get debited (-).</li>
                <li>Lowest balance pays next bill.</li>
              </ul>
            </div> */}
          </div>

        </div>
      </div>
    </div>
  );
}