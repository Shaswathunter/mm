import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, Music, Coffee, Ghost, Lock, Send, ArrowRight, Skull, ThumbsUp, ThumbsDown, Gift, PartyPopper, Sparkles, Database, Loader2, Trash2 } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';

// --- FIREBASE CONFIGURATION (YAHAN APNI KEYS PASTE KAREIN) ---
// Keys updated based on user's input.
const firebaseConfig = {
  apiKey: "AIzaSyB1wS_ChqKo6ICj4lAmc5sHoJctLWliZ4E", 
  authDomain: "first-7e2c0.firebaseapp.com",
  projectId: "first-7e2c0",
  storageBucket: "first-7e2c0.firebasestorage.app",
  messagingSenderId: "819167097224",
  appId: "1:819167097224:web:8050c844fd05f6fd7f8a3d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- APP CONFIGURATION ---
const CONFIG = {
  yourName: "Shashwat",
  herName: "Muskan", 
  passcode: "Jai Bhim",        // Login Password for her
  adminPasscode: "Shaswat3", // Admin Password for you (Data dekhne ke liye)
  instaLink: "https://instagram.com/your_username"
};

// --- ANIMATION SETTINGS ---
const fadeVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, type: "spring" } },
  exit: { opacity: 0, x: 50, transition: { duration: 0.3 } }
};

