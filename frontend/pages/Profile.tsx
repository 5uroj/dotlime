import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  User, 
  Calendar, 
  Award, 
  Clock, 
  Heart, 
  Settings, 
  Grid,
  MapPin,
  Lock,
  DollarSign
} from 'lucide-react';
import { fetchUserProfile, fetchUserFailures, UserProfile as UserProfileType, FailureSummary } from '../api';

const Profile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [failures, setFailures] = useState<FailureSummary[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Determine if viewing own profile (no username param implies /profile route)
  // In a real app, you'd check auth context vs param
  const isOwnProfile = !username; 

  useEffect(() => {
    const loadProfileData = async () => {
      setLoading(true);
      try {
        const user = await fetchUserProfile(username);
        setProfile(user);
        
        // Fetch posts by this user
        const userPosts = await fetchUserFailures(user.username);
        setFailures(userPosts);
      } catch (error) {
        console.error("Failed to load profile", error);
      } finally {
        setLoading(false);
      }
    };
    loadProfileData();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-500">
        User not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      
      {/* Header / Cover Area */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-lime-400 to-lime-600 flex items-center justify-center text-white text-5xl font-bold shadow-xl ring-4 ring-white dark:ring-slate-900">
                {profile.username[0].toUpperCase()}
              </div>
              {/* Optional: Add status indicator here */}
            </div>

            {/* Info */}
            <div className="flex-grow text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                   <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">
                     {profile.username}
                   </h1>
                   <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        Joined {new Date(profile.joinDate).toLocaleDateString()}
                      </span>
                      {/* Placeholder for location if added later */}
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        Earth
                      </span>
                   </div>
                </div>

                {isOwnProfile && (
                  <Link 
                    to="/settings" 
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Settings size={16} />
                    Edit Profile
                  </Link>
                )}
              </div>

              <p className="text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed mb-6">
                {profile.bio || "This user hasn't written a bio yet."}
              </p>

              {/* Stats Row */}
              <div className="flex flex-wrap justify-center md:justify-start gap-6 sm:gap-10">
                <div className="text-center md:text-left">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{profile.stats.failuresPosted}</div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Failures Shared</div>
                </div>
                <div className="text-center md:text-left">
                  <div className="text-2xl font-bold text-lime-600 dark:text-lime-400">{profile.stats.thanksReceived}</div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Thanks Received</div>
                </div>
                <div className="text-center md:text-left">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{profile.stats.timeSavedOthers}</div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Time Saved (Others)</div>
                </div>
                <div className="text-center md:text-left">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{profile.stats.moneySavedOthers}</div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Money Saved (Others)</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Tabs (Visual only for now) */}
        <div className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800 mb-8">
          <button className="pb-4 border-b-2 border-lime-500 text-lime-600 dark:text-lime-400 font-medium text-sm flex items-center gap-2">
            <Grid size={16} />
            Posted Failures
          </button>
          {/* Add more tabs like "Saved" or "Comments" in future */}
        </div>

        {/* Failures Grid */}
        <div className="space-y-6">
          {failures.length === 0 ? (
            <div className="text-center py-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-dashed">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <Grid size={24} />
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-white">No failures posted yet</h3>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                {isOwnProfile ? "Start sharing your journey to help others." : "This user hasn't contributed yet."}
              </p>
              {isOwnProfile && (
                <Link to="/contribute" className="mt-4 inline-block px-4 py-2 bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold rounded-lg transition-colors">
                  Post a Failure
                </Link>
              )}
            </div>
          ) : (
            failures.map((failure) => (
              <Link 
                key={failure.id} 
                to={`/failures/${failure.id}`}
                className="block bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:border-lime-500 dark:hover:border-lime-500 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-grow">
                     <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                          {failure.field}
                        </span>
                        {failure.isLocked && (
                          <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-md">
                            <Lock size={10} /> Locked
                          </span>
                        )}
                     </div>
                     <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors mb-2">
                       {failure.title}
                     </h3>
                     <p className="text-slate-600 dark:text-slate-400 line-clamp-2 text-sm leading-relaxed mb-4">
                       {failure.snippet}
                     </p>
                     
                     <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-1.5 text-red-500 dark:text-red-400">
                           <Clock size={14} />
                           <span>{failure.timeSaved}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-red-500 dark:text-red-400">
                           <DollarSign size={14} />
                           <span>{failure.costSaved}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-lime-600 dark:text-lime-400">
                           <Heart size={14} className="fill-current" />
                           <span>{failure.thanksCount}</span>
                        </div>
                        <div className="flex items-center gap-1.5 ml-auto">
                           <Calendar size={14} />
                           <span>{new Date(failure.date).toLocaleDateString()}</span>
                        </div>
                     </div>
                  </div>
                  
                  {/* Decorative Arrow or Status */}
                  <div className="hidden sm:flex self-center text-slate-300 dark:text-slate-700 group-hover:translate-x-1 transition-transform">
                     {/* ChevronRight size={24} /> */}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default Profile;