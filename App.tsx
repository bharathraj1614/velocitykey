import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Menu, Settings, Keyboard, BarChart2, Zap, 
  Code, Feather, FileText, Globe, Volume2, VolumeX, Hand, Play,
  Flame, Clipboard
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

import { VirtualKeyboard } from './components/VirtualKeyboard';
import { StatsDashboard } from './components/StatsDashboard';
import { generatePracticeText } from './services/geminiService';
import { 
  GameState, Mode, Stats, Theme 
} from './types';
import { 
  DEFAULT_TEXT, CYBERPUNK_THEME, ZEN_THEME, NEO_THEME 
} from './constants';

const App: React.FC = () => {
  // --- State ---
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [mode, setMode] = useState<Mode>(Mode.WORDS);
  const [currentTheme, setCurrentTheme] = useState<Theme>(CYBERPUNK_THEME);
  const [showHands, setShowHands] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  
  const [targetText, setTargetText] = useState<string>(DEFAULT_TEXT);
  const [userInput, setUserInput] = useState<string>("");
  const [startTime, setStartTime] = useState<number | null>(null);
  
  // Game Elements
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [shake, setShake] = useState(false); // Visual feedback for error

  const [stats, setStats] = useState<Stats>({
    wpm: 0, rawWpm: 0, accuracy: 100, correctChars: 0, incorrectChars: 0, missedChars: 0, timeElapsed: 0, maxCombo: 0, chartData: [], heatmap: {}
  });

  // Custom/AI Input State
  const [customTextBuffer, setCustomTextBuffer] = useState("");
  const [aiTopic, setAiTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const chartIntervalRef = useRef<number | null>(null);

  // --- Theme Application ---
  useEffect(() => {
    document.body.className = `${currentTheme.bg} ${currentTheme.text} transition-colors duration-500`;
  }, [currentTheme]);

  // --- Sound Logic ---
  const playSound = useCallback((type: 'correct' | 'error') => {
    if (!soundEnabled) return;
    
    // Simple synthesized sounds to avoid asset dependencies
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'correct') {
      // Mechanical "Thock" attempt (short decay, lower freq)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      osc.start(now);
      osc.stop(now + 0.05);
    } else {
      // Error "Thud"
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.1);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      
      osc.start(now);
      osc.stop(now + 0.15);
    }
  }, [soundEnabled]);

  // --- Game Logic ---

  const calculateStats = useCallback(() => {
    if (!startTime) return;
    const now = Date.now();
    const durationMin = (now - startTime) / 60000;
    
    // Calculate Correct/Incorrect
    let correct = 0;
    let incorrect = 0;
    const inputLen = userInput.length;
    
    for (let i = 0; i < inputLen; i++) {
      if (userInput[i] === targetText[i]) correct++;
      else incorrect++;
    }

    const wpm = correct / 5 / durationMin;
    const rawWpm = inputLen / 5 / durationMin;
    const accuracy = inputLen > 0 ? (correct / inputLen) * 100 : 100;

    setStats(prev => ({
      ...prev,
      wpm: Math.max(0, wpm),
      rawWpm: Math.max(0, rawWpm),
      accuracy,
      correctChars: correct,
      incorrectChars: incorrect,
      timeElapsed: (now - startTime) / 1000,
      maxCombo: Math.max(prev.maxCombo, combo)
    }));

    return { wpm, rawWpm };
  }, [startTime, userInput, targetText, combo]);

  // Chart Data Update
  useEffect(() => {
    if (gameState === GameState.TYPING && startTime) {
      chartIntervalRef.current = window.setInterval(() => {
        const currentStats = calculateStats();
        if (currentStats) {
          setStats(prev => ({
            ...prev,
            chartData: [...prev.chartData, { 
              time: Math.round((Date.now() - startTime) / 1000), 
              wpm: Math.round(currentStats.wpm),
              raw: Math.round(currentStats.rawWpm)
            }]
          }));
        }
      }, 1000);
    } else {
      if (chartIntervalRef.current) clearInterval(chartIntervalRef.current);
    }
    return () => {
      if (chartIntervalRef.current) clearInterval(chartIntervalRef.current);
    };
  }, [gameState, startTime, calculateStats]);

  const finishGame = useCallback(() => {
    setGameState(GameState.RESULTS);
    if (timerRef.current) clearInterval(timerRef.current);
    if (chartIntervalRef.current) clearInterval(chartIntervalRef.current);
    calculateStats();
  }, [calculateStats]);

  // Check for completion
  useEffect(() => {
    if (gameState === GameState.TYPING) {
      if (userInput.length === targetText.length) {
        finishGame();
      }
    }
  }, [userInput, targetText, gameState, finishGame]);

  const handleStart = () => {
    setUserInput("");
    setStartTime(Date.now());
    setGameState(GameState.TYPING);
    setCombo(0);
    setMaxCombo(0);
    setStats({
      wpm: 0, rawWpm: 0, accuracy: 100, correctChars: 0, incorrectChars: 0, missedChars: 0, timeElapsed: 0, maxCombo: 0, chartData: [], heatmap: {}
    });
    
    // Focus invisible input
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (gameState !== GameState.TYPING) return;

    // Check last character typed
    if (val.length > userInput.length) {
      const charIndex = val.length - 1;
      const typedChar = val[charIndex];
      const targetChar = targetText[charIndex];
      
      const isCorrect = typedChar === targetChar;

      // Sound
      playSound(isCorrect ? 'correct' : 'error');

      // Combo & Visuals
      if (isCorrect) {
        setCombo(prev => prev + 1);
        setMaxCombo(prev => Math.max(prev, combo + 1));
      } else {
        setCombo(0);
        setShake(true);
        setTimeout(() => setShake(false), 300);

        // Heatmap
         setStats(prev => ({
          ...prev,
          heatmap: {
            ...prev.heatmap,
            [targetChar.toLowerCase()]: (prev.heatmap[targetChar.toLowerCase()] || 0) + 1
          }
        }));
      }
    } else if (val.length < userInput.length) {
      // Backspace logic - maybe penalty combo?
      // For now, no combo penalty on backspace, just sound
      playSound('correct'); 
    }

    setUserInput(val);
  };

  const handleGenerateText = async () => {
    if (!aiTopic.trim() && mode === Mode.AI_GENERATED) return;
    setIsGenerating(true);
    
    let genMode: 'story' | 'code' | 'facts' = 'story';
    if (mode === Mode.CODE) genMode = 'code';
    
    const text = await generatePracticeText(aiTopic, genMode);
    setTargetText(text);
    setIsGenerating(false);
    handleStart(); 
  };

  const handleCustomTextSubmit = () => {
    const text = customTextBuffer.trim() || DEFAULT_TEXT;
    setTargetText(text);
    handleStart();
  };

  // --- Rendering ---

  const renderChar = (char: string, index: number) => {
    let statusClass = "opacity-50"; 
    let isCursor = false;

    if (index < userInput.length) {
      if (userInput[index] === char) {
        statusClass = currentTheme.primary; // correct
      } else {
        statusClass = currentTheme.error + " underline decoration-2 underline-offset-4"; // incorrect
      }
    } else if (index === userInput.length) {
      statusClass = "text-white opacity-100 bg-white/20"; // active
      isCursor = true;
    }

    return (
      <span key={index} className={`relative inline-block ${statusClass} rounded-sm px-[1px]`}>
        {char === ' ' ? '\u00A0' : char}
        {isCursor && (
          <span className={`absolute left-0 -bottom-1 w-full h-[3px] ${currentTheme.name === 'Neobrutalism' ? 'bg-black' : 'bg-blue-400'} animate-pulse`}></span>
        )}
      </span>
    );
  };

  const calculateProgress = () => {
    if (!targetText) return 0;
    return Math.min(100, (userInput.length / targetText.length) * 100);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center ${currentTheme.font} transition-all duration-300 relative overflow-hidden`}>
      
      {/* Progress Bar (Fixed Top) */}
      {gameState === GameState.TYPING && (
        <div className="fixed top-0 left-0 w-full h-1 bg-white/10 z-50">
          <div 
            className={`h-full ${currentTheme.name === 'Neobrutalism' ? 'bg-black' : 'bg-gradient-to-r from-blue-500 to-purple-500'} transition-all duration-200 ease-out`}
            style={{ width: `${calculateProgress()}%` }}
          />
        </div>
      )}

      {/* --- Header & Nav --- */}
      <nav className={`w-full p-6 flex justify-between items-center z-20 ${currentTheme.name === 'Neobrutalism' ? 'border-b-4 border-black bg-white' : ''}`}>
        <div className="flex items-center gap-3">
          <Zap size={32} className={currentTheme.primary} />
          <h1 className="text-2xl font-bold tracking-tighter">VelocityKey</h1>
        </div>
        
        {/* Actions & Theme */}
        <div className="flex items-center gap-4">
           {/* Sound Toggle */}
           <button
             onClick={() => setSoundEnabled(!soundEnabled)}
             className={`p-2 rounded-lg transition-all ${soundEnabled ? (currentTheme.name === 'Neobrutalism' ? 'bg-black text-white' : 'bg-white/10 text-white') : 'opacity-50 hover:opacity-100'}`}
             title={soundEnabled ? "Mute Sounds" : "Enable Sounds"}
           >
             {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
           </button>

           {/* Ghost Hand Toggle */}
           <button
             onClick={() => setShowHands(!showHands)}
             className={`p-2 rounded-lg transition-all ${showHands ? (currentTheme.name === 'Neobrutalism' ? 'bg-black text-white' : 'bg-white/10 text-white') : 'opacity-50 hover:opacity-100'}`}
             title="Toggle Ghost Hands"
           >
             <Hand size={20} />
           </button>

           {/* Theme Switcher */}
           <div className="flex gap-2">
             {[CYBERPUNK_THEME, ZEN_THEME, NEO_THEME].map(t => (
               <button 
                  key={t.name}
                  onClick={() => setCurrentTheme(t)}
                  className={`w-6 h-6 rounded-full border border-white/20 ${t.name === 'Zen Garden' ? 'bg-gray-200' : t.name === 'Neobrutalism' ? 'bg-white border-black border-2' : 'bg-slate-800'}`}
                  title={t.name}
               />
             ))}
           </div>
        </div>
      </nav>

      {/* --- Main Content Area --- */}
      <main className="flex-1 w-full max-w-5xl flex flex-col items-center justify-center relative p-4">
        
        {/* Background Particles/Decorations */}
        {currentTheme.name === 'Cyberpunk' && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-20">
             <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full blur-[128px]"></div>
             <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full blur-[128px]"></div>
          </div>
        )}

        {/* --- MENU STATE --- */}
        {gameState === GameState.MENU && (
          <div className="z-10 w-full max-w-2xl animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Standard Mode */}
                <div 
                  onClick={() => { setMode(Mode.WORDS); setTargetText(DEFAULT_TEXT); handleStart(); }}
                  className={`
                    cursor-pointer p-8 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl group
                    ${currentTheme.name === 'Neobrutalism' ? 'bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-md'}
                  `}
                >
                  <Keyboard size={40} className={`mb-4 ${currentTheme.primary}`} />
                  <h3 className="text-xl font-bold mb-2">Classic Mode</h3>
                  <p className={`text-sm ${currentTheme.sub}`}>Refine your speed with standard paragraphs.</p>
                </div>

                {/* Code Mode */}
                <div 
                  onClick={() => { setMode(Mode.CODE); setGameState(GameState.GENERATING); }}
                  className={`
                    cursor-pointer p-8 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl group
                    ${currentTheme.name === 'Neobrutalism' ? 'bg-[#a3e635] text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-md'}
                  `}
                >
                  <Code size={40} className={`mb-4 ${currentTheme.name === 'Neobrutalism' ? 'text-black' : currentTheme.primary}`} />
                  <h3 className="text-xl font-bold mb-2">Code Dojo</h3>
                  <p className={`text-sm ${currentTheme.name === 'Neobrutalism' ? 'text-black/70' : currentTheme.sub}`}>Practice syntax for Python, JS, and more.</p>
                </div>

                {/* AI Gen Mode */}
                <div 
                  onClick={() => { setMode(Mode.AI_GENERATED); setGameState(GameState.GENERATING); }}
                  className={`
                     cursor-pointer p-8 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl group
                     ${currentTheme.name === 'Neobrutalism' ? 'bg-[#f472b6] text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-gradient-to-r from-blue-900/40 to-purple-900/40 border-white/10 hover:border-blue-400/50 backdrop-blur-md'}
                  `}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <Globe size={40} className={currentTheme.name === 'Neobrutalism' ? 'text-black' : 'text-purple-400'} />
                    <div>
                      <h3 className="text-xl font-bold">AI Generation</h3>
                      <p className={`text-sm ${currentTheme.name === 'Neobrutalism' ? 'text-black/70' : currentTheme.sub}`}>"Generate a story about space pirates..."</p>
                    </div>
                  </div>
                </div>

                {/* Custom Paste Mode */}
                <div 
                  onClick={() => { setMode(Mode.PASTE); setGameState(GameState.PASTING); setCustomTextBuffer(""); }}
                  className={`
                     cursor-pointer p-8 rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl group
                     ${currentTheme.name === 'Neobrutalism' ? 'bg-[#fbbf24] text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'bg-white/5 border-white/10 hover:bg-white/10 backdrop-blur-md'}
                  `}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <Clipboard size={40} className={currentTheme.name === 'Neobrutalism' ? 'text-black' : 'text-yellow-400'} />
                    <div>
                      <h3 className="text-xl font-bold">Custom Text</h3>
                      <p className={`text-sm ${currentTheme.name === 'Neobrutalism' ? 'text-black/70' : currentTheme.sub}`}>Paste your own book, article, or code.</p>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        )}

        {/* --- GENERATING STATE --- */}
        {gameState === GameState.GENERATING && (
           <div className={`z-10 p-8 rounded-2xl w-full max-w-lg ${currentTheme.name === 'Neobrutalism' ? 'bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]' : 'bg-slate-900/90 border border-white/10 backdrop-blur-xl'}`}>
              <h2 className="text-2xl font-bold mb-4">
                {mode === Mode.CODE ? "What language?" : "What topic?"}
              </h2>
              <input 
                type="text" 
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={mode === Mode.CODE ? "e.g., Python Lists, React Hooks" : "e.g., Cyberpunk City, Ancient Rome"}
                className={`w-full p-4 rounded-xl mb-4 bg-transparent border-2 outline-none ${currentTheme.name === 'Neobrutalism' ? 'border-black' : 'border-white/20 focus:border-blue-500'}`}
              />
              <button 
                disabled={isGenerating}
                onClick={handleGenerateText}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${isGenerating ? 'opacity-50' : 'hover:scale-[1.02]'} ${currentTheme.name === 'Neobrutalism' ? 'bg-black text-white' : 'bg-primary text-white'}`}
              >
                {isGenerating ? "Generating..." : "Let's Type"}
              </button>
              <button 
                onClick={() => setGameState(GameState.MENU)}
                className="w-full mt-4 text-sm opacity-50 hover:opacity-100"
              >
                Cancel
              </button>
           </div>
        )}

         {/* --- PASTING STATE --- */}
         {gameState === GameState.PASTING && (
           <div className={`z-10 p-8 rounded-2xl w-full max-w-2xl ${currentTheme.name === 'Neobrutalism' ? 'bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]' : 'bg-slate-900/90 border border-white/10 backdrop-blur-xl'}`}>
              <h2 className="text-2xl font-bold mb-4">Paste Your Content</h2>
              <textarea 
                value={customTextBuffer}
                onChange={(e) => setCustomTextBuffer(e.target.value)}
                placeholder="Paste your text here..."
                className={`w-full h-64 p-4 rounded-xl mb-4 bg-transparent border-2 outline-none resize-none ${currentTheme.name === 'Neobrutalism' ? 'border-black' : 'border-white/20 focus:border-blue-500 font-mono text-sm'}`}
              />
              <div className="flex gap-4">
                <button 
                  onClick={handleCustomTextSubmit}
                  disabled={!customTextBuffer.trim()}
                  className={`flex-1 py-4 rounded-xl font-bold text-lg transition-all ${!customTextBuffer.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'} ${currentTheme.name === 'Neobrutalism' ? 'bg-black text-white' : 'bg-primary text-white'}`}
                >
                  Start Typing
                </button>
                <button 
                  onClick={() => setGameState(GameState.MENU)}
                  className={`px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-[1.02] ${currentTheme.name === 'Neobrutalism' ? 'bg-white border-2 border-black text-black' : 'bg-white/10 text-white'}`}
                >
                  Cancel
                </button>
              </div>
           </div>
        )}

        {/* --- TYPING STATE --- */}
        {gameState === GameState.TYPING && (
          <div className={`w-full flex flex-col items-center z-10 animate-fade-in-up ${shake ? 'animate-shake' : ''}`}>
            
            {/* Live Stats */}
            <div className="flex justify-center items-center gap-12 mb-12 w-full">
               <div className="flex flex-col items-center">
                 <span className="text-3xl font-mono">{Math.round(stats.wpm)}</span>
                 <span className="text-xs opacity-50">WPM</span>
               </div>
               
               {/* Combo Counter */}
               {combo > 5 && (
                 <div className={`flex flex-col items-center animate-bounce ${currentTheme.name === 'Neobrutalism' ? 'text-black' : 'text-orange-500'}`}>
                    <div className="flex items-center gap-1">
                      <Flame size={24} fill="currentColor" />
                      <span className="text-3xl font-bold italic">{combo}</span>
                    </div>
                    <span className="text-xs opacity-50">COMBO</span>
                 </div>
               )}

               <div className="flex flex-col items-center">
                 <span className="text-3xl font-mono">{Math.round(stats.accuracy)}%</span>
                 <span className="text-xs opacity-50">ACC</span>
               </div>
            </div>

            {/* The Text Area */}
            <div 
              className="relative w-full text-3xl leading-relaxed font-mono break-words outline-none"
              onClick={() => inputRef.current?.focus()}
            >
              {/* Ghost/Overlay Text */}
              <div className="pointer-events-none select-none">
                {targetText.split('').map((char, idx) => renderChar(char, idx))}
              </div>

              {/* Hidden Input for Mobile/IME support */}
              <input 
                ref={inputRef}
                type="text"
                className="absolute top-0 left-0 w-full h-full opacity-0 cursor-default"
                value={userInput}
                onChange={handleInputChange}
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
              />
            </div>

            {/* Helper Keyboard */}
            <div className="mt-12 opacity-80 scale-90 md:scale-100 origin-top">
              <VirtualKeyboard 
                activeChar={targetText[userInput.length] || ''} 
                theme={currentTheme}
                heatmap={stats.heatmap}
                showHands={showHands}
              />
            </div>

            <button 
              onClick={() => { setGameState(GameState.MENU); }}
              className="mt-8 opacity-50 hover:opacity-100 text-sm"
            >
              ESC to Exit
            </button>
          </div>
        )}

        {/* --- RESULTS STATE --- */}
        {gameState === GameState.RESULTS && (
          <StatsDashboard 
            stats={stats} 
            theme={currentTheme} 
            onRestart={() => setGameState(GameState.MENU)} 
          />
        )}

      </main>
    </div>
  );
};

export default App;