const App = () => {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1); 
  const [inputPass, setInputPass] = useState("");
  const [userResponse, setUserResponse] = useState("");
  const [error, setError] = useState(false);
  const [enemyError, setEnemyError] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedResponses, setSavedResponses] = useState([]);

  // --- AUTHENTICATION ---
  useEffect(() => {
    // Anonymously login user so they can write to database
    signInAnonymously(auth).catch((err) => console.error("Auth Error:", err));
    
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // --- FETCH DATA (ADMIN ONLY) ---
  const fetchResponses = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'responses'));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort by time (newest first)
      data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setSavedResponses(data);
    } catch (err) {
      console.error("Error fetching data:", err);
      // alert("Error: Firebase Console check karein (Test Mode enable hai?)"); // Removed alert
    }
    setIsSubmitting(false);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    const lowerInput = inputPass.toLowerCase();
    if (lowerInput === CONFIG.passcode.toLowerCase()) {
      setStep(2); 
      setError(false);
    } else if (inputPass === CONFIG.adminPasscode) {
      setStep(5); // Admin Panel
      setError(false);
      fetchResponses();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  const handleEnemyCheck = (isEnemy) => {
    if (isEnemy) {
      setEnemyError(true);
      setTimeout(() => setEnemyError(false), 2000);
    } else {
      setStep(3);
    }
  };

  // --- SAVE TO FIREBASE ---
  const handleResponseSubmit = async (e) => {
    e.preventDefault();
    if (userResponse.trim() === "") return;
    
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'responses'), {
        name: CONFIG.herName,
        isEnemy: false,
        response: userResponse,
        createdAt: serverTimestamp(),
      });
      setStep(4); 
    } catch (err) {
      console.error("Error saving:", err);
      // alert("Error: Data save nahi hua. Internet check karein."); // Removed alert
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4 overflow-hidden relative font-sans">
      
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-10 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70"
        />
        <motion.div 
          animate={{ x: [0, -80, 0], y: [0, 60, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-10 right-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70"
        />
      </div>

      <AnimatePresence mode='wait'>
        
        {/* STEP 1: AUTH */}
        {step === 1 && (
          <motion.div key="step1" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="z-10 w-full max-w-md bg-white/40 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl p-8 text-center">
            <div className="mb-6 flex justify-center"><div className="p-4 bg-white rounded-full shadow-lg text-purple-600"><Lock size={32} /></div></div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Restricted 🔒</h2>
            <p className="text-slate-600 mb-6 text-sm">Enter secret code.</p>
            <form onSubmit={handleUnlock} className="space-y-4">
              <input type="text" placeholder="Type Jai bhim..." value={inputPass} onChange={(e) => setInputPass(e.target.value)} className={`text-black w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 transition-all bg-white/70 ${error ? 'border-red-400 ring-red-200' : 'border-white/50 focus:ring-purple-400'}`} />
              {error && <p className="text-red-500 text-xs font-bold">Galat Password!</p>}
              <button type="submit" className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold hover:bg-slate-700 transition-all shadow-lg">Unlock 🔓</button>
            </form>
          </motion.div>
        )}

        {/* STEP 2: ENEMY CHECK */}
        {step === 2 && (
          <motion.div key="step2" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="z-10 w-full max-w-md bg-white/40 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl p-8 text-center">
            <div className="mb-6 flex justify-center"><div className="p-4 bg-white rounded-full shadow-lg text-slate-700"><Skull size={32} /></div></div>
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Sach Batana... 👀</h2>
            <p className="text-slate-700 mb-8 text-lg font-medium">Kya tum <b>{CONFIG.yourName}</b> ke dushman ho?</p>
            <div className="flex gap-4 justify-center">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleEnemyCheck(true)} className="flex-1 bg-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-200 border border-red-200 flex justify-center items-center gap-2"><ThumbsDown size={18} /> Haan</motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleEnemyCheck(false)} className="flex-1 bg-green-100 text-green-600 py-3 rounded-xl font-bold hover:bg-green-200 border border-green-200 flex justify-center items-center gap-2"><ThumbsUp size={18} /> Nahi</motion.button>
            </div>
            {enemyError && <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-red-500 font-bold text-sm">Jhooth! Dushman allowed nahi hain 😤</motion.p>}
          </motion.div>
        )}

        {/* STEP 3: QUESTION */}
        {step === 3 && (
          <motion.div key="step3" variants={fadeVariants} initial="hidden" animate="visible" exit="exit" className="z-10 w-full max-w-md bg-white/40 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl p-8 text-center">
            <div className="mb-6 flex justify-center"><div className="p-4 bg-white rounded-full shadow-lg text-pink-500"><Heart size={32} /></div></div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Ek Scenario... 🤔</h2>
            <p className="text-slate-600 mb-6 text-sm">If <b>{CONFIG.yourName}</b> likes you, what would be your response?</p>
            <form onSubmit={handleResponseSubmit} className="space-y-4">
              <textarea rows="3" placeholder="Main bolungi ki..." value={userResponse} onChange={(e) => setUserResponse(e.target.value)} className="text-black w-full px-4 py-3 rounded-xl border border-white/50 bg-white/70 focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all resize-none"></textarea>
              <button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 rounded-xl font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70">{isSubmitting ? <Loader2 className="animate-spin" /> : <>Send Response <ArrowRight size={18} /></>}</button>
              <p className="text-[10px] text-slate-400">Response secure vault mein save hoga 🔒</p>
            </form>
          </motion.div>
        )}

        {/* STEP 4: SURPRISE */}
        {step === 4 && (
          <motion.div key="step4" variants={fadeVariants} initial="hidden" animate="visible" className="z-10 w-full max-w-md bg-white/40 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
               <motion.div animate={{ y: [0, 100], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute top-10 left-10 w-2 h-2 bg-yellow-400 rounded-full" />
            </div>
            <div className="mb-4 flex justify-center"><motion.div initial={{ scale: 0 }} animate={{ scale: 1, rotate: 360 }} className="p-4 bg-yellow-100 rounded-full shadow-lg text-yellow-600"><PartyPopper size={40} /></motion.div></div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Thank You! 🚀</h2>
            <p className="text-slate-600 mb-8 text-sm">Tumhara answer mere database mein safe hai! <br/>Jaane se pehle...</p>
            <motion.div className="bg-white/60 rounded-2xl p-6 border-2 border-dashed border-purple-300 cursor-pointer relative overflow-hidden" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setGiftOpened(true)}>
               {!giftOpened ? (
                 <div className="flex flex-col items-center gap-2"><motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}><Gift size={64} className="text-purple-600" /></motion.div><p className="font-bold text-slate-700 mt-2">Tap to Open Gift 🎁</p></div>
               ) : (
                 <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-2"><Sparkles size={50} className="text-yellow-500 mb-2" /><h3 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">Tum Bohot Cute Ho! 🌹</h3><p className="text-xs text-slate-500">(Smile karte rehna!)</p></motion.div>
               )}
            </motion.div>
          </motion.div>
        )}

        {/* STEP 5: ADMIN PANEL (FIREBASE) */}
        {step === 5 && (
          <motion.div key="step5" variants={fadeVariants} initial="hidden" animate="visible" className="z-10 w-full max-w-2xl bg-white/90 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl p-8">
            <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><Database size={24} className="text-purple-600"/> Admin Dashboard</h2><button onClick={() => setStep(1)} className="text-sm text-slate-500 hover:text-red-500">Logout</button></div>
            {isSubmitting ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-purple-600" size={30}/></div> : (
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {savedResponses.length === 0 ? <p className="text-center text-slate-400 py-10">No responses yet.</p> : savedResponses.map((item) => (
                    <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                      <div className="flex justify-between items-start mb-2"><h3 className="font-bold text-slate-800">{item.name}</h3><span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">{item.isEnemy ? "Enemy" : "Friend"}</span></div>
                      <p className="text-slate-600 bg-slate-50 p-3 rounded-lg italic border-l-4 border-purple-400">"{item.response}"</p>
                      <p className="text-xs text-slate-400 mt-2 text-right">Time: {item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleString() : "Just now"}</p>
                    </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default App;