import React from 'react';
import { QWERTY_LAYOUT, KEY_TO_FINGER } from '../constants';
import { Theme } from '../types';

interface VirtualKeyboardProps {
  activeChar: string;
  theme: Theme;
  heatmap: Record<string, number>;
  showHands: boolean;
}

const HandSVG = ({ activeFinger, theme }: { activeFinger: string | undefined, theme: Theme }) => {
  const isLeftActive = (f: string) => activeFinger === f;
  const isRightActive = (f: string) => activeFinger === f;
  const isThumbActive = activeFinger === 'thumbs';
  
  const fingerClass = (isActive: boolean) => 
    `transition-all duration-200 ${isActive ? (theme.name === 'Neobrutalism' ? 'fill-black' : 'fill-blue-500 opacity-80') : 'fill-gray-400 opacity-20'}`;

  return (
    <svg viewBox="0 0 800 300" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] pointer-events-none z-20">
      {/* Left Hand */}
      <g transform="translate(150, 50) scale(0.8)">
         {/* Pinky */}
         <path d="M50,150 Q50,90 60,90 Q70,90 70,150" strokeWidth="2" className={fingerClass(isLeftActive('l-pinky'))} />
         <circle cx="60" cy="90" r="15" className={fingerClass(isLeftActive('l-pinky'))} />
         
         {/* Ring */}
         <path d="M80,150 Q80,60 90,60 Q100,60 100,150" className={fingerClass(isLeftActive('l-ring'))} />
         <circle cx="90" cy="60" r="16" className={fingerClass(isLeftActive('l-ring'))} />

         {/* Middle */}
         <path d="M110,150 Q110,40 120,40 Q130,40 130,150" className={fingerClass(isLeftActive('l-middle'))} />
         <circle cx="120" cy="40" r="16" className={fingerClass(isLeftActive('l-middle'))} />

         {/* Index */}
         <path d="M140,150 Q140,60 150,60 Q160,60 160,150" className={fingerClass(isLeftActive('l-index'))} />
         <circle cx="150" cy="60" r="16" className={fingerClass(isLeftActive('l-index'))} />

         {/* Thumb */}
         <path d="M180,180 Q210,160 220,170" stroke="currentColor" strokeWidth="5" fill="none" className={isThumbActive ? (theme.name === 'Neobrutalism' ? 'stroke-black' : 'stroke-blue-500') : 'stroke-gray-400 opacity-20'} />
         <circle cx="220" cy="170" r="12" className={fingerClass(isThumbActive)} />
         
         {/* Palm */}
         <path d="M50,150 L160,150 Q180,250 110,260 Q40,250 50,150" className="fill-gray-500 opacity-10" />
      </g>

      {/* Right Hand */}
      <g transform="translate(480, 50) scale(0.8)">
         {/* Pinky */}
         <path d="M240,150 Q240,90 230,90 Q220,90 220,150" className={fingerClass(isRightActive('r-pinky'))} />
         <circle cx="230" cy="90" r="15" className={fingerClass(isRightActive('r-pinky'))} />

         {/* Ring */}
         <path d="M210,150 Q210,60 200,60 Q190,60 190,150" className={fingerClass(isRightActive('r-ring'))} />
         <circle cx="200" cy="60" r="16" className={fingerClass(isRightActive('r-ring'))} />

         {/* Middle */}
         <path d="M180,150 Q180,40 170,40 Q160,40 160,150" className={fingerClass(isRightActive('r-middle'))} />
         <circle cx="170" cy="40" r="16" className={fingerClass(isRightActive('r-middle'))} />

         {/* Index */}
         <path d="M150,150 Q150,60 140,60 Q130,60 130,150" className={fingerClass(isRightActive('r-index'))} />
         <circle cx="140" cy="60" r="16" className={fingerClass(isRightActive('r-index'))} />

         {/* Thumb */}
         <path d="M110,180 Q80,160 70,170" stroke="currentColor" strokeWidth="5" fill="none" className={isThumbActive ? (theme.name === 'Neobrutalism' ? 'stroke-black' : 'stroke-blue-500') : 'stroke-gray-400 opacity-20'} />
         <circle cx="70" cy="170" r="12" className={fingerClass(isThumbActive)} />

         {/* Palm */}
         <path d="M130,150 L240,150 Q250,250 180,260 Q110,250 130,150" className="fill-gray-500 opacity-10" />
      </g>
    </svg>
  );
};

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ activeChar, theme, heatmap, showHands }) => {
  const getHeatColor = (char: string) => {
    const errors = heatmap[char] || 0;
    if (errors > 5) return 'bg-red-600 border-red-400';
    if (errors > 2) return 'bg-orange-500 border-orange-300';
    if (errors > 0) return 'bg-yellow-500 border-yellow-300';
    return theme.name === 'Zen Garden' ? 'bg-gray-200 border-gray-300' : 'bg-slate-800 border-slate-700';
  };

  const isActive = (key: string) => {
    return key === activeChar.toLowerCase();
  };
  
  const activeFinger = KEY_TO_FINGER[activeChar.toLowerCase()];

  return (
    <div className={`relative mt-8 select-none p-4 rounded-xl ${theme.name === 'Zen Garden' ? 'bg-white/50' : 'bg-black/20'} backdrop-blur-sm border ${theme.name === 'Neobrutalism' ? 'border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'border-white/5'}`}>
      
      {showHands && <HandSVG activeFinger={activeFinger} theme={theme} />}

      <div className="relative z-30 flex flex-col gap-2 items-center">
        {QWERTY_LAYOUT.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-2">
            {row.map((key) => {
              const active = isActive(key);
              const heatClass = getHeatColor(key);
              
              return (
                <div
                  key={key}
                  className={`
                    w-10 h-10 flex items-center justify-center rounded-lg text-sm font-bold uppercase transition-all duration-100
                    ${active ? 'scale-110 shadow-lg z-10' : ''}
                    ${active && theme.name !== 'Neobrutalism' ? 'bg-primary text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' : ''}
                    ${active && theme.name === 'Neobrutalism' ? 'bg-black text-white translate-x-[2px] translate-y-[2px]' : ''}
                    ${!active ? heatClass : ''}
                    ${!active && theme.name === 'Neobrutalism' ? 'border-2 border-black bg-white text-black' : ''}
                    ${!active && theme.name !== 'Neobrutalism' ? 'text-slate-400' : ''}
                  `}
                >
                  {key}
                </div>
              );
            })}
          </div>
        ))}
        {/* Spacebar */}
        <div className="mt-2">
          <div className={`
            w-64 h-10 rounded-lg flex items-center justify-center transition-all duration-100
            ${isActive(' ') ? 'scale-105 bg-primary text-white shadow-lg' : (theme.name === 'Neobrutalism' ? 'bg-white border-2 border-black' : 'bg-slate-800 border-slate-700')}
             border
          `}>
            <span className="opacity-50 text-xs">SPACE</span>
          </div>
        </div>
      </div>
    </div>
  );
};