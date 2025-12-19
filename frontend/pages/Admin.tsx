import React, { useState, useEffect } from 'react';
import { 
  Users, 
  LayoutDashboard, 
  Flag, 
  Mail, 
  Settings, 
  Search, 
  Trash2, 
  Ban, 
  ShieldCheck, 
  BellRing, 
  CheckCircle,
  XCircle,
  TrendingUp,
  Clock,
  DollarSign,
  FileText,
  Send,
  Loader2,
  Lock,
  Edit3,
  UserPlus,
  AlertTriangle,
  X,
  Check,
  ExternalLink,
  Key
} from 'lucide-react';
import { 
  fetchAdminStats, 
  fetchAdminUsers, 
  adminManageUser, 
  adminAddUser,
  adminSendUserMessage,
  fetchAdminReports, 
  adminResolveReport,
  fetchEmailSettings,
  saveEmailSettings,
  fetchEmailTemplates,
  updateEmailTemplate,
  adminSendEmail,
  fetchActivityLogs,
  adminChangeUserPassword,
  AdminStats,
  ActivityLog
} from '../api';

// --- SUB-COMPONENTS ---

// 1. Toast Notification Component
const Toast: React.FC<{ message: string; type: 'success' | 'error'; onClose: () => void }> = ({ message, type, onClose }) => {
   useEffect(() => {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
   }, [onClose]);

   return (
      <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl transition-all animate-in slide-in-from-right-10 ${type === 'success' ? 'bg-lime-500 text-white' : 'bg-red-500 text-white'}`}>
         {type === 'success' ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
         <p className="font-bold">{message}</p>
         <button onClick={onClose} className="ml-2 hover:bg-white/20 p-1 rounded-full"><X size={16} /></button>
      </div>
   );
};

// 2. Simple Stat Card
const StatCard: React.FC<{ title: string; value: string | number; icon: React.ElementType; color: string }> = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4">
    <div className={`p-4 rounded-xl ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  </div>
);

// 3. Activity Log Item
const ActivityLogItem: React.FC<{ log: ActivityLog }> = ({ log }) => {
   const getColor = () => {
      switch(log.type) {
         case 'success': return 'text-green-500 bg-green-50 dark:bg-green-900/20';
         case 'error': return 'text-red-500 bg-red-50 dark:bg-red-900/20';
         case 'warning': return 'text-amber-500 bg-amber-50 dark:bg-amber-900/20';
         default: return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
      }
   };
   
   return (
      <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0">
         <div className={`p-2 rounded-lg mt-1 ${getColor()}`}>
            <Clock size={16} />
         </div>
         <div className="flex-grow">
            <div className="flex justify-between items-start">
               <h4 className="text-sm font-bold text-slate-900 dark:text-white">{log.action}</h4>
               <span className="text-xs text-slate-400">{new Date(log.date).toLocaleTimeString()}</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{log.details} by <span className="font-medium text-slate-700 dark:text-slate-300">{log.user}</span></p>
         </div>
      </div>
   );
};

// 4. User Table Row
const UserRow: React.FC<{ user: any; onAction: (type: 'block' | 'delete' | 'promote' | 'notify' | 'password', id: string, name: string) => void }> = ({ user, onAction }) => (
  <tr className="border-b border-slate-100 dark:border-slate-800 last:border-none hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
    <td className="py-4 px-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-600 dark:text-slate-300">
          {user.username[0].toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white text-sm">{user.username}</p>
          <p className="text-xs text-slate-500">{user.email}</p>
        </div>
      </div>
    </td>
    <td className="py-4 px-4">
      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium capitalize ${
        user.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
      }`}>
        {user.role}
      </span>
    </td>
    <td className="py-4 px-4">
       <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium capitalize ${
        user.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
      }`}>
        {user.status}
      </span>
    </td>
    <td className="py-4 px-4">
      <div className="flex items-center gap-2">
        <button onClick={() => onAction('promote', user.id, user.username)} title="Make Admin" className="p-1.5 hover:bg-purple-100 dark:hover:bg-purple-900/30 text-slate-400 hover:text-purple-600 rounded transition-colors">
          <ShieldCheck size={16} />
        </button>
        <button onClick={() => onAction('password', user.id, user.username)} title="Change Password" className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded transition-colors">
          <Key size={16} />
        </button>
        <button onClick={() => onAction('notify', user.id, user.username)} title="Send Notification" className="p-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 rounded transition-colors">
          <BellRing size={16} />
        </button>
        <button onClick={() => onAction('block', user.id, user.username)} title="Block User" className="p-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-slate-400 hover:text-amber-600 rounded transition-colors">
          <Ban size={16} />
        </button>
        <button onClick={() => onAction('delete', user.id, user.username)} title="Delete User" className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 rounded transition-colors">
          <Trash2 size={16} />
        </button>
      </div>
    </td>
  </tr>
);

// --- MAIN ADMIN COMPONENT ---

const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'reports' | 'email'>('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Toast State
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const showToast = (msg: string, type: 'success' | 'error') => setToast({ msg, type });

  // Users State
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');

  // User Actions State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'add_user' | 'notify' | 'confirm_action' | 'password' | null>(null);
  const [selectedUser, setSelectedUser] = useState<{id: string, name: string} | null>(null);
  const [actionType, setActionType] = useState<'block' | 'delete' | 'promote' | null>(null);
  
  // Inputs for Modals
  const [notificationMsg, setNotificationMsg] = useState('');
  const [newUser, setNewUser] = useState({ username: '', email: '', role: 'user' });
  const [newPassword, setNewPassword] = useState('');
  const [processingAction, setProcessingAction] = useState(false);

  // Reports State
  const [reports, setReports] = useState<any[]>([]);

  // Email State
  const [emailTab, setEmailTab] = useState<'compose' | 'templates' | 'settings'>('compose');
  const [emailSettings, setEmailSettingsState] = useState<any>({});
  const [templates, setTemplates] = useState<any[]>([]);
  const [composeData, setComposeData] = useState({ to: '', subject: '', body: '' });
  const [isSending, setIsSending] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);

  // Initial Load
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const s = await fetchAdminStats();
      setStats(s);
      
      const l = await fetchActivityLogs();
      setLogs(l);

      const u = await fetchAdminUsers();
      setUsers(u);

      const r = await fetchAdminReports();
      setReports(r);

      const es = await fetchEmailSettings();
      setEmailSettingsState(es);

      const et = await fetchEmailTemplates();
      setTemplates(et);

      setLoading(false);
    };
    init();
  }, []);

  // --- Modal Handlers ---

  const openActionModal = (type: 'block' | 'delete' | 'promote', id: string, name: string) => {
     setModalType('confirm_action');
     setActionType(type);
     setSelectedUser({ id, name });
     setModalOpen(true);
  };

  const openNotifyModal = (id: string, name: string) => {
     setModalType('notify');
     setSelectedUser({ id, name });
     setNotificationMsg('');
     setModalOpen(true);
  };

  const openPasswordModal = (id: string, name: string) => {
     setModalType('password');
     setSelectedUser({ id, name });
     setNewPassword('');
     setModalOpen(true);
  };

  const openAddUserModal = () => {
     setModalType('add_user');
     setNewUser({ username: '', email: '', role: 'user' });
     setModalOpen(true);
  }

  const closeModal = () => {
     setModalOpen(false);
     setModalType(null);
     setSelectedUser(null);
     setActionType(null);
  };

  // --- Logic Handlers ---

  const handleConfirmAction = async () => {
     if (!selectedUser || !actionType) return;
     setProcessingAction(true);
     try {
        const res = await adminManageUser(selectedUser.id, actionType);
        if (res.success) {
           showToast(res.message, 'success');
           const u = await fetchAdminUsers();
           setUsers(u);
           closeModal();
        } else {
           showToast(res.message, 'error');
        }
     } catch (e) {
        showToast("Action failed: Network Error", 'error');
     } finally {
        setProcessingAction(false);
     }
  };

  const handleChangePassword = async () => {
     if (!selectedUser || !newPassword) return;
     setProcessingAction(true);
     try {
        const res = await adminChangeUserPassword(selectedUser.id, newPassword);
        if (res.success) {
           showToast("Password updated successfully", 'success');
           closeModal();
        } else {
           showToast("Failed to update password", 'error');
        }
     } catch (e) {
        showToast("Network Error", 'error');
     } finally {
        setProcessingAction(false);
     }
  };

  const handleSendNotification = async () => {
     if (!selectedUser || !notificationMsg.trim()) return;
     setProcessingAction(true);
     try {
        const res = await adminSendUserMessage(selectedUser.id, notificationMsg);
        showToast(res.message, 'success');
        closeModal();
     } catch (e) {
        showToast("Failed to send message: Network Error", 'error');
     } finally {
        setProcessingAction(false);
     }
  };

  const handleAddUser = async (e: React.FormEvent) => {
     e.preventDefault();
     if (!newUser.username || !newUser.email) return;
     setProcessingAction(true);
     try {
        const res = await adminAddUser(newUser);
        if (res.success) {
           showToast(res.message, 'success');
           const u = await fetchAdminUsers();
           setUsers(u);
           closeModal();
        } else {
           showToast(res.message || "Failed to create user", 'error');
        }
     } catch (e) {
        showToast("Network error", 'error');
     } finally {
        setProcessingAction(false);
     }
  };

  // --- Report Logic ---
  const handleReportAction = async (id: string, action: 'delete_content' | 'dismiss') => {
    try {
       const res = await adminResolveReport(id, action);
       if(res.success) {
          setReports(prev => prev.filter(r => r.id !== id));
          showToast(res.message, 'success');
       } else {
          showToast("Failed to process report", 'error');
       }
    } catch (error) {
       showToast("Network error processing report", 'error');
    }
  };

  // --- Email Logic ---
  const handleSendEmail = async () => {
     if(!composeData.subject || !composeData.body) return showToast("Subject and Body required", 'error');
     setIsSending(true);
     // If 'to' is empty, treat as 'all' or specific
     const target = composeData.to.trim() || 'all';
     try {
        const res = await adminSendEmail(target, composeData.subject, composeData.body);
        if(res.success) {
           showToast(res.message, 'success');
           setComposeData({ to: '', subject: '', body: '' });
        } else {
           showToast("Failed to send email", 'error');
        }
     } catch (error) {
        showToast("Network Error Sending Email", 'error');
     } finally {
        setIsSending(false);
     }
  };
  
  const handleSaveSmtp = async (e: React.FormEvent) => {
     e.preventDefault();
     try {
        const res = await saveEmailSettings(emailSettings);
        showToast(res.message, 'success');
     } catch (error) {
        showToast("Failed to save SMTP settings", 'error');
     }
  };

  const handleUpdateTemplate = async () => {
     if(!editingTemplate) return;
     try {
        const res = await updateEmailTemplate(editingTemplate.id, editingTemplate.subject, editingTemplate.body);
        const et = await fetchEmailTemplates();
        setTemplates(et);
        setEditingTemplate(null);
        showToast(res.message, 'success');
     } catch (error) {
        showToast("Failed to update template", 'error');
     }
  };

  if (loading) return (
     <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="animate-spin text-lime-500" size={40} />
     </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row relative">
      
      {/* GLOBAL TOAST */}
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* MODALS */}
      {modalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 relative animate-in zoom-in-95 duration-200">
               <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20} /></button>
               
               {/* CONFIRM ACTION MODAL */}
               {modalType === 'confirm_action' && selectedUser && actionType && (
                  <div className="p-6">
                     <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${actionType === 'delete' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                        {actionType === 'delete' ? <Trash2 size={28} /> : actionType === 'block' ? <Ban size={28} /> : <ShieldCheck size={28} />}
                     </div>
                     <h3 className="text-xl font-bold text-center text-slate-900 dark:text-white mb-2 capitalize">
                        {actionType} User?
                     </h3>
                     <p className="text-center text-slate-600 dark:text-slate-400 mb-6">
                        Are you sure you want to {actionType} <strong>{selectedUser.name}</strong>? This action might be irreversible.
                     </p>
                     <div className="flex gap-3">
                        <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
                        <button onClick={handleConfirmAction} disabled={processingAction} className={`flex-1 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 ${actionType === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-lime-600 hover:bg-lime-700'}`}>
                           {processingAction ? <Loader2 className="animate-spin" /> : 'Confirm'}
                        </button>
                     </div>
                  </div>
               )}

               {/* CHANGE PASSWORD MODAL */}
               {modalType === 'password' && selectedUser && (
                  <div className="p-6">
                     <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Key size={20} className="text-lime-500" /> Change Password
                     </h3>
                     <p className="text-sm text-slate-500 mb-4">Set new password for <strong>{selectedUser.name}</strong></p>
                     <input
                        type="text"
                        placeholder="New Password"
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none mb-4"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                     />
                     <div className="flex gap-3">
                        <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
                        <button onClick={handleChangePassword} disabled={processingAction || !newPassword} className="flex-1 py-3 rounded-xl bg-lime-500 hover:bg-lime-600 text-white font-bold flex items-center justify-center gap-2">
                           {processingAction ? <Loader2 className="animate-spin" /> : 'Update'}
                        </button>
                     </div>
                  </div>
               )}

               {/* NOTIFY USER MODAL */}
               {modalType === 'notify' && selectedUser && (
                  <div className="p-6">
                     <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <Send size={20} className="text-lime-500" /> Send Message
                     </h3>
                     <p className="text-sm text-slate-500 mb-4">Recipient: <strong>{selectedUser.name}</strong></p>
                     <textarea 
                        autoFocus
                        rows={4}
                        placeholder="Type your system notification here..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none mb-4 resize-none"
                        value={notificationMsg}
                        onChange={(e) => setNotificationMsg(e.target.value)}
                     />
                     <div className="flex gap-3">
                        <button onClick={closeModal} className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
                        <button onClick={handleSendNotification} disabled={processingAction || !notificationMsg.trim()} className="flex-1 py-3 rounded-xl bg-lime-500 hover:bg-lime-600 text-white font-bold flex items-center justify-center gap-2">
                           {processingAction ? <Loader2 className="animate-spin" /> : 'Send'}
                        </button>
                     </div>
                  </div>
               )}

               {/* ADD USER MODAL */}
               {modalType === 'add_user' && (
                  <form onSubmit={handleAddUser} className="p-6">
                     <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                        <UserPlus size={24} className="text-lime-500" /> Add New User
                     </h3>
                     <div className="space-y-4 mb-6">
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Username</label>
                           <input 
                              type="text" 
                              required
                              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none"
                              value={newUser.username}
                              onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                           />
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                           <input 
                              type="email" 
                              required
                              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none"
                              value={newUser.email}
                              onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                           />
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role</label>
                           <select 
                              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none"
                              value={newUser.role}
                              onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                           >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                           </select>
                        </div>
                     </div>
                     <div className="flex gap-3">
                        <button type="button" onClick={closeModal} className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Cancel</button>
                        <button type="submit" disabled={processingAction} className="flex-1 py-3 rounded-xl bg-lime-500 hover:bg-lime-600 text-white font-bold flex items-center justify-center gap-2">
                           {processingAction ? <Loader2 className="animate-spin" /> : 'Create User'}
                        </button>
                     </div>
                  </form>
               )}
            </div>
         </div>
      )}

      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-shrink-0">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
           <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="text-lime-500" /> Admin
           </h2>
        </div>
        <nav className="p-4 space-y-1">
           <button 
             onClick={() => setActiveTab('dashboard')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
           >
              <LayoutDashboard size={18} /> Dashboard
           </button>
           <button 
             onClick={() => setActiveTab('users')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'users' ? 'bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
           >
              <Users size={18} /> User Management
           </button>
           <button 
             onClick={() => setActiveTab('reports')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'reports' ? 'bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
           >
              <Flag size={18} /> Reports 
              {reports.length > 0 && <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{reports.length}</span>}
           </button>
           <button 
             onClick={() => setActiveTab('email')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'email' ? 'bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
           >
              <Mail size={18} /> Email System
           </button>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto">
         
         {/* DASHBOARD TAB */}
         {activeTab === 'dashboard' && stats && (
            <div className="space-y-8 animate-in fade-in">
               <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Overview</h1>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard title="Total Users" value={stats.totalUsers} icon={Users} color="bg-blue-500" />
                  <StatCard title="Total Posts" value={stats.totalPosts} icon={FileText} color="bg-indigo-500" />
                  <StatCard title="Time Saved" value={stats.totalTimeSaved} icon={Clock} color="bg-lime-500" />
                  <StatCard title="Money Saved" value={stats.totalMoneySaved} icon={DollarSign} color="bg-green-500" />
               </div>
               
               <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col h-[600px]">
                  <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white flex items-center gap-2 flex-shrink-0">
                     <TrendingUp className="text-lime-500" /> Recent Activity
                  </h3>
                  <div className="overflow-y-auto flex-grow pr-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
                     {logs.map(log => (
                        <ActivityLogItem key={log.id} log={log} />
                     ))}
                  </div>
               </div>
            </div>
         )}

         {/* USERS TAB */}
         {activeTab === 'users' && (
            <div className="space-y-6 animate-in fade-in">
               <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Users</h1>
                  <div className="flex gap-3 w-full sm:w-auto">
                     <div className="relative flex-grow sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          placeholder="Search users..." 
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-lime-500 outline-none"
                        />
                     </div>
                     <button onClick={openAddUserModal} className="px-4 py-2 bg-lime-500 hover:bg-lime-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-sm">
                        <UserPlus size={18} /> <span className="hidden sm:inline">Add User</span>
                     </button>
                  </div>
               </div>

               <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                        <thead>
                           <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                              <th className="py-3 px-4">User</th>
                              <th className="py-3 px-4">Role</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-4">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                           {users.filter(u => u.username.toLowerCase().includes(userSearch.toLowerCase()) || u.email.includes(userSearch)).map(user => (
                              <UserRow 
                                 key={user.id} 
                                 user={user} 
                                 onAction={(type, id, name) => {
                                    if(type === 'notify') openNotifyModal(id, name);
                                    else if(type === 'password') openPasswordModal(id, name);
                                    else openActionModal(type, id, name);
                                 }} 
                              />
                           ))}
                           {users.length === 0 && (
                              <tr><td colSpan={4} className="p-8 text-center text-slate-500">No users found.</td></tr>
                           )}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>
         )}

         {/* REPORTS TAB */}
         {activeTab === 'reports' && (
            <div className="space-y-6 animate-in fade-in">
               <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Content Reports</h1>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {reports.map(report => (
                     <div key={report.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 mb-3">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                             <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${report.targetType === 'post' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                                {report.targetType}
                             </span>
                             <span className="text-sm font-medium text-slate-900 dark:text-white">Reported by {report.reporter}</span>
                          </div>
                          <span className="text-xs text-slate-400">{new Date(report.date).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                           <span className="font-semibold text-slate-900 dark:text-slate-100">Reason:</span> {report.reason}
                        </p>
                        <div className="flex gap-3">
                           {/* REVIEW CONTENT BUTTON */}
                           <a 
                              href={`#${report.link}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
                           >
                              <ExternalLink size={14} /> Review Content
                           </a>
                           
                           <button 
                              onClick={() => handleReportAction(report.id, 'delete_content')}
                              className="flex-1 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
                           >
                              <Trash2 size={14} /> Remove Content
                           </button>
                           
                           <button 
                              onClick={() => handleReportAction(report.id, 'dismiss')}
                              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
                           >
                              <CheckCircle size={14} /> Dismiss
                           </button>
                        </div>
                      </div>
                  ))}
                  {reports.length === 0 && (
                     <div className="col-span-full p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                        <CheckCircle size={40} className="mx-auto text-lime-500 mb-4" />
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">All Clear!</h3>
                        <p className="text-slate-500">No pending reports at this time.</p>
                     </div>
                  )}
               </div>
            </div>
         )}

         {/* EMAIL TAB */}
         {activeTab === 'email' && (
            <div className="space-y-6 animate-in fade-in">
               <div className="flex justify-between items-center">
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Email System</h1>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                     <button onClick={() => setEmailTab('compose')} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${emailTab === 'compose' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}>Compose</button>
                     <button onClick={() => setEmailTab('templates')} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${emailTab === 'templates' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}>Templates</button>
                     <button onClick={() => setEmailTab('settings')} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${emailTab === 'settings' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}>SMTP</button>
                  </div>
               </div>

               {/* EMAIL: COMPOSE */}
               {emailTab === 'compose' && (
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl">
                     <div className="space-y-4">
                        <div>
                           <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">To:</label>
                           <input 
                              type="text" 
                              placeholder="Username, Email, or leave blank for 'All Users'" 
                              value={composeData.to}
                              onChange={(e) => setComposeData({...composeData, to: e.target.value})}
                              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none"
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject:</label>
                           <input 
                              type="text" 
                              value={composeData.subject}
                              onChange={(e) => setComposeData({...composeData, subject: e.target.value})}
                              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none"
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">HTML Body:</label>
                           <textarea 
                              rows={8}
                              value={composeData.body}
                              onChange={(e) => setComposeData({...composeData, body: e.target.value})}
                              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-lime-500 outline-none font-mono text-sm"
                              placeholder="<h1>Hello</h1><p>...</p>"
                           />
                        </div>
                        <button 
                           onClick={handleSendEmail}
                           disabled={isSending}
                           className="w-full py-3 bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2"
                        >
                           {isSending ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                           Send Email
                        </button>
                     </div>
                  </div>
               )}

               {/* EMAIL: TEMPLATES */}
               {emailTab === 'templates' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     <div className="space-y-4">
                        {templates.map(t => (
                           <div key={t.id} onClick={() => setEditingTemplate(t)} className={`p-4 rounded-xl border cursor-pointer transition-all ${editingTemplate?.id === t.id ? 'bg-lime-50 dark:bg-lime-900/20 border-lime-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-lime-300'}`}>
                              <h4 className="font-bold text-slate-900 dark:text-white">{t.name}</h4>
                              <p className="text-xs text-slate-500">{t.subject}</p>
                           </div>
                        ))}
                     </div>
                     {editingTemplate ? (
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                           <h3 className="font-bold mb-4 flex items-center gap-2"><Edit3 size={18} /> Editing: {editingTemplate.name}</h3>
                           <div className="space-y-3">
                              <input 
                                 className="w-full px-3 py-2 border rounded-lg dark:bg-slate-950 dark:border-slate-700" 
                                 value={editingTemplate.subject} 
                                 onChange={(e) => setEditingTemplate({...editingTemplate, subject: e.target.value})}
                              />
                              <textarea 
                                 className="w-full px-3 py-2 border rounded-lg dark:bg-slate-950 dark:border-slate-700 font-mono text-sm h-64" 
                                 value={editingTemplate.body} 
                                 onChange={(e) => setEditingTemplate({...editingTemplate, body: e.target.value})}
                              />
                              <button onClick={handleUpdateTemplate} className="w-full py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-lg">Update Template</button>
                           </div>
                        </div>
                     ) : (
                        <div className="flex items-center justify-center text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 border-dashed">
                           Select a template to edit
                        </div>
                     )}
                  </div>
               )}

               {/* EMAIL: SETTINGS */}
               {emailTab === 'settings' && (
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-xl">
                     <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Settings size={20} /> SMTP Configuration</h3>
                     <form onSubmit={handleSaveSmtp} className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                           <input 
                              type="checkbox" 
                              id="demoMode" 
                              checked={emailSettings.demoMode ?? true} 
                              onChange={(e) => setEmailSettingsState({...emailSettings, demoMode: e.target.checked})}
                              className="w-5 h-5 rounded border-gray-300 text-lime-600 focus:ring-lime-500"
                           />
                           <div>
                              <label htmlFor="demoMode" className="block text-sm font-bold text-slate-900 dark:text-white">Enable Demo Mode</label>
                              <p className="text-xs text-slate-500">If checked, no real emails will be sent. OTPs will be displayed in UI.</p>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Host</label>
                              <input className="w-full px-3 py-2 border rounded-lg dark:bg-slate-950 dark:border-slate-700" value={emailSettings.host || ''} onChange={(e) => setEmailSettingsState({...emailSettings, host: e.target.value})} />
                           </div>
                           <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Port</label>
                              <input className="w-full px-3 py-2 border rounded-lg dark:bg-slate-950 dark:border-slate-700" type="number" value={emailSettings.port || ''} onChange={(e) => setEmailSettingsState({...emailSettings, port: parseInt(e.target.value)})} />
                           </div>
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">User</label>
                           <input className="w-full px-3 py-2 border rounded-lg dark:bg-slate-950 dark:border-slate-700" value={emailSettings.user || ''} onChange={(e) => setEmailSettingsState({...emailSettings, user: e.target.value})} />
                        </div>
                        <div>
                           <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                           <div className="relative">
                              <input className="w-full px-3 py-2 border rounded-lg dark:bg-slate-950 dark:border-slate-700" type="password" value={emailSettings.pass || ''} onChange={(e) => setEmailSettingsState({...emailSettings, pass: e.target.value})} />
                              <Lock className="absolute right-3 top-2.5 text-slate-400" size={16} />
                           </div>
                        </div>
                        <button type="submit" className="w-full py-3 bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold rounded-xl mt-4">Save Settings</button>
                     </form>
                  </div>
               )}

            </div>
         )}

      </main>
    </div>
  );
};

export default Admin;