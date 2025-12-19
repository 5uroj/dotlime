import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Lock, 
  Info, 
  Link as LinkIcon, 
  X, 
  Check, 
  Bold, 
  Italic, 
  AlertTriangle,
  Loader2,
  MessageSquare,
  Ghost,
  ShieldAlert,
  PlusCircle,
  Trash2,
  Tag,
  Heading
} from 'lucide-react';
import { fetchAuthStatus, submitFailure, PREDEFINED_CATEGORIES } from '../api';

// --- Helper Components ---

// 1. Visual Editor Toolbar
const EditorToolbar: React.FC<{ 
  onCmd: (cmd: string, val?: string) => void;
  activeFormats: { bold: boolean; italic: boolean; heading: boolean };
}> = ({ onCmd, activeFormats }) => (
  <div className="flex items-center gap-2 p-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-t-lg select-none">
    <button 
      type="button" 
      onMouseDown={(e) => { e.preventDefault(); onCmd('formatBlock', 'H2'); }} 
      className={`p-2 rounded transition-colors ${
        activeFormats.heading 
          ? 'bg-lime-200 text-lime-800 dark:bg-lime-900 dark:text-lime-300' 
          : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
      }`} 
      title="Big Font (Heading)"
    >
      <Heading size={20} />
    </button>
    <div className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1"></div>
    <button 
      type="button" 
      onMouseDown={(e) => { e.preventDefault(); onCmd('bold'); }} 
      className={`p-2 rounded transition-colors ${
        activeFormats.bold 
          ? 'bg-lime-200 text-lime-800 dark:bg-lime-900 dark:text-lime-300' 
          : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
      }`} 
      title="Bold"
    >
      <Bold size={20} />
    </button>
    <button 
      type="button" 
      onMouseDown={(e) => { e.preventDefault(); onCmd('italic'); }} 
      className={`p-2 rounded transition-colors ${
        activeFormats.italic 
          ? 'bg-lime-200 text-lime-800 dark:bg-lime-900 dark:text-lime-300' 
          : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
      }`} 
      title="Italic"
    >
      <Italic size={20} />
    </button>
  </div>
);

// 2. Toggle Option Component
interface ToggleProps {
  label: string;
  description?: string;
  icon: React.ElementType;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleOption: React.FC<ToggleProps> = ({ label, description, icon: Icon, checked, onChange }) => (
  <div 
    className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
      checked 
        ? 'bg-lime-50/50 dark:bg-lime-900/10 border-lime-200 dark:border-lime-800/30' 
        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
    }`}
    onClick={() => onChange(!checked)}
  >
    <div className="flex items-start gap-3">
       <div className={`p-2 rounded-lg transition-colors ${
         checked 
          ? 'bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400' 
          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
       }`}>
         <Icon size={20} />
       </div>
       <div>
         <div className={`font-medium transition-colors ${checked ? 'text-lime-900 dark:text-lime-200' : 'text-slate-900 dark:text-white'}`}>
           {label}
         </div>
         {description && <div className="text-xs text-slate-500 mt-0.5">{description}</div>}
       </div>
    </div>
    <div className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checked ? 'bg-lime-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
      />
    </div>
  </div>
);

// 3. Resource Link Interface
interface ResourceRow {
  id: string;
  link: string;
  topic: string;
  error: string | null;
}

const Contribute: React.FC = () => {
  const navigate = useNavigate();
  
  // Auth State
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Form Data State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    originalGoal: '',
    field: '',
    content: '', // Stores HTML
    solutions: '',
    options: {
      openForDiscussion: true,
      anonymous: false,
      lockPost: false
    }
  });

  // Resources State
  const [resources, setResources] = useState<ResourceRow[]>([
    { id: '1', link: '', topic: '', error: null }
  ]);

  // Editor State
  const [activeFormats, setActiveFormats] = useState({ bold: false, italic: false, heading: false });

  // Time & Cost State
  const [timeValue, setTimeValue] = useState('');
  const [timeUnit, setTimeUnit] = useState('days');
  const [costValue, setCostValue] = useState('');
  const [costCurrency, setCostCurrency] = useState('USD');
  const [customCurrency, setCustomCurrency] = useState('');

  // Tags State
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  
  // Editor Ref
  const editorRef = useRef<HTMLDivElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const init = async () => {
      try {
        const auth = await fetchAuthStatus();
        setIsLoggedIn(auth.logged);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingAuth(false);
      }
    };
    init();
  }, []);

  // --- Handlers ---

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (name: keyof typeof formData.options, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      options: { ...prev.options, [name]: value }
    }));
  };

  // --- Resource Handling ---
  const addResource = () => {
    setResources(prev => [
      ...prev, 
      { id: Date.now().toString(), link: '', topic: '', error: null }
    ]);
  };

  const removeResource = (id: string) => {
    if (resources.length > 1) {
      setResources(prev => prev.filter(r => r.id !== id));
    } else {
      // If it's the last one, just clear it
      setResources([{ id: Date.now().toString(), link: '', topic: '', error: null }]);
    }
  };

  const updateResource = (id: string, field: 'link' | 'topic', value: string) => {
    setResources(prev => prev.map(r => {
      if (r.id === id) {
        const updated = { ...r, [field]: value };
        if (field === 'link') updated.error = null; // Clear error on change
        return updated;
      }
      return r;
    }));
  };

  const validateLink = (url: string): boolean => {
    if (!url) return true; // Empty is valid until submission check, or invalid if required
    try {
      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname.toLowerCase();
      
      const allowedDomains = [
        'drive.google.com',
        'docs.google.com',
        'dropbox.com',
        'www.dropbox.com',
        'onedrive.live.com',
        '1drv.ms',
        'github.com',
        'www.github.com'
      ];

      return allowedDomains.some(domain => hostname.endsWith(domain));
    } catch (e) {
      return false; // Invalid URL format
    }
  };

  // --- Tag Handling (Comma separated) ---
  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTagFromInput();
    } else if (e.key === 'Backspace' && tagInput === '' && tags.length > 0) {
      setTags(prev => prev.slice(0, -1));
    }
  };

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.includes(',')) {
      const parts = val.split(',');
      for (let i = 0; i < parts.length; i++) {
        if (i === parts.length - 1 && !val.endsWith(',')) {
           setTagInput(parts[i]);
        } else {
           const newTag = parts[i].trim();
           if (newTag && !tags.includes(newTag)) {
             setTags(prev => [...prev, newTag]);
           }
           if (i === parts.length - 1) setTagInput('');
        }
      }
    } else {
      setTagInput(val);
    }
  };

  const addTagFromInput = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // --- Visual Editor Handling ---
  const checkActiveFormats = () => {
    if (document.activeElement === editorRef.current) {
      const isH2 = document.queryCommandValue('formatBlock') === 'h2';
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        heading: isH2
      });
    }
  };

  const handleEditorCmd = (cmd: string, val?: string) => {
    if (cmd === 'formatBlock' && val === 'H2') {
       // Toggle logic for heading
       const currentBlock = document.queryCommandValue('formatBlock');
       if (currentBlock === 'h2') {
         document.execCommand('formatBlock', false, 'div'); // Reset to div/paragraph
       } else {
         document.execCommand('formatBlock', false, 'h2');
       }
    } else {
       document.execCommand(cmd, false, val);
    }
    updateEditorState();
    checkActiveFormats();
  };

  const updateEditorState = () => {
    if (editorRef.current) {
      setFormData(prev => ({ ...prev, content: editorRef.current?.innerHTML || '' }));
    }
  };

  const handleEditorInteraction = () => {
    updateEditorState();
    checkActiveFormats();
  };

  // --- Submit Handler ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    // Basic Validation
    if (!formData.title || !formData.originalGoal || !formData.field || !formData.content) {
      alert("Please fill in all required fields.");
      setIsSubmitting(false);
      return;
    }

    // Resources Validation
    let hasResourceError = false;
    const validatedResources = resources.map(r => {
      // If link is present, it must be valid
      if (r.link && !validateLink(r.link)) {
        hasResourceError = true;
        return { ...r, error: "Only Google Drive, Dropbox, OneDrive, and GitHub links are allowed." };
      }
      return r;
    });

    setResources(validatedResources);

    if (hasResourceError) {
      setIsSubmitting(false);
      return;
    }

    // Filter out empty rows before sending
    const validResourcesPayload = resources
      .filter(r => r.link.trim() !== '')
      .map(r => ({ link: r.link, topic: r.topic }));

    // Determine final currency logic
    const finalCurrency = costCurrency === 'CUSTOM' ? customCurrency : costCurrency;

    const payload = {
      ...formData,
      timeTaken: `${timeValue} ${timeUnit}`,
      costTaken: costValue ? `${finalCurrency} ${costValue}` : '',
      tags,
      resources: validResourcesPayload,
      timestamp: new Date().toISOString()
    };

    try {
      const response = await submitFailure(payload) as any;
      
      const isSuccess = response.success === true || response.success === 'true';

      if (isSuccess && response.id) {
        setShowSuccess(true);
        // Delay navigation to show success message
        setTimeout(() => {
          navigate(`/failures/${response.id}`);
        }, 2000);
      } else {
        setSubmitError(response.message || "Submission failed. Please try again.");
      }
    } catch (error) {
      setSubmitError("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Render: Loading ---
  if (loadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500"></div>
      </div>
    );
  }

  // --- Render: Not Logged In ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 shadow-xl rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-800">
          <div className="mx-auto w-16 h-16 bg-lime-100 dark:bg-lime-900/30 rounded-full flex items-center justify-center mb-6">
            <Lock className="text-lime-600 dark:text-lime-400 w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Access Restricted</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            You must be logged in to share your story. Join our community to contribute.
          </p>
          <div className="space-y-3">
            <Link to="/login" className="block w-full py-3 px-4 bg-lime-400 hover:bg-lime-500 text-lime-950 font-bold rounded-xl transition-colors">
              Log In
            </Link>
            <Link to="/signup" className="block w-full py-3 px-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- Render: Form ---
  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-20 relative">
      
      {/* Success Notification Toast */}
      <div className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ease-in-out ${showSuccess ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
        <div className="bg-lime-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 min-w-[300px]">
          <div className="bg-white/20 p-2 rounded-full">
            <Check size={24} />
          </div>
          <div>
            <h4 className="font-bold text-lg">Failure Posted!</h4>
            <p className="text-lime-100 text-sm">Redirecting to your story...</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Contribute to <span className="text-lime-600 dark:text-lime-400">Dotlime</span>
          </h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
            Share your mistakes so others don’t repeat them.
          </p>
        </div>

        {/* Guidelines */}
        <div className="mb-8 bg-white dark:bg-slate-900 border-l-4 border-lime-500 rounded-r-xl shadow-sm p-6">
          <div className="flex items-start">
            <Info className="flex-shrink-0 text-lime-600 dark:text-lime-400 mt-1" size={20} />
            <div className="ml-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Guidelines</h3>
              <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
                <li>Remove personal information (names, specific addresses).</li>
                <li>Keep titles clear and descriptive of the mistake.</li>
                <li>Avoid naming or blaming specific people; focus on the situation and actions.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Error Message Display */}
        {submitError && (
          <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-300">
             <AlertTriangle size={20} />
             <span>{submitError}</span>
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Basic Info */}
          <div className="bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-slate-800">
            
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Underestimated server costs for my startup"
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            {/* Original Goal */}
            <div>
              <label htmlFor="originalGoal" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Original Goal <span className="text-red-500">*</span>
              </label>
              <p className="text-xs text-slate-500 mb-2">Short explanation of what you were trying to achieve.</p>
              <textarea
                id="originalGoal"
                name="originalGoal"
                value={formData.originalGoal}
                onChange={handleInputChange}
                rows={2}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all resize-none"
                required
              />
            </div>

            {/* Field */}
            <div>
              <label htmlFor="field" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Field / Category <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="field"
                  name="field"
                  value={formData.field}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all appearance-none"
                  required
                >
                  <option value="" disabled>Select a field</option>
                  {PREDEFINED_CATEGORIES.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700 dark:text-slate-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {/* Time & Cost */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Time Lost (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                    className="w-1/3 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none transition-all"
                  />
                  <select
                    value={timeUnit}
                    onChange={(e) => setTimeUnit(e.target.value)}
                    className="w-2/3 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none transition-all"
                  >
                    <option value="hours">Hours</option>
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label htmlFor="costTaken" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Cost / Money Lost (Optional)
                </label>
                <div className="flex gap-2">
                   <select
                      value={costCurrency}
                      onChange={(e) => setCostCurrency(e.target.value)}
                      className={`${costCurrency === 'CUSTOM' ? 'w-1/3' : 'w-1/3'} px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 outline-none transition-all`}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="JPY">JPY (¥)</option>
                      <option value="CNY">CNY (¥)</option>
                      <option value="CUSTOM">Custom</option>
                    </select>
                    
                    {costCurrency === 'CUSTOM' && (
                       <input
                        type="text"
                        placeholder="e.g. AUD"
                        value={customCurrency}
                        onChange={(e) => setCustomCurrency(e.target.value)}
                        className="w-1/3 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                      />
                    )}

                    <input
                      type="number"
                      min="0"
                      id="costTaken"
                      name="costTaken"
                      value={costValue}
                      onChange={(e) => setCostValue(e.target.value)}
                      placeholder="e.g. 500"
                      className={`${costCurrency === 'CUSTOM' ? 'w-1/3' : 'w-2/3'} px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all`}
                    />
                </div>
              </div>
            </div>

            {/* Tags (Comma Separated) */}
            <div>
              <label htmlFor="tagInput" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tags (Optional)
              </label>
              <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus-within:ring-2 focus-within:ring-lime-500 transition-all">
                {tags.map((tag, index) => (
                  <span key={index} className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-300 select-none">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-1.5 inline-flex items-center justify-center text-lime-600 hover:text-lime-800 focus:outline-none">
                      <X size={14} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  id="tagInput"
                  value={tagInput}
                  onChange={handleTagInputChange}
                  onKeyDown={handleTagInputKeyDown}
                  placeholder={tags.length === 0 ? "Type tags separated by comma..." : ""}
                  className="flex-grow min-w-[150px] bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder-slate-400"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">Press Comma (,) or Enter to add a tag.</p>
            </div>
          </div>

          {/* Section 2: Detailed Content */}
          <div className="bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-slate-800">
            
            {/* Visual Content Editor */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                The Story (Content) <span className="text-red-500">*</span>
              </label>
              <div className="border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-lime-500 transition-all">
                <EditorToolbar 
                  onCmd={handleEditorCmd} 
                  activeFormats={activeFormats}
                />
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={handleEditorInteraction}
                  onSelect={checkActiveFormats}
                  onKeyUp={checkActiveFormats}
                  onMouseUp={checkActiveFormats}
                  className="w-full px-4 py-4 min-h-[500px] bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none prose dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-3 prose-img:max-w-full prose-img:rounded-lg"
                  data-placeholder="Describe what happened in detail..."
                  style={{ whiteSpace: 'pre-wrap' }} 
                />
                <div className="bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs text-right text-slate-500 border-t border-slate-200 dark:border-slate-800">
                  Max 10,000 words
                </div>
              </div>
            </div>

            {/* Solutions */}
            <div>
              <label htmlFor="solutions" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Solutions or Suggestions (Optional)
              </label>
              <textarea
                id="solutions"
                name="solutions"
                value={formData.solutions}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-lime-500 focus:border-transparent outline-none transition-all"
                placeholder="What would you do differently? What advice do you have?"
              />
            </div>

            {/* Resources Upload Section */}
            <div>
               <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                     Attach Resources
                  </label>
                  <button 
                     type="button" 
                     onClick={addResource}
                     className="text-xs font-bold text-lime-600 dark:text-lime-400 hover:underline flex items-center gap-1"
                  >
                     <PlusCircle size={14} /> Add Resource
                  </button>
               </div>
               
               <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                     <Info size={16} />
                     <span>Allowed: Google Drive, Dropbox, OneDrive, GitHub</span>
                  </div>

                  {resources.map((res, index) => (
                     <div key={res.id} className="relative">
                        <div className="flex gap-2 items-start">
                           <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-2">
                              {/* Link Input */}
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <LinkIcon size={16} className="text-slate-400" />
                                 </div>
                                 <input
                                    type="url"
                                    placeholder="https://github.com/..."
                                    value={res.link}
                                    onChange={(e) => updateResource(res.id, 'link', e.target.value)}
                                    className={`w-full pl-9 pr-3 py-2 rounded-lg border ${res.error ? 'border-red-500 focus:ring-red-500' : 'border-slate-300 dark:border-slate-700 focus:ring-lime-500'} bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 outline-none transition-all`}
                                 />
                              </div>
                              
                              {/* Topic Input */}
                              <div className="relative">
                                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Tag size={16} className="text-slate-400" />
                                 </div>
                                 <input
                                    type="text"
                                    placeholder="Topic (e.g. Source Code) - Optional"
                                    value={res.topic}
                                    onChange={(e) => updateResource(res.id, 'topic', e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-lime-500 outline-none transition-all"
                                 />
                              </div>
                           </div>
                           
                           <button 
                              type="button" 
                              onClick={() => removeResource(res.id)}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                              title="Remove resource"
                           >
                              <Trash2 size={18} />
                           </button>
                        </div>
                        {res.error && (
                           <p className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                              <AlertTriangle size={12} />
                              {res.error}
                           </p>
                        )}
                     </div>
                  ))}
               </div>
            </div>
          </div>

          {/* Section 3: Options (Toggles) */}
          <div className="bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-6 sm:p-8 space-y-4 border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Post Options</h3>
            
            <div className="space-y-4">
              <ToggleOption 
                label="Open for discussion" 
                description="Allow community members to comment and suggest solutions."
                icon={MessageSquare}
                checked={formData.options.openForDiscussion}
                onChange={(val) => handleOptionChange('openForDiscussion', val)}
              />

              <ToggleOption 
                label="Post Anonymously" 
                description="Your username will be hidden from the public post."
                icon={Ghost}
                checked={formData.options.anonymous}
                onChange={(val) => handleOptionChange('anonymous', val)}
              />

              <ToggleOption 
                label="Lock Post" 
                description="Users must request permission to view full details."
                icon={ShieldAlert}
                checked={formData.options.lockPost}
                onChange={(val) => handleOptionChange('lockPost', val)}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isSubmitting || showSuccess}
              className={`flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:-translate-y-0.5 ${
                isSubmitting || showSuccess
                ? 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-lime-400 hover:bg-lime-500 text-lime-950 shadow-lime-400/20'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={24} /> Submitting...
                </>
              ) : showSuccess ? (
                <>
                  Success! <Check size={24} />
                </>
              ) : (
                <>
                  Submit Failure <Check size={24} />
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Contribute;