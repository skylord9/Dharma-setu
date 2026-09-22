import React, { useState, useEffect } from 'react';
import { ArrowUp, Share2, Check } from 'lucide-react';

export const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-2">
      {/* Quick Share Button */}
      <button
        onClick={handleShare}
        className="p-3 rounded-full bg-slate-900/90 text-cyan-400 hover:text-white border border-cyan-500/40 hover:border-cyan-400 shadow-xl backdrop-blur-md transition-all hover:scale-110 active:scale-95 group relative"
        title="Share Event Link"
      >
        {copied ? <Check size={18} className="text-emerald-400" /> : <Share2 size={18} />}
        
        {copied && (
          <span className="absolute -top-9 right-0 px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[10px] whitespace-nowrap shadow-lg">
            Link Copied!
          </span>
        )}
      </button>

      {/* Scroll To Top Button */}
      <button
        onClick={scrollToTop}
        className="p-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/50 hover:scale-110 active:scale-95 transition-all"
        title="Scroll to Top"
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
};
