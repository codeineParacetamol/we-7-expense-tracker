import React, { useState, useEffect, useMemo } from 'react';
import { Trash2, Plus, TrendingDown, TrendingUp, Users, DollarSign, Activity, AlertTriangle, WifiOff, RotateCcw, RefreshCw, X } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithCustomToken, 
  signInAnonymously, 
  onAuthStateChanged 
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
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'default-app-id'; // You can also put this in .env if needed

// --- CONSTANTS & CONFIG ---
const FRIENDS = [
  { id: 'u1', name: 'INSHAF', emoji: '🤖' },
  { id: 'u2', name: 'AADHIL', emoji: '🥷' },
  { id: 'u3', name: 'SABITH', emoji: '👽' },
  { id: 'u4', name: 'AATHIF', emoji: '👻' },
  { id: 'u5', name: 'ATHEEK', emoji: '👾' },
  { id: 'u6', name: 'NAFAS', emoji: '📼' },
  { id: 'u7', name: 'SHIRAF', emoji: '⚡' },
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

// --- MAIN APP COMPONENT ---

export default function App() {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  
  // Modal State
  const [modalConfig, setModalConfig] = useState({ 
    isOpen: false, 
    title: '', 
    message: '', 
    onConfirm: () => {} 
  });

  // Form State
  const [payerId, setPayerId] = useState(FRIENDS[0].id);
  const [amount, setAmount] = useState('');
  const [attendeeIds, setAttendeeIds] = useState(FRIENDS.map(f => f.id)); // Default everyone
  const [description, setDescription] = useState('');

  // --- AUTH & DATA SYNC ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        // For development/demo, we'll start with anonymous auth if no token is provided
        // In a real app, you might want to implement proper sign-in flow
        const token = import.meta.env.VITE_INITIAL_AUTH_TOKEN;
        if (token) {
          await signInWithCustomToken(auth, token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error("Auth Initialization Failed:", e);
        setError("AUTHENTICATION FAILED: " + e.message);
      }
    };
    initAuth();
    
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'transactions');
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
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
  }, [user]);

  // --- LOGIC: The Engine ---
  const balances = useMemo(() => {
    const bals = {};
    FRIENDS.forEach(f => bals[f.id] = 0);
    
    transactions.forEach(txn => {
      // SKIP VOIDED TRANSACTIONS
      if (txn.status === 'void') return;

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

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transactions'), {
        payerId,
        amount: parseFloat(amount),
        attendeeIds,
        description: description || 'MISC. SUPPLY',
        timestamp: serverTimestamp(),
        creatorId: user.uid,
        status: 'active'
      });
      
      setAmount('');
      setDescription('');
      showNotification("TRANSACTION RECORDED", "success");
    } catch (err) {
      console.error("Error adding:", err);
      showNotification("ERROR SAVING: " + err.message);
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
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', id), {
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
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', id));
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

  // --- RENDER ---

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F0] flex flex-col items-center justify-center font-mono space-y-4">
        <div className="w-16 h-16 border-4 border-black border-t-[#00FF94] animate-spin rounded-full"></div>
        <p className="font-bold text-xl tracking-widest">INITIALIZING SYSTEM...</p>
      </div>
    );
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

      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-end justify-between border-b-4 border-black pb-4 gap-4">
          <div>
            <div className="inline-block bg-black text-white px-2 py-1 text-xs font-bold mb-2">v2.3.0-MODAL</div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none">
              DEBT<span className="text-[#FF0055]">_</span>ROTATION
            </h1>
            <p className="font-bold text-gray-500 mt-2">GROUP EXPENSE EQUALIZER PROTOCOL</p>
          </div>
          <div className="text-right hidden md:block">
            <div className="text-xs font-bold">SYSTEM STATUS</div>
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
          <section className="relative">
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

            {/* HISTORY */}
            <div className="space-y-4">
               <div className="flex items-center gap-2 mb-4">
                  <div className="bg-black text-white px-2 py-1 text-xs font-bold">LOG_DATA</div>
                  <div className="h-0.5 bg-black flex-grow"></div>
               </div>

               {transactions.length === 0 ? (
                 <div className="text-center p-8 border-2 border-dashed border-gray-300 text-gray-300 font-bold">NO DATA FOUND</div>
               ) : (
                 transactions.map(txn => {
                   const payer = FRIENDS.find(f => f.id === txn.payerId);
                   const isVoid = txn.status === 'void';

                   return (
                     <div 
                        key={txn.id} 
                        className={`
                          group relative border-2 p-4 flex items-center justify-between transition-all
                          ${isVoid 
                            ? 'bg-gray-100 border-gray-300 opacity-60' 
                            : 'bg-white border-black hover:translate-x-1'
                          }
                        `}
                      >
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
                         </div>
                       </div>
                       
                       <div className="flex items-center gap-4">
                         <div className={`text-xl font-black ${isVoid ? 'line-through decoration-2 decoration-red-500' : ''}`}>
                           ${txn.amount.toFixed(2)}
                         </div>
                         
                         {/* Action Buttons */}
                         <div className="flex gap-1">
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
                   );
                 })
               )}
            </div>
          </div>

          {/* RIGHT COL: LEADERBOARD (4 cols) */}
          <div className="lg:col-span-5 space-y-6">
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

            <div className="bg-black text-[#F4F4F0] p-6 border-2 border-black shadow-[6px_6px_0px_0px_rgba(100,100,100,1)]">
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
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}