import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, Clock, DollarSign, ChevronLeft, ChevronRight, Hash, User, Calendar, Lock, Heart, Target } from 'lucide-react';
import { fetchFailures, FailureSummary } from '../api';

const PREDEFINED_CATEGORIES = [
  { id: 'scientific', name: 'Scientific' },
  { id: 'research', name: 'Research' },
  { id: 'tech', name: 'Technology and Coding' },
  { id: 'business', name: 'Business and Startup' },
  { id: 'personal', name: 'Personal' },
  { id: 'others', name: 'Others' }
];

const Failures: React.FC = () => {
  const navigate = useNavigate();
  
  // Data State
  const [failures, setFailures] = useState<(FailureSummary & { originalGoal?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Filter & Search State
  const [offset, setOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  
  // Debounce Search
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch Failures when params change
  useEffect(() => {
    const loadFailures = async () => {
      setLoading(true);
      try {
        const data = await fetchFailures(offset, debouncedSearch, selectedFilter);
        setFailures(data.items);
        setTotal(data.total);
      } catch (error) {
        console.error("Failed to fetch failures", error);
      } finally {
        setLoading(false);
      }
    };
    loadFailures();
  }, [offset, debouncedSearch, selectedFilter]);

  // Reset offset when filters change
  useEffect(() => {
    setOffset(0);
  }, [debouncedSearch, selectedFilter]);

  const handleNext = () => {
    if (offset + 10 < total) {
      setOffset(prev => prev + 10);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    if (offset - 10 >= 0) {
      setOffset(prev => prev - 10);
      window.scrollTo(0, 0);
    }
  };

  const handlePageClick = (pageNumber: number) => {
    const newOffset = (pageNumber - 1) * 10;
    setOffset(newOffset);
    window.scrollTo(0, 0);
  };

  const totalPages = Math.ceil(total / 10);
  const currentPage = Math.floor(offset / 10) + 1;

  // Pagination Numbers Logic
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push(-1); 
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push(-1);
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push(-1);
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push(-1);
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
      
      {/* Hero / Search Section */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-16 z-30 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            
            {/* Search Input */}
            <div className="relative flex-grow group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-lime-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search by title, tags, or goal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-700 rounded-xl leading-5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 sm:text-sm transition-all shadow-sm"
              />
            </div>

            {/* Filter Dropdown */}
            <div className="relative min-w-[200px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-slate-400" />
              </div>
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="block w-full pl-10 pr-10 py-3 border border-slate-300 dark:border-slate-700 rounded-xl leading-5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 sm:text-sm appearance-none transition-all shadow-sm cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                <option value="">All Topics</option>
                {PREDEFINED_CATEGORIES.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700 dark:text-slate-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
          
          {/* Active Filters / Stats */}
          <div className="mt-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
             <p>
               Showing {loading ? '...' : (total === 0 ? '0' : `${offset + 1} - ${Math.min(offset + 10, total)}`)} of {total} failures
             </p>
             {selectedFilter && (
               <button 
                 onClick={() => setSelectedFilter('')} 
                 className="text-lime-600 dark:text-lime-400 hover:underline flex items-center gap-1"
               >
                 Clear filters <span className="text-xs">×</span>
               </button>
             )}
          </div>
        </div>
      </div>

      {/* Main Content List */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full mb-2"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : failures.length === 0 ? (
          <div className="text-center py-20">
             <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mb-6">
               <Hash size={40} />
             </div>
             <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No failures found</h3>
             <p className="text-slate-600 dark:text-slate-400">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {failures.map((failure) => (
              <Link 
                key={failure.id} 
                to={`/failures/${failure.id}`}
                className="block bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:border-lime-500 dark:hover:border-lime-500 hover:shadow-lg hover:shadow-lime-500/10 transition-all duration-300 group transform hover:scale-[1.02] relative overflow-hidden"
              >
                {failure.isLocked && (
                  <div className="absolute top-0 right-0 bg-amber-400 text-amber-950 text-xs font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1 z-10">
                    <Lock size={12} /> LOCKED
                  </div>
                )}
                
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
                  <div className="space-y-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300 capitalize mb-2">
                       {failure.field}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors">
                      {failure.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm flex-shrink-0">
                     <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-800/30">
                        <Clock size={16} className="text-red-500 dark:text-red-400" />
                        <span className="font-medium">{failure.timeSaved || '0h'}</span>
                     </div>
                     <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-800/30">
                        <DollarSign size={16} className="text-red-500 dark:text-red-400" />
                        <span className="font-medium">{failure.costSaved || '0'}</span>
                     </div>
                  </div>
                </div>

                {failure.originalGoal && (
                   <div className="mb-2 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                      <Target size={16} className="mt-0.5 flex-shrink-0 text-lime-600 dark:text-lime-500" />
                      <span className="italic line-clamp-1">{failure.originalGoal}</span>
                   </div>
                )}

                <p className={`text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed ${failure.isLocked ? 'blur-sm select-none' : ''}`}>
                  {failure.snippet}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 pt-4 border-t border-slate-100 dark:border-slate-800">
                   <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">
                         <User size={14} />
                         <span>{failure.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                         <Calendar size={14} />
                         <span>{new Date(failure.date).toLocaleDateString()}</span>
                      </div>
                   </div>
                   
                   <div className="flex items-center gap-1 text-lime-600 dark:text-lime-400 font-medium">
                      <Heart size={14} className="fill-current" />
                      <span>{failure.thanksCount}</span>
                   </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {total > 0 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              onClick={handlePrev}
              disabled={offset === 0}
              className={`p-2 rounded-lg border ${
                offset === 0 
                  ? 'border-slate-200 text-slate-300 dark:border-slate-800 dark:text-slate-700 cursor-not-allowed' 
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <ChevronLeft size={20} />
            </button>
            
            <div className="flex items-center gap-1">
              {getPageNumbers().map((pageNum, idx) => (
                pageNum === -1 ? (
                  <span key={`sep-${idx}`} className="px-2 text-slate-400">...</span>
                ) : (
                  <button
                    key={pageNum}
                    onClick={() => handlePageClick(pageNum)}
                    className={`min-w-[40px] h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? 'bg-lime-500 text-white shadow-md shadow-lime-500/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              ))}
            </div>

            <button
              onClick={handleNext}
              disabled={offset + 10 >= total}
              className={`p-2 rounded-lg border ${
                offset + 10 >= total
                  ? 'border-slate-200 text-slate-300 dark:border-slate-800 dark:text-slate-700 cursor-not-allowed' 
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Failures;