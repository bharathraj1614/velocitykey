import React from 'react';
import { Stats, Theme } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RefreshCw, Play, Share2 } from 'lucide-react';

interface StatsDashboardProps {
  stats: Stats;
  theme: Theme;
  onRestart: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ stats, theme, onRestart }) => {
  const isNeo = theme.name === 'Neobrutalism';

  return (
    <div className={`w-full max-w-4xl animate-fade-in ${isNeo ? 'font-bold' : ''}`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'WPM', value: Math.round(stats.wpm), sub: 'Words Per Minute' },
          { label: 'ACC', value: `${Math.round(stats.accuracy)}%`, sub: 'Accuracy' },
          { label: 'RAW', value: Math.round(stats.rawWpm), sub: 'Raw WPM' },
          { label: 'TIME', value: `${Math.round(stats.timeElapsed)}s`, sub: 'Duration' },
        ].map((item, idx) => (
          <div key={idx} className={`
            p-6 rounded-2xl flex flex-col items-center justify-center
            ${isNeo ? 'bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-white/5 backdrop-blur-md border border-white/10'}
          `}>
            <span className={`text-4xl ${theme.primary} mb-2`}>{item.value}</span>
            <span className={`text-xs uppercase tracking-widest ${theme.sub}`}>{item.label}</span>
            <span className="text-[10px] opacity-50">{item.sub}</span>
          </div>
        ))}
      </div>

      <div className={`
        w-full h-64 p-4 rounded-2xl mb-8
        ${isNeo ? 'bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-white/5 backdrop-blur-md border border-white/10'}
      `}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={stats.chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={isNeo ? '#000' : '#334155'} opacity={0.2} />
            <XAxis dataKey="time" hide />
            <YAxis stroke={isNeo ? '#000' : '#94a3b8'} fontSize={12} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: isNeo ? '#fff' : '#1e293b', 
                borderColor: isNeo ? '#000' : '#334155',
                color: isNeo ? '#000' : '#fff'
              }} 
            />
            <Line 
              type="monotone" 
              dataKey="wpm" 
              stroke={theme.name === 'Cyberpunk' ? '#f472b6' : '#3b82f6'} 
              strokeWidth={3} 
              dot={false} 
            />
            <Line 
              type="monotone" 
              dataKey="raw" 
              stroke={isNeo ? '#000' : '#64748b'} 
              strokeWidth={2} 
              strokeDasharray="5 5" 
              dot={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={onRestart}
          className={`
            px-8 py-3 rounded-xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95
            ${isNeo ? 'bg-[#a3e635] text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-primary text-white shadow-lg shadow-blue-500/20'}
          `}
        >
          <RefreshCw size={20} />
          <span>Next Test</span>
        </button>
      </div>
    </div>
  );
};