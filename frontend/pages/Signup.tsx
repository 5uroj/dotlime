import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, ArrowRight, Lock, User, Mail, Check, AlertCircle, Loader2, XCircle, CheckCircle } from 'lucide-react';
import { signupRequestOtpApi, signupVerifyOtpApi, checkUsernameAvailabilityApi } from '../api';

// Helper to hash password using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

const Signup: React.FC = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [serverMsg, setServerMsg] = useState('');

  // Form Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');

  // Username Availability State
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [usernameMessage, setUsernameMessage] = useState('');

  // Debounce username check
  useEffect(() => {
    const checkAvailability = async () => {
      if (!username || username.length < 3) {
        setUsernameStatus('idle');
        setUsernameMessage('');
        return;
      }
      
      setUsernameStatus('checking');
      try {
        const response = await checkUsernameAvailabilityApi(username);
        if (response.available) {
           setUsernameStatus('available');
           setUsernameMessage('');
        } else {
           setUsernameStatus('taken');
           setUsernameMessage(response.message || 'Username taken');
        }
      } catch (e) {
         setUsernameStatus('idle'); // fail silently or reset
      }
    };

    const timer = setTimeout(checkAvailability, 500);
    return () => clearTimeout(timer);
  }, [username]);

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setServerMsg('');

    try {
      if (!username || !email || !password) {
        throw new Error("All fields are required.");
      }
      
      // Password Validation Rules
      if (password.length < 8) {
        throw new Error("Password must be at least 8 characters long.");
      }
      if (!/[A-Z]/.test(password)) {
        throw new Error("Password must contain at least one uppercase letter.");
      }
      if (!/[a-zA-Z]/.test(password)) {
        throw new Error("Password must contain at least one letter.");
      }

      if (usernameStatus === 'taken') {
        throw new Error("Username is already taken. Please choose another.");
      }
      if (usernameStatus === 'checking') {
         // wait briefly or assume check will finish, but better to block
         throw new Error("Please wait for username check.");
      }

      const response = await signupRequestOtpApi(email, username);

      if (response.success) {
        setServerMsg(response.message || '');
        setStep(2);
      } else {
        setError(response.message || "Failed to send OTP.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and Create User
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!otp) throw new Error("Please enter the OTP.");

      // Hash password client-side before creating account
      const hashedPassword = await hashPassword(password);

      const response = await signupVerifyOtpApi(email, otp, username, hashedPassword);

      if (response.success) {
        setShowToast(true);
        setTimeout(() => {
          window.location.href = '#/'; 
          window.location.reload(); 
        }, 1500);
      } else {
        setError(response.message || "Verification failed.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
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
            <h4 className="font-bold text-lg">Account Created!</h4>
            <p className="text-lime-100 text-sm">Welcome to the community.</p>
          </div>
        </div>
      </div>

      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 relative overflow-hidden">
        
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 h-1 bg-slate-100 dark:bg-slate-800 w-full">
          <div 
            className="h-full bg-lime-500 transition-all duration-500 ease-out"
            style={{ width: step === 1 ? '50%' : '100%' }}
          ></div>
        </div>

        <div className="text-center mb-8 mt-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-lime-100 dark:bg-lime-900/30 text-lime-600 dark:text-lime-400 mb-4">
            <UserPlus size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Join Dotlime</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            {step === 1 ? "Create your account" : "Verify your email"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400 text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={20} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))} // Simple alphanumeric constraint
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 outline-none transition-all ${
                     usernameStatus === 'taken' 
                        ? 'border-red-500 focus:ring-red-500' 
                        : usernameStatus === 'available'
                           ? 'border-lime-500 focus:ring-lime-500'
                           : 'border-slate-300 dark:border-slate-700 focus:ring-lime-500'
                  }`}
                  placeholder="LimeUser123"
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={18} />
                </div>
                
                {/* Username Check Status Indicator */}
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                   {usernameStatus === 'checking' && <Loader2 size={18} className="animate-spin text-slate-400" />}
                   {usernameStatus === 'available' && <CheckCircle size={18} className="text-lime-500" />}
                   {usernameStatus === 'taken' && <XCircle size={18} className="text-red-500" />}
                </div>
              </div>
              {usernameMessage && (
                 <p className="text-xs text-red-500 mt-1 ml-1">{usernameMessage}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none"
                  placeholder="name@example.com"
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none"
                  placeholder="8+ chars, 1 uppercase"
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-1">Must be at least 8 characters and include 1 uppercase letter.</p>
            </div>

            <button
              type="submit"
              disabled={loading || usernameStatus === 'taken' || usernameStatus === 'checking'}
              className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : null}
              {loading ? 'Sending OTP...' : 'Next Step'} 
              {!loading && <ArrowRight size={20} />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
             <div className="text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                  We sent a code to <strong className="text-lime-600 dark:text-lime-400">{email}</strong>
                  <br/>
                  {serverMsg && <span className="text-xs text-amber-500 font-mono block mt-1">{serverMsg}</span>}
                </p>
                
                <div className="flex justify-center gap-2">
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="w-40 text-center text-3xl font-mono tracking-widest px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-lime-500 outline-none transition-all uppercase"
                    placeholder="______"
                    autoFocus
                  />
                </div>
             </div>

             <button
              type="submit"
              disabled={loading || showToast}
              className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
              {loading ? 'Verifying...' : 'Create Account'}
            </button>

            <button 
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
               Go back to details
            </button>
          </form>
        )}

        <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-lime-600 dark:text-lime-400 hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;