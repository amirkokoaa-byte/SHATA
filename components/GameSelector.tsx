import React from 'react';
import { GameType } from '../types';

interface Props {
  onSelect: (game: GameType) => void;
}

export const GameSelector: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-full space-y-12 animate-fade-in p-6">
      <div className="text-center space-y-2">
        <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-gold-400 to-gold-600 luxury-font">
          الأستاذ الكبير
        </h1>
        <h2 className="text-xl text-stone-400 tracking-widest uppercase">جناح الألعاب الفاخر</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* Chess Card */}
        <div 
            onClick={() => onSelect(GameType.CHESS)}
            className="group relative bg-stone-900 border border-stone-700 hover:border-gold-500 rounded-xl p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-gold-500/10 hover:-translate-y-1 overflow-hidden"
        >
            <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-9xl">♔</div>
            <h3 className="text-3xl font-bold text-stone-200 mb-2 group-hover:text-gold-400 transition-colors">الشطرنج</h3>
            <p className="text-stone-500 mb-6">أتقن لعبة الاستراتيجية الكلاسيكية. محرك كامل مع ذكاء اصطناعي.</p>
            <span className="text-gold-500 text-sm font-bold tracking-widest uppercase border-b border-transparent group-hover:border-gold-500 transition-all">العب الآن</span>
        </div>

        {/* Dominoes Card */}
        <div 
            onClick={() => onSelect(GameType.DOMINOES)}
            className="group relative bg-stone-900 border border-stone-700 hover:border-gold-500 rounded-xl p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-gold-500/10 hover:-translate-y-1 overflow-hidden"
        >
             <div className="absolute top-0 left-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-9xl rotate-90">⚅</div>
            <h3 className="text-3xl font-bold text-stone-200 mb-2 group-hover:text-gold-400 transition-colors">الدومينو</h3>
            <p className="text-stone-500 mb-6">لعبة القطع الخالدة. مجموعة الدومينو المزدوجة-ستة مع حساب النقاط تلقائياً.</p>
            <span className="text-gold-500 text-sm font-bold tracking-widest uppercase border-b border-transparent group-hover:border-gold-500 transition-all">العب الآن</span>
        </div>
      </div>

      <div className="text-stone-600 text-sm mt-12" dir="ltr">
        v1.0.0 • React Engine • Minimax AI
      </div>
    </div>
  );
};