import React from 'react';
import { Link } from 'react-router-dom';
import { Citrus } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="col-span-1 md:col-span-1">
             <div className="flex items-center gap-2 mb-4">
                <span className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Dotlime</span>
             </div>
             <p className="text-sm text-slate-500 dark:text-slate-400">
               Don't try like me. Learn from the mistakes of others and accelerate your growth.
             </p>
          </div>

          <div className="col-span-1">
             <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200 tracking-wider uppercase mb-4">Platform</h3>
             <ul className="space-y-3">
                <li><Link to="/about" className="text-base text-slate-500 dark:text-slate-400 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">About</Link></li>
                <li><Link to="/contribute" className="text-base text-slate-500 dark:text-slate-400 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">Contribute</Link></li>
                <li><Link to="/failures" className="text-base text-slate-500 dark:text-slate-400 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">Failures</Link></li>
             </ul>
          </div>

          <div className="col-span-1">
             <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200 tracking-wider uppercase mb-4">Legal</h3>
             <ul className="space-y-3">
                <li><Link to="/privacy-policy" className="text-base text-slate-500 dark:text-slate-400 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/tos" className="text-base text-slate-500 dark:text-slate-400 hover:text-lime-600 dark:hover:text-lime-400 transition-colors">Terms of Service</Link></li>
             </ul>
          </div>
        </div>
        
        <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-base text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} Dotlime. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-base">
             <span className="text-slate-400 dark:text-slate-500">Need help?</span>
             <a href="mailto:support@dotli.me" className="text-lime-600 dark:text-lime-400 hover:underline">support@dotli.me</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;