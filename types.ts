export enum GameState {
  MENU = 'MENU',
  TYPING = 'TYPING',
  RESULTS = 'RESULTS',
  GENERATING = 'GENERATING',
  PASTING = 'PASTING'
}

export enum Mode {
  TIME = 'TIME',
  WORDS = 'WORDS',
  ZEN = 'ZEN',
  CODE = 'CODE',
  AI_GENERATED = 'AI_GENERATED',
  PASTE = 'PASTE'
}

export interface Stats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  missedChars: number;
  timeElapsed: number;
  maxCombo: number;
  chartData: { time: number; wpm: number; raw: number }[];
  heatmap: Record<string, number>; // char -> error count
}

export interface Theme {
  name: string;
  bg: string;
  text: string;
  primary: string;
  sub: string;
  error: string;
  font: string;
}

export interface KeyMap {
  [key: string]: string[]; // key -> classes
}