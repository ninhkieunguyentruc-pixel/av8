
import React from 'react';
import { QuizStats } from '../types';

interface HeaderProps {
  stats: QuizStats;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ stats, onReset }) => {
  return (
    <header className="bg-white border-b border-blue-200 sticky top-0 z-50 shadow-md">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          {/* Thương hiệu Ninh Kiều */}
          <span className="text-pink-500 font-black text-2xl tracking-tighter mr-4 drop-shadow-sm">
            Ninh Kiều
          </span>
          
          <div className="hidden sm:flex items-center space-x-2 border-l border-slate-200 pl-4">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-graduation-cap text-white text-sm"></i>
            </div>
            <h1 className="text-lg font-bold text-blue-900">
              Anh Văn 8 Master
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-5">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Điểm số</span>
            <span className="text-base sm:text-lg font-black text-blue-800 leading-none">{stats.correct}/{stats.total}</span>
          </div>
          <div className="h-8 w-px bg-slate-200"></div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chuỗi</span>
            <div className="flex items-center space-x-1 text-orange-500 leading-none">
              <i className="fas fa-fire text-sm"></i>
              <span className="text-base sm:text-lg font-black">{stats.streak}</span>
            </div>
          </div>
          <button 
            onClick={onReset}
            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100"
            title="Làm lại từ đầu"
          >
            <i className="fas fa-sync-alt text-sm"></i>
          </button>
        </div>
      </div>
    </header>
  );
};
