import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Lock, 
  Unlock, 
  Clock, 
  DollarSign, 
  User, 
  Calendar, 
  Tag, 
  Heart, 
  Send, 
  MessageSquare,
  Check,
  X,
  Smile,
  Flag,
  AlertOctagon,
  ExternalLink,
  Target,
  Lightbulb,
  LogIn,
  AlertCircle
} from 'lucide-react';
import { 
  fetchFailureDetails, 
  requestUnlock, 
  giveThanks, 
  saveResource, 
  fetchComments, 
  submitComment,
  reportFailure,
  fetchAuthStatus,
  FailureDetails as FailureDetailsType,
  Comment
} from '../api';

const FailureDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  // Extend type locally to handle additional backend fields
  const [data, setData] = useState<FailureDetailsType & { originalGoal?: string; solutions?: string; hasThanked?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLogged, setIsLogged] = useState(false);
  
  // Unlock State
  const [unlockRequestStatus, setUnlockRequestStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [unlockMessage, setUnlockMessage] = useState('');
  
  // Interaction State
  const [thanksCount, setThanksCount] = useState(0);
  const [hasThanked, setHasThanked] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState<'time' | 'money' | null>(null);
  const [saveAmount, setSaveAmount] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  // Report State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Gratitude Popup State
  const [gratitudeMessage, setGratitudeMessage] = useState<string | null>(null);

  // Notification Toast State
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);

  // Comments State
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      checkAuth();
      loadData(id);
      loadComments(id);
    }
  }, [id]);

  // Toast Auto-dismiss
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    setToast({ message, type });
  };

  const checkAuth = async () => {
     const status = await fetchAuthStatus();
     setIsLogged(status.logged);
  }

  const loadData = async (failureId: string) => {
    setLoading(true);
    try {
      const details = await fetchFailureDetails(failureId);
      setData(details);
      if (details) {
         setThanksCount(details.stats.thanks);
         setHasThanked(!!details.hasThanked);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (failureId: string) => {
    try {
      const fetchedComments = await fetchComments(failureId);
      setComments(fetchedComments);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUnlockRequest = async () => {
    if (!id) return;
    if (!isLogged) return showToast("Please log in to request access.", 'error');
    setUnlockRequestStatus('submitting');
    try {
      await requestUnlock(id, unlockMessage);
      setUnlockRequestStatus('success');
    } catch (error) {
      setUnlockRequestStatus('idle');
      showToast("Failed to send request", 'error');
    }
  };

  const handleUnlockMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    const words = text.trim().split(/\s+/);
    if (words.length <= 50 || text.length < unlockMessage.length) {
      setUnlockMessage(text);
    }
  };

  const handleGiveThanks = async () => {
    if (!id || hasThanked) return;
    if (!isLogged) return showToast("Please log in to give thanks.", 'error');
    
    setHasThanked(true); // Optimistic UI
    setThanksCount(prev => prev + 1);
    try {
      const response = await giveThanks(id);
      if (response.success && response.message) {
         setGratitudeMessage(response.message);
      }
    } catch (error) {
      setHasThanked(false);
      setThanksCount(prev => prev - 1);
      showToast("Failed to give thanks.", 'error');
    }
  };

  const handleSaveResource = async () => {
    if (!id || !showSaveModal || !saveAmount) return;
    if (!isLogged) {
       setShowSaveModal(null);
       return showToast("Please log in to track saved resources.", 'error');
    }

    setIsSaving(true);
    try {
      // Pass amount as number
      const response = await saveResource(id, showSaveModal, parseFloat(saveAmount));
      setShowSaveModal(null);
      setSaveAmount('');
      // Show gratitude message from API
      if (response.success && response.message) {
        setGratitudeMessage(response.message);
      }
    } catch (error) {
      showToast("Failed to save data.", 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newComment.trim()) return;
    if (!isLogged) return showToast("Please log in to comment.", 'error');

    setSubmittingComment(true);
    try {
      const response = await submitComment(id, newComment);
      if (response.success) {
        setComments(prev => [response.comment, ...prev]);
        setNewComment('');
        showToast("Comment posted!", 'success');
      }
    } catch (error) {
      showToast("Failed to post comment", 'error');
    } finally {
      setSubmittingComment(false);
    }
  };
  
  const handleReportSubmit = async () => {
     if (!id || !reportReason.trim()) return;
     if (!isLogged) {
        setShowReportModal(false);
        return showToast("Please log in to report content.", 'error');
     }

     setIsReporting(true);
     try {
        await reportFailure(id, reportReason);
        setReportSuccess(true);
        setTimeout(() => {
           setShowReportModal(false);
           setReportSuccess(false);
           setReportReason('');
           showToast("Report submitted successfully.", 'success');
        }, 2000);
     } catch (error) {
        showToast("Failed to send report. Please try again.", 'error');
     } finally {
        setIsReporting(false);
     }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500"></div>
      </div>
    );
  }

  if (!data) return <div className="text-center p-10">Failure not found.</div>;

  // --- LOCKED VIEW ---
  if (data.isLocked) {
    const wordCount = unlockMessage.trim() ? unlockMessage.trim().split(/\s+/).length : 0;

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 relative">
        {/* Toast for Locked View */}
        <div className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
           {toast && (
              <div className={`px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 ${toast.type === 'success' ? 'bg-lime-500 text-white' : 'bg-red-500 text-white'}`}>
                 {toast.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
                 <span className="font-bold text-sm">{toast.message}</span>
              </div>
           )}
        </div>

        <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-800 text-center">
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="text-amber-600 dark:text-amber-400 w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Content Locked</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            This failure report is protected by the author. You need permission to view the details and lessons learned.
          </p>
          
          {!isLogged ? (
             <Link to="/login" className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-lg flex items-center justify-center gap-2">
                <LogIn size={20} /> Log in to Request Access
             </Link>
          ) : unlockRequestStatus === 'success' ? (
            <div className="bg-lime-50 dark:bg-lime-900/20 text-lime-700 dark:text-lime-300 p-4 rounded-xl flex items-center justify-center gap-2">
              <Check size={20} />
              <span className="font-medium">Request Sent Successfully</span>
            </div>
          ) : (
            <div className="space-y-4">
               <div className="relative">
                 <textarea
                   value={unlockMessage}
                   onChange={handleUnlockMessageChange}
                   placeholder="Add a short message to the author (optional)..."
                   className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none resize-none text-sm"
                   rows={3}
                 />
                 <div className={`absolute bottom-2 right-2 text-xs ${wordCount > 50 ? 'text-red-500' : 'text-slate-400'}`}>
                   {wordCount}/50 words
                 </div>
               </div>
              <button
                onClick={handleUnlockRequest}
                disabled={unlockRequestStatus === 'submitting'}
                className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-lg shadow-lime-400/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {unlockRequestStatus === 'submitting' ? 'Sending...' : 'Request Author to Unlock'}
                {!unlockRequestStatus && <Unlock size={20} />}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- UNLOCKED VIEW ---
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20 relative">
      
      {/* Toast Notification */}
      <div className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
         {toast && (
            <div className={`px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 ${toast.type === 'success' ? 'bg-lime-500 text-white' : 'bg-red-500 text-white'}`}>
               {toast.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
               <span className="font-bold text-sm">{toast.message}</span>
            </div>
         )}
      </div>

      {/* Hero / Header Section */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 pt-10 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
             <div className="flex items-center gap-2">
               <span className="px-3 py-1 rounded-full text-xs font-medium bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300 capitalize">
                 {data.field}
               </span>
               {data.tags.map(tag => (
                 <span key={tag} className="px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                   #{tag}
                 </span>
               ))}
             </div>
             
             <button 
                onClick={() => setShowReportModal(true)}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-red-500 transition-colors"
                title="Report this post"
             >
                <Flag size={14} />
                <span>Report</span>
             </button>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
            {data.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
             <Link to={`/user/${data.author}`} className="flex items-center gap-2 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
                   <User size={16} />
                </div>
                <span className="font-medium text-slate-900 dark:text-white">{data.author}</span>
             </Link>
             <div className="flex items-center gap-2">
                <Calendar size={16} />
                <span>{new Date(data.date).toLocaleDateString()}</span>
             </div>
             <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-medium">
               <Clock size={16} />
               <span>Time Lost: {data.timeSaved || 'N/A'}</span>
             </div>
             {/* Cost in RED now */}
             <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-medium">
               <DollarSign size={16} />
               <span>Cost: {data.costSaved || 'N/A'}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Main Content */}
          <div className="flex-grow">
            
            {/* Original Goal */}
            {data.originalGoal && (
               <div className="mb-8 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white mb-2">
                     <Target className="text-lime-500" /> Original Goal
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300 italic">{data.originalGoal}</p>
               </div>
            )}

            {/* Rich Content */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-800 prose dark:prose-invert max-w-none prose-lg prose-headings:font-bold prose-p:leading-relaxed prose-lime mb-8">
              <div dangerouslySetInnerHTML={{ __html: data.content }} />
            </div>

            {/* Learnings / Solutions */}
            {data.solutions && (
               <div className="mb-8 p-6 bg-lime-50 dark:bg-lime-900/20 rounded-2xl border border-lime-100 dark:border-lime-900/30">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-lime-900 dark:text-lime-200 mb-4">
                     <Lightbulb className="text-lime-600 dark:text-lime-400" /> What I Learned / Solution
                  </h3>
                  <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{data.solutions}</p>
               </div>
            )}

            {/* Resources List */}
            {data.resources && data.resources.length > 0 && (
               <div className="mt-6 p-6 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
                     Resources
                  </h3>
                  <div className="space-y-3">
                     {data.resources.map((res, idx) => (
                        <a 
                           key={idx}
                           href={res.link}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="flex items-center p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-lime-500 dark:hover:border-lime-500 transition-colors group"
                        >
                           <div className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg group-hover:bg-lime-100 dark:group-hover:bg-lime-900/30 group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors">
                              <ExternalLink size={18} />
                           </div>
                           <div className="ml-3 flex-grow">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors">
                                 {res.topic || 'Attached Resource'}
                              </p>
                              <p className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-md">
                                 {res.link}
                              </p>
                           </div>
                        </a>
                     ))}
                  </div>
               </div>
            )}

            {/* Interactions Bar */}
            <div className="mt-8 flex flex-wrap items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm sticky bottom-4 z-20">
              <button 
                onClick={handleGiveThanks}
                disabled={hasThanked}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                  hasThanked 
                    ? 'bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400 cursor-default' 
                    : 'bg-slate-100 hover:bg-lime-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Heart size={20} className={hasThanked ? "fill-current" : ""} />
                <span>{thanksCount} Thanks</span>
              </button>

              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

              <span className="text-sm font-medium text-slate-500 hidden sm:inline">Did this help you?</span>

              <button 
                onClick={() => setShowSaveModal('time')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-lime-500 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-lime-500 transition-colors"
              >
                <Clock size={18} />
                <span className="text-sm font-semibold">I Saved Time</span>
              </button>

              <button 
                onClick={() => setShowSaveModal('money')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-lime-500 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-lime-500 transition-colors"
              >
                <DollarSign size={18} />
                <span className="text-sm font-semibold">I Saved Money</span>
              </button>
            </div>

            {/* Comments Section */}
            <div className="mt-12">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <MessageSquare className="text-lime-500" />
                Discussion
              </h3>
              
              {isLogged ? (
                <form onSubmit={handleCommentSubmit} className="mb-10 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your thoughts or similar experiences..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none resize-none min-h-[100px] mb-4"
                  />
                  <div className="flex justify-end">
                     <button 
                       type="submit" 
                       disabled={submittingComment || !newComment.trim()}
                       className="bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold px-6 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                       {submittingComment ? 'Posting...' : 'Post Comment'}
                       <Send size={16} />
                     </button>
                  </div>
                </form>
              ) : (
                <div className="mb-10 p-8 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                   <p className="text-slate-600 dark:text-slate-400 mb-4">Log in to join the discussion and share your thoughts.</p>
                   <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold rounded-lg transition-colors">
                      <LogIn size={18} /> Log In
                   </Link>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-6">
                {comments.length === 0 ? (
                  <p className="text-slate-500 dark:text-slate-400 text-center py-8">No comments yet. Be the first to share!</p>
                ) : (
                  comments.map(comment => (
                    <div key={comment.id} className="flex gap-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                       <Link to={`/user/${comment.author}`} className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold hover:ring-2 ring-lime-400 transition-all">
                          {comment.author[0].toUpperCase()}
                       </Link>
                       <div>
                          <div className="flex items-center gap-2 mb-1">
                             <Link to={`/user/${comment.author}`} className="font-bold text-slate-900 dark:text-white hover:text-lime-600 dark:hover:text-lime-400">
                               {comment.author}
                             </Link>
                             <span className="text-xs text-slate-500">{new Date(comment.date).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {comment.text}
                          </p>
                       </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in duration-200">
               <button 
                  onClick={() => setShowReportModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
               >
                  <X size={20} />
               </button>
               
               <div className="flex flex-col items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
                     <AlertOctagon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Report Content</h3>
               </div>

               {reportSuccess ? (
                  <div className="text-center py-4">
                     <p className="text-green-600 dark:text-green-400 font-medium">Report submitted. Thank you.</p>
                  </div>
               ) : (
                  <div className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                           Why are you reporting this?
                        </label>
                        <textarea 
                           className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-red-500 outline-none text-sm resize-none"
                           rows={4}
                           placeholder="Spam, abusive content, harmful..."
                           value={reportReason}
                           onChange={(e) => setReportReason(e.target.value)}
                        />
                     </div>
                     <button 
                        onClick={handleReportSubmit}
                        disabled={!reportReason.trim() || isReporting}
                        className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md transition-colors disabled:opacity-50"
                     >
                        {isReporting ? 'Submitting...' : 'Submit Report'}
                     </button>
                  </div>
               )}
            </div>
         </div>
      )}

      {/* Save Resource Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in duration-200">
             <button 
               onClick={() => setShowSaveModal(null)}
               className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
             >
               <X size={24} />
             </button>
             
             <div className="text-center mb-6">
               <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${showSaveModal === 'time' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                 {showSaveModal === 'time' ? <Clock size={32} /> : <DollarSign size={32} />}
               </div>
               <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                 How much {showSaveModal} did you save?
               </h3>
               <p className="text-slate-500 text-sm mt-2">
                 Your feedback helps the author know their impact!
               </p>
             </div>

             <div className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                   Amount (in {showSaveModal === 'time' ? data.struct.timeUnit : data.struct.costCurrency})
                 </label>
                 <div className="relative">
                   <input 
                     type="number"
                     min="0"
                     placeholder={showSaveModal === 'time' ? 'e.g. 2' : 'e.g. 500'}
                     value={saveAmount}
                     onChange={(e) => setSaveAmount(e.target.value)}
                     className="w-full pl-4 pr-16 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none"
                     autoFocus
                   />
                   <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-slate-500 dark:text-slate-400 font-medium text-sm">
                      {showSaveModal === 'time' ? data.struct.timeUnit : data.struct.costCurrency}
                   </div>
                 </div>
               </div>
               <button 
                 onClick={handleSaveResource}
                 disabled={!saveAmount}
                 className="w-full py-3 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {isSaving ? 'Submitting...' : 'Confirm Save'}
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Gratitude / Thank You Modal */}
      {gratitudeMessage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md p-8 border border-lime-500/30 relative animate-in fade-in zoom-in duration-300">
             <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-lime-400 to-green-500 rounded-t-3xl"></div>
             
             <button 
               onClick={() => setGratitudeMessage(null)}
               className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
             >
               <X size={24} />
             </button>

             <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-lime-100 dark:bg-lime-900/30 text-lime-600 dark:text-lime-400 mb-6 shadow-inner">
                   <Smile size={40} />
                </div>
                
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                   Message from Author
                </h3>
                
                <div className="my-6 p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl relative">
                   <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-slate-50 dark:bg-slate-800 rotate-45 border-t border-l border-slate-100 dark:border-slate-700/0"></div>
                   <p className="text-lg italic text-slate-700 dark:text-slate-300 leading-relaxed font-serif">
                      "{gratitudeMessage}"
                   </p>
                </div>
                
                <button 
                  onClick={() => setGratitudeMessage(null)}
                  className="px-8 py-3 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold shadow-lg shadow-lime-400/20 transition-all"
                >
                  You're Welcome!
                </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default FailureDetails;