import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, LogIn, AlertCircle, Check, KeyRound, X, Mail, Loader2, ArrowRight, User, HelpCircle } from 'lucide-react';
import { loginApi, requestPasswordResetOtpApi, confirmPasswordResetApi, forgotUsernameApi } from '../api';

// Helper to hash password using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  
  // Password Reset Modal State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetIdentifier, setResetIdentifier] = useState(''); // Email or Username
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [resetInfoMsg, setResetInfoMsg] = useState('');

  // Forgot Username State
  const [showForgotUserModal, setShowForgotUserModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [retrievedUsername, setRetrievedUsername] = useState<string | null>(null);
  const [forgotUserLoading, setForgotUserLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!username || !password) {
        throw new Error("Please enter both username and password.");
      }

      // Hash password client-side
      const hashedPassword = await hashPassword(password);

      const response = await loginApi(username, hashedPassword);

      if (response.success) {
        setShowToast(true);
        // Delay redirect slightly to show success
        setTimeout(() => {
          window.location.href = '#/'; // Force navigation
          window.location.reload(); // Hard reload to ensure all auth contexts update
        }, 1500);
      } else {
        setError(response.message || "Login failed.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    setResetError(null);
    setResetInfoMsg('');
    setIsDemoMode(false);

    try {
      const response = await requestPasswordResetOtpApi(resetIdentifier);
      if (response.success) {
        if (response.demo) {
           setIsDemoMode(true);
           setResetInfoMsg(response.message || "Demo Mode OTP");
        }
        setResetStep(2);
      } else {
        setResetError(response.message || "Failed to find user.");
      }
    } catch (err) {
      setResetError("Network error.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
     e.preventDefault();
     setResetLoading(true);
     setResetError(null);
     
     try {
        const hashedPassword = await hashPassword(resetNewPassword);
        const response = await confirmPasswordResetApi(resetIdentifier, resetOtp, hashedPassword);
        
        if (response.success) {
           setResetSuccess(response.message || "Password reset successfully!");
           setTimeout(() => {
              setShowResetModal(false);
              setResetSuccess(null);
              setResetStep(1);
              setResetIdentifier('');
              setResetOtp('');
              setResetNewPassword('');
              setResetInfoMsg('');
           }, 2500);
        } else {
           setResetError(response.message || "Failed to reset password.");
        }
     } catch (err) {
        setResetError("An error occurred.");
     } finally {
        setResetLoading(false);
     }
  };

  const handleForgotUsername = async (e: React.FormEvent) => {
     e.preventDefault();
     setForgotUserLoading(true);
     try {
        const res = await forgotUsernameApi(forgotEmail);
        if (res.success && res.username) {
           setRetrievedUsername(res.username);
        } else {
           setError("Email not found.");
        }
     } catch (e) {
        setError("Error retrieving username.");
     } finally {
        setForgotUserLoading(false);
     }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 relative">
      
      {/* Toast Notification */}
      <div className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ease-in-out ${showToast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
        <div className="bg-lime-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4">
          <div className="bg-white/20 p-2 rounded-full">
            <Check size={24} />
          </div>
          <div>
            <h4 className="font-bold text-lg">Logged In!</h4>
            <p className="text-lime-100 text-sm">Welcome back to Dotlime.</p>
          </div>
        </div>
      </div>

      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-lime-100 dark:bg-lime-900/30 text-lime-600 dark:text-lime-400 mb-4">
            <LogIn size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Welcome Back</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Sign in to continue learning.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400 text-sm">
            <AlertCircle size={20} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Username
            </label>
            <div className="relative">
               <input
                 type="text"
                 value={username}
                 onChange={(e) => setUsername(e.target.value)}
                 className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none transition-all"
                 placeholder="Enter username"
                 required
               />
               <button 
                  type="button"
                  onClick={() => setShowForgotUserModal(true)}
                  className="absolute right-0 top-0 text-xs text-lime-600 dark:text-lime-400 hover:underline px-4 py-3.5"
                  tabIndex={-1}
               >
                  Forgot?
               </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <button 
                type="button"
                onClick={() => setShowResetModal(true)}
                className="text-xs font-semibold text-lime-600 dark:text-lime-400 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none transition-all"
                placeholder="••••••••"
                required
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                <Lock size={18} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || showToast}
            className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <LogIn size={20} />}
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Don't have an account?{' '}
          <Link to="/signup" className="font-bold text-lime-600 dark:text-lime-400 hover:underline">
            Sign up
          </Link>
        </div>
      </div>

      {/* Forgot Username Modal */}
      {showForgotUserModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-slate-200 dark:border-slate-800 relative animate-in zoom-in-95">
               <button onClick={() => { setShowForgotUserModal(false); setRetrievedUsername(null); setForgotEmail(''); }} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20} /></button>
               <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Forgot Username</h3>
               
               {retrievedUsername ? (
                  <div className="text-center">
                     <p className="text-slate-500 mb-2">Your username is:</p>
                     <div className="bg-lime-100 dark:bg-lime-900/30 text-lime-800 dark:text-lime-300 font-bold text-xl p-3 rounded-lg mb-4 select-all">
                        {retrievedUsername}
                     </div>
                     <button 
                        onClick={() => { setUsername(retrievedUsername); setShowForgotUserModal(false); setRetrievedUsername(null); }}
                        className="w-full py-2 bg-lime-500 hover:bg-lime-600 text-white rounded-lg font-bold"
                     >
                        Use this Username
                     </button>
                  </div>
               ) : (
                  <form onSubmit={handleForgotUsername} className="space-y-4">
                     <p className="text-sm text-slate-500">Enter your email to retrieve your username.</p>
                     <input 
                        type="email" 
                        placeholder="your@email.com" 
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border dark:border-slate-700 dark:bg-slate-950"
                        required
                     />
                     <button 
                        type="submit" 
                        disabled={forgotUserLoading}
                        className="w-full py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-lg font-bold flex items-center justify-center gap-2"
                     >
                        {forgotUserLoading ? <Loader2 className="animate-spin" /> : 'Get Username'}
                     </button>
                  </form>
               )}
            </div>
         </div>
      )}

      {/* Forgot Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in duration-200">
             <button 
               onClick={() => {
                  setShowResetModal(false);
                  setResetStep(1);
                  setResetSuccess(null);
                  setResetError(null);
                  setResetInfoMsg('');
                  setIsDemoMode(false);
               }}
               className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
             >
               <X size={24} />
             </button>

             <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-3">
                   <KeyRound size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Reset Password</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                   {resetStep === 1 
                      ? "Enter your email or username to receive a code."
                      : "Enter the code sent to you and your new password."
                   }
                </p>
             </div>

             {resetSuccess ? (
                <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 p-4 rounded-xl flex items-center justify-center gap-2 mb-4 animate-in fade-in">
                   <Check size={20} />
                   <span>{resetSuccess}</span>
                </div>
             ) : (
                <>
                   {resetError && (
                      <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg flex items-center gap-2 mb-4 animate-in fade-in">
                         <AlertCircle size={16} /> {resetError}
                      </div>
                   )}
                   
                   {resetStep === 1 ? (
                      <form onSubmit={handleResetRequestOtp} className="space-y-4">
                         <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                               <User size={18} />
                            </div>
                            <input
                               type="text"
                               value={resetIdentifier}
                               onChange={(e) => setResetIdentifier(e.target.value)}
                               placeholder="Username or Email"
                               className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none"
                               required
                               autoFocus
                            />
                         </div>
                         <button
                            type="submit"
                            disabled={resetLoading}
                            className="w-full py-3 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                         >
                            {resetLoading ? <Loader2 size={18} className="animate-spin" /> : null}
                            {resetLoading ? 'Sending...' : 'Send OTP Code'}
                         </button>
                      </form>
                   ) : (
                      <form onSubmit={handleResetConfirm} className="space-y-4 animate-in slide-in-from-right-4">
                         {isDemoMode && resetInfoMsg && (
                            <div className="text-xs bg-amber-100 text-amber-800 p-2 rounded text-center">
                               {resetInfoMsg}
                            </div>
                         )}
                         <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase">One-Time Password (OTP)</label>
                            <input
                               type="text"
                               value={resetOtp}
                               onChange={(e) => setResetOtp(e.target.value)}
                               placeholder="e.g. 123456"
                               className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none font-mono tracking-widest text-center"
                               required
                            />
                         </div>
                         <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase">New Password</label>
                            <input
                               type="password"
                               value={resetNewPassword}
                               onChange={(e) => setResetNewPassword(e.target.value)}
                               placeholder="New strong password"
                               className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none"
                               required
                            />
                         </div>
                         <button
                            type="submit"
                            disabled={resetLoading}
                            className="w-full py-3 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                         >
                            {resetLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                            {resetLoading ? 'Updating...' : 'Set New Password'}
                         </button>
                         <button 
                           type="button" 
                           onClick={() => setResetStep(1)}
                           className="w-full text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                         >
                            Go Back
                         </button>
                      </form>
                   )}
                </>
             )}
          </div>
        </div>
      )}

    </div>
  );
};

export default Login;