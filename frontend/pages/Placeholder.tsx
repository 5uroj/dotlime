import React from 'react';
import { useLocation } from 'react-router-dom';
import { Clock } from 'lucide-react';

const Placeholder: React.FC = () => {
  const location = useLocation();
  const pageName = location.pathname.replace('/', '').replace(/-/g, ' ');

  return (
    <div className="flex-grow flex items-center justify-center min-h-[60vh] bg-slate-50 dark:bg-slate-950 px-4">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-lime-100 dark:bg-lime-900/20 text-lime-600 dark:text-lime-500 mb-6">
          <Clock size={40} />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 capitalize">
          {pageName || 'Page'}
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto">
          We are working hard to build this feature. 
          <span className="block mt-2 font-mono text-lime-600 dark:text-lime-400">Coming Soon...</span>
        </p>
      </div>
    </div>
  );
};

export default Placeholder;