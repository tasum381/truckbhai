import React, { useState, useMemo, useCallback, useEffect, createContext, useContext, Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { User, RegisterData } from './types';
import { Role, Language } from './types';
import { api } from './services/mockApi';
import { enableFirebase } from './src/firebase.config';
import { initFirebase, firebaseLoginWithIdentifier, firebaseRegister, firebaseLogout } from './src/firebase';
import { ToastProvider } from './components/ToastContext';

// Lazy load screens for better performance
const AuthScreen = lazy(() => import('./screens/AuthScreen'));
const DashboardScreen = lazy(() => import('./screens/DashboardScreen'));

// --- CONTEXTS ---

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User | null>;
  logout: () => void;
  register: (regData: RegisterData) => Promise<User | null>;
  updateUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

interface LangContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

export const LangContext = createContext<LangContextType | null>(null);

// --- TRANSLATIONS ---
const translations: Record<Language, Record<string, string>> = {
  en: {
    app_title: 'TruckBhai',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    post_booking: 'Post Booking',
    my_bookings: 'My Bookings',
    booking_history: 'Booking History',
    leaderboard: 'Leaderboard',
    campaigns: 'Campaigns',
    job_board: 'Job Board',
    my_rides: 'My Rides',
    profile: 'Profile',
    user_approvals: 'User Approvals',
    manage_bookings: 'Manage Bookings',
    broadcast_messages: 'Broadcast Messages',
    campaign_settings: 'Campaign Settings',
    leaderboards_control: 'Leaderboards Control',
    username: 'Username',
    password: 'Password',
    full_name: 'Full Name',
    phone_number: 'Phone Number',
    role: 'Role',
    customer: 'Customer',
    driver: 'Driver',
    // Add more translations...
  },
  bn: {
    app_title: 'ট্রাকভাই',
    login: 'লগইন',
    register: 'নিবন্ধন',
    logout: 'লগআউট',
    post_booking: 'বুকিং পোস্ট করুন',
    my_bookings: 'আমার বুকিং',
    booking_history: 'বুকিং ইতিহাস',
    leaderboard: 'লিডারবোর্ড',
    campaigns: 'ক্যাম্পেইন',
    job_board: 'জব বোর্ড',
    my_rides: 'আমার রাইড',
    profile: 'প্রোফাইল',
    user_approvals: 'ব্যবহারকারী অনুমোদন',
    manage_bookings: 'বুকিং পরিচালনা',
    broadcast_messages: 'বার্তা সম্প্রচার',
    campaign_settings: 'ক্যাম্পেইন সেটিংস',
    leaderboards_control: 'লিডারবোর্ড নিয়ন্ত্রণ',
    username: 'ব্যবহারকারীর নাম',
    password: 'পাসওয়ার্ড',
    full_name: 'পুরো নাম',
    phone_number: 'ফোন নম্বর',
    role: 'ভূমিকা',
    customer: 'গ্রাহক',
    driver: 'ড্রাইভার',
     // Add more translations...
  }
};

// --- PROVIDERS ---

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      // Don't clear localStorage on mount - only clear on explicit logout
      // This allows users to stay logged in after refresh

      // Add timeout to prevent infinite loading (reduced to 5 seconds)
      const timeoutId = setTimeout(() => {
        console.warn('Authentication check timed out, stopping loading');
        setLoading(false);
      }, 5000); // 5 second timeout

      try {
        // First, quickly check localStorage (synchronous, no await needed)
        const cachedUserJson = localStorage.getItem('truckbhai_user');
        if (cachedUserJson) {
          try {
            const cachedUser = JSON.parse(cachedUserJson);
            if (cachedUser && cachedUser.id) {
              clearTimeout(timeoutId);
              setUser(cachedUser);
              setLoading(false);
              return;
            }
          } catch (e) {
            console.warn('Failed to parse cached user:', e);
            localStorage.removeItem('truckbhai_user');
          }
        }

        if (enableFirebase) {
          // Initialize Firebase (synchronous)
          initFirebase();
          
          // Check Firebase Auth current user (quick check, don't wait)
          try {
            const { getAuth } = await import('firebase/auth');
            const auth = getAuth();
            // If Firebase user exists but no cached user, clear it and let them login
            if (auth.currentUser && !cachedUserJson) {
              // Signed in but no cached data - sign out and redirect to login
              const { signOut } = await import('firebase/auth');
              await signOut(auth);
            }
          } catch (error) {
            console.error('Firebase auth check error:', error);
          }
          
          clearTimeout(timeoutId);
          setLoading(false);
        } else {
          // Non-Firebase mode: initialize app
          try {
            await api.initializeApp();
            const loggedInUser = await api.getLoggedInUser();
            clearTimeout(timeoutId);
            setUser(loggedInUser);
            setLoading(false);
          } catch (error) {
            console.error('App initialization error:', error);
            clearTimeout(timeoutId);
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Error during authentication check:', error);
        clearTimeout(timeoutId);
        setLoading(false);
        // Don't set user on error, let Router redirect to login
      }
    };
    checkLoggedIn();
  }, []);

  const login = async (username: string, password: string) => {
    if (enableFirebase) {
      try {
        const loggedInUser = await firebaseLoginWithIdentifier(username, password);
        setUser(loggedInUser);
        return loggedInUser;
      } catch (err: any) {
        // Rethrow so UI can display the error
        throw err;
      }
    }
    const loggedInUser = await api.login(username, password);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (regData: RegisterData) => {
    if (enableFirebase) {
      const newUser = await firebaseRegister(regData);
      return newUser;
    }
    const newUser = await api.register(regData);
    // Don't log in automatically, wait for admin approval
    return newUser;
  };

  const logout = () => {
    if (enableFirebase) {
      firebaseLogout();
    } else {
      api.logout();
    }
    setUser(null);
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const authContextValue = useMemo(() => ({ user, loading, login, logout, register, updateUser }), [user, loading]);

  if (loading) {
    return (
      <div className="full-height flex-center flex-column bg-white animate-fade-in-up">
        <div className="logistics-card p-8 text-center max-w-md w-full mx-4">
          <div className="mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-logistics-green rounded-full flex-center mx-auto mb-4 animate-pulse-gentle">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <h2 className="text-heading-1 text-gray-900 mb-2 font-bold">Welcome to TruckBhai</h2>
            <p className="text-body text-gray-600">Setting up your logistics experience...</p>
          </div>

          <div className="flex justify-center space-x-2 mb-4">
            <div className="w-3 h-3 bg-primary-500 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
            <div className="w-3 h-3 bg-logistics-green rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-3 h-3 bg-logistics-orange rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>

          <div className="loading-dots text-primary-600 text-sm font-medium">
            Loading
          </div>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

const LangProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(Language.EN);
  const t = useCallback((key: string): string => {
    return translations[lang][key] || key;
  }, [lang]);
  
  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);

  return (
    <LangContext.Provider value={value}>
      {children}
    </LangContext.Provider>
  );
};


// --- MAIN APP ---

function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen font-sans flex flex-col relative overflow-hidden bg-white">

        {/* Content */}
        <div className="relative z-10">
          <LangProvider>
            <AuthProvider>
              <Router />
            </AuthProvider>
          </LangProvider>
        </div>
      </div>
    </ToastProvider>
  );
}

const Router = () => {
    const auth = useContext(AuthContext);

    // If auth context is not available, show loading
    if (!auth) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600">Initializing...</p>
            </div>
        );
    }

    // If auth is still loading, show loading screen
    if (auth.loading) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600">Loading...</p>
            </div>
        );
    }

    return (
        <HashRouter>
            <Suspense fallback={
                <div className="h-screen w-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Loading page...</p>
                </div>
            }>
                <Routes>
                    <Route path="/login" element={!auth.user ? <AuthScreen /> : <Navigate to="/" replace />} />
                    <Route path="/" element={auth.user ? <DashboardScreen /> : <Navigate to="/login" replace />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
        </HashRouter>
    );
}

export default App;
