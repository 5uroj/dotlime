import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      {/* PNG Icon */}
      <img 
        src="/logo.png" 
        alt="Dotlime Logo" 
        className="w-8 h-8 object-contain rounded-lg"
      />
      
      {/* Brand Text: "Dot" in slate/white, "lime" in lime color */}
      <span className="font-bold text-xl tracking-tight leading-none">
        <span className="text-slate-900 dark:text-white">Dot</span>
        <span className="text-lime-600 dark:text-lime-400">lime</span>
      </span>
    </div>
  );
};
