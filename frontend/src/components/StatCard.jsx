import React from 'react';

export default function StatCard({ title, value, icon, description, colorClass }) {
  return (
    <div className="glass rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:translate-y-[-2px] hover:border-gray-300 dark:hover:border-white/15">
      {/* Decorative Glow */}
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] opacity-15 ${colorClass}`}></div>
      
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {title}
          </span>
          <span className="font-display font-extrabold text-2xl text-gray-900 dark:text-white">
            {value}
          </span>
        </div>
        
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${colorClass} shadow-md`}>
          {icon}
        </div>
      </div>
      
      {description && (
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 font-medium flex items-center gap-1">
          {description}
        </p>
      )}
    </div>
  );
}
