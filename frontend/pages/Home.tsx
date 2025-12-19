import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Share2 } from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      
      {/* Hero Section */}
      <section className="relative flex-grow flex items-center justify-center overflow-hidden bg-white dark:bg-slate-950 px-4 py-20 sm:px-6 lg:px-8">
        
        {/* Deep Ambient Gradient Background */}
        <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
          {/* Base wash */}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-50/50 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-950/50" />
          
          {/* Top Left - Richer, darker lime for dark mode */}
          <div className="absolute -top-[10%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-lime-300/30 dark:bg-lime-900/25 blur-[120px] mix-blend-multiply dark:mix-blend-screen" />
          
          {/* Top Right - Subtle Secondary Glow */}
          <div className="absolute top-[5%] -right-[15%] w-[50vw] h-[50vw] rounded-full bg-lime-200/30 dark:bg-lime-800/20 blur-[100px] opacity-70" />
          
          {/* Center/Bottom - Foundation Glow */}
          <div className="absolute bottom-[-10%] left-[20%] right-[20%] h-[50vh] rounded-[100%] bg-gradient-to-t from-lime-100/50 via-lime-50/20 to-transparent dark:from-lime-900/30 dark:via-lime-950/10 dark:to-transparent blur-[80px]" />
          
          {/* Subtle Pulse in Center behind Text */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] rounded-full bg-lime-400/5 dark:bg-lime-500/10 blur-3xl animate-pulse" />
        </div>
        
        <div className="relative max-w-5xl mx-auto text-center space-y-10 z-10">
          
          {/* Main Headline */}
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-7xl mb-4 drop-shadow-sm">
            Learn From <span className="text-transparent bg-clip-text bg-gradient-to-r from-lime-600 to-lime-500 dark:from-lime-400 dark:to-lime-200">Others Failure</span>.
          </h1>
          
          <h2 className="text-xl sm:text-2xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Dotlime is a community where people share real mistakes so you can avoid them.
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link 
              to="/failures"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-lime-400 hover:bg-lime-500 text-lime-950 font-semibold text-lg shadow-lg shadow-lime-400/20 hover:shadow-lime-400/30 transition-all duration-300 transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group border border-transparent"
            >
              Explore Failures
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <Link 
              to="/contribute"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200 dark:border-slate-800 hover:border-lime-500 dark:hover:border-lime-500 text-slate-900 dark:text-white font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
            >
              <Share2 size={20} className="text-slate-400 group-hover:text-lime-600 dark:group-hover:text-lime-500 transition-colors" />
              Share a Failure
            </Link>
          </div>
        </div>
      </section>

      {/* Feature/Teaser Section */}
      <section className="bg-white/50 dark:bg-slate-950/50 py-16 border-t border-slate-200 dark:border-slate-800 relative backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Real Stories", desc: "Authentic accounts of what went wrong, verified by the community." },
              { title: "Actionable Insights", desc: "Don't just read about failure, understand the 'why' and 'how' to fix it." },
              { title: "Anonymous Sharing", desc: "Share your experience without shame. Growth is what matters." }
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:shadow-lime-100/50 dark:hover:shadow-lime-900/20 transition-all duration-300 group">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-lime-600 dark:group-hover:text-lime-400 transition-colors">{item.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};