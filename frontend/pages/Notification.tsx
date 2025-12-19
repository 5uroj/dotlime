import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bell, 
  Heart, 
  MessageSquare, 
  Unlock, 
  Info, 
  CheckCheck, 
  Clock, 
  Award,
  Check,
  X,
  Loader2,
  TrendingUp,
  Quote
} from 'lucide-react';
import { 
  fetchNotifications, 
  markAllNotificationsRead, 
  respondToUnlockRequest, 
  NotificationItem, 
  NotificationType 
} from '../api';

const Notification: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingRead, setMarkingRead] = useState(false);
  
  // Track processing actions for unlock requests
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [actionStatus, setActionStatus] = useState<Record<string, 'accepted' | 'declined'>>({});

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await fetchNotifications();
      // SORT LOGIC: Unlock Request (0) > Saved Resource (1) > Thanks/Like (2) > Comment (3) > Other (4)
      const priority: Record<string, number> = {
        'unlock_request': 0,
        'saved_resource': 1,
        'like': 2,
        'award': 2, // Treated same priority as like
        'comment': 3,
        'system': 4
      };

      const sortedData = data.sort((a, b) => {
        const pA = priority[a.type] ?? 99;
        const pB = priority[b.type] ?? 99;
        
        // Primary sort by priority
        if (pA !== pB) return pA - pB;
        
        // Secondary sort by date (newest first)
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });

      setNotifications(sortedData);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingRead(true);
    try {
      await markAllNotificationsRead();
      // Optimistically update UI
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error("Failed to mark read", error);
    } finally {
      setMarkingRead(false);
    }
  };

  const handleUnlockAction = async (id: string, approved: boolean) => {
    setProcessingIds(prev => new Set(prev).add(id));
    try {
      await respondToUnlockRequest(id, approved);
      setActionStatus(prev => ({ ...prev, [id]: approved ? 'accepted' : 'declined' }));
      // Mark as read after action
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error("Failed to respond", error);
      alert("Failed to process request. Please try again.");
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'unlock_request': return <Unlock className="text-amber-500" size={20} />;
      case 'saved_resource': return <TrendingUp className="text-green-500" size={20} />;
      case 'like': return <Heart className="text-red-500 fill-red-500" size={20} />;
      case 'award': return <Award className="text-purple-500" size={20} />;
      case 'comment': return <MessageSquare className="text-blue-500" size={20} />;
      case 'system': default: return <Info className="text-slate-500" size={20} />;
    }
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <div className="bg-lime-100 dark:bg-lime-900/30 p-2.5 rounded-xl text-lime-600 dark:text-lime-400">
               <Bell size={24} />
             </div>
             <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          </div>
          
          {notifications.some(n => !n.read) && (
            <button 
              onClick={handleMarkAllRead}
              disabled={markingRead}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-lime-600 dark:text-slate-400 dark:hover:text-lime-400 transition-colors disabled:opacity-50"
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex gap-4">
                 <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
                 <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                 </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
             <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mb-4">
               <Bell size={32} />
             </div>
             <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No notifications</h3>
             <p className="text-slate-500 dark:text-slate-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div 
                key={notification.id}
                className={`group relative p-4 rounded-2xl border transition-all duration-200 ${
                  notification.read 
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800' 
                    : 'bg-lime-50/50 dark:bg-lime-900/10 border-lime-200 dark:border-lime-800/30 shadow-sm'
                }`}
              >
                <div className="flex gap-4">
                  {/* Icon */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    notification.read 
                      ? 'bg-slate-100 dark:bg-slate-800' 
                      : 'bg-white dark:bg-slate-900 shadow-sm'
                  }`}>
                    {getIcon(notification.type)}
                  </div>

                  {/* Body */}
                  <div className="flex-grow">
                     <div className="flex items-start justify-between gap-2">
                        <h4 className={`text-sm font-bold ${notification.read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>
                          {notification.title}
                        </h4>
                        <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap flex items-center gap-1">
                           <Clock size={12} />
                           {getTimeAgo(notification.date)}
                        </span>
                     </div>
                     
                     <p className={`text-sm mt-1 mb-2 ${notification.read ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {notification.message}
                     </p>

                     {/* Unlock Request Message (if exists) */}
                     {notification.type === 'unlock_request' && notification.requestMessage && (
                       <div className="mb-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                          <div className="flex gap-2 text-xs text-slate-500 dark:text-slate-400 italic">
                             <Quote size={12} className="flex-shrink-0 mt-0.5 transform rotate-180" />
                             <p>{notification.requestMessage}</p>
                          </div>
                       </div>
                     )}

                     {/* Custom Action Area for Unlock Requests */}
                     {notification.type === 'unlock_request' && !actionStatus[notification.id] && (
                       <div className="mt-2 flex gap-3">
                         <button 
                           onClick={() => handleUnlockAction(notification.id, true)}
                           disabled={processingIds.has(notification.id)}
                           className="flex items-center gap-1.5 px-3 py-1.5 bg-lime-400 hover:bg-lime-500 text-lime-950 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                         >
                           {processingIds.has(notification.id) ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                           Accept
                         </button>
                         <button 
                           onClick={() => handleUnlockAction(notification.id, false)}
                           disabled={processingIds.has(notification.id)}
                           className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                         >
                           <X size={12} />
                           Decline
                         </button>
                       </div>
                     )}

                     {/* Status Feedback for Unlock Requests */}
                     {actionStatus[notification.id] && (
                       <div className={`mt-2 text-sm font-medium flex items-center gap-2 ${
                         actionStatus[notification.id] === 'accepted' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                       }`}>
                         {actionStatus[notification.id] === 'accepted' ? (
                           <>
                             <Check size={14} /> Request Accepted
                           </>
                         ) : (
                           <>
                             <X size={14} /> Request Declined
                           </>
                         )}
                       </div>
                     )}

                     {notification.link && notification.type !== 'unlock_request' && (
                        <Link 
                           to={notification.link}
                           className="inline-flex text-xs font-semibold text-lime-600 dark:text-lime-400 hover:underline mt-1"
                        >
                           View Details &rarr;
                        </Link>
                     )}
                  </div>
                </div>
                
                {/* Unread Indicator Dot - Hide if actioned */}
                {!notification.read && !actionStatus[notification.id] && (
                  <span className="absolute top-4 right-4 w-2 h-2 rounded-full bg-lime-500"></span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notification;