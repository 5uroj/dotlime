import React, { useState, useEffect } from 'react';
import { fetchUserProfile, updateSettings, UserProfile } from '../api';
import { Save, Loader2, User, Mail, HeartHandshake, Check, Lock } from 'lucide-react';

const Settings: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Form States
  const [bio, setBio] = useState('');
  const [email, setEmail] = useState('');
  const [thanksMessage, setThanksMessage] = useState('');
  const [password, setPassword] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchUserProfile(); // Fetch own profile
        setProfile(data);
        setBio(data.bio || '');
        setEmail(data.email || '');
        setThanksMessage(data.thanksMessage || '');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      await updateSettings({ bio, email, thanksMessage, password: password || undefined });
      setSuccessMsg('Settings updated successfully.');
      setPassword(''); // Clear password field after save
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="animate-spin text-lime-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Account Settings</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Manage your profile, contact info, and gratitude preferences.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Public Profile Section */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="text-lime-600 dark:text-lime-400" size={20} />
              Public Profile
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Bio
                </label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none resize-none"
                  placeholder="Tell the community about yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
                <p className="text-xs text-slate-500 mt-1">Displayed on your public profile.</p>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Mail className="text-lime-600 dark:text-lime-400" size={20} />
              Contact Information
            </h2>
            
            <div className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                   Email Address
                 </label>
                 <input
                   type="email"
                   className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                 />
                 <p className="text-xs text-slate-500 mt-1">Used for notifications and login.</p>
               </div>

               <div>
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                   Change Password
                 </label>
                 <div className="relative">
                    <input
                      type="password"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none"
                      placeholder="Enter new password to change..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <Lock className="absolute right-3 top-3.5 text-slate-400" size={18} />
                 </div>
                 <p className="text-xs text-slate-500 mt-1">Leave blank to keep current password.</p>
               </div>
            </div>
          </div>

          {/* Gratitude Configuration Section */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 relative overflow-hidden">
             {/* Decorative Background Element */}
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <HeartHandshake size={100} />
             </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <HeartHandshake className="text-lime-600 dark:text-lime-400" size={20} />
              Gratitude Message
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Custom "Thank You" Note
              </label>
              <textarea
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none resize-none"
                placeholder="e.g., Thank you so much! I'm glad my mistake could help you avoid the same trap."
                value={thanksMessage}
                onChange={(e) => setThanksMessage(e.target.value)}
              />
              <p className="text-xs text-slate-500 mt-2">
                This message will be shown to users who click "Thanks" or report "Time Saved" on your failures. Make it personal!
              </p>
            </div>

            {/* Preview Box */}
            {thanksMessage && (
              <div className="mt-4 p-4 bg-lime-50 dark:bg-lime-900/10 rounded-xl border border-lime-100 dark:border-lime-900/20">
                <p className="text-xs font-bold text-lime-700 dark:text-lime-400 uppercase mb-1">Preview</p>
                <p className="text-sm italic text-slate-700 dark:text-slate-300">"{thanksMessage}"</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold rounded-xl shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            {successMsg && (
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium animate-in fade-in slide-in-from-left-2">
                <Check size={18} />
                {successMsg}
              </div>
            )}
          </div>

        </form>
      </div>
    </div>
  );
};

export default Settings;