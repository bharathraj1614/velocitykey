import { Theme } from './types';

export const DEFAULT_TEXT = "The quick brown fox jumps over the lazy dog. Programming is the art of telling another human what one wants the computer to do. VelocityKey is designed to make you faster.";

export const CYBERPUNK_THEME: Theme = {
  name: 'Cyberpunk',
  bg: 'bg-slate-900',
  text: 'text-cyan-400',
  primary: 'text-yellow-400',
  sub: 'text-slate-500',
  error: 'text-red-500',
  font: 'font-mono'
};

export const ZEN_THEME: Theme = {
  name: 'Zen Garden',
  bg: 'bg-[#e0e5ec]',
  text: 'text-[#4a5568]',
  primary: 'text-[#48bb78]',
  sub: 'text-[#a0aec0]',
  error: 'text-[#e53e3e]',
  font: 'font-sans'
};

export const NEO_THEME: Theme = {
  name: 'Neobrutalism',
  bg: 'bg-white',
  text: 'text-black',
  primary: 'text-blue-600',
  sub: 'text-gray-400',
  error: 'text-red-600',
  font: 'font-bold font-mono'
};

export const QWERTY_LAYOUT = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']
];

export const KEY_TO_FINGER: Record<string, string> = {
  // Left Hand
  'q': 'l-pinky', 'a': 'l-pinky', 'z': 'l-pinky', '1': 'l-pinky',
  'w': 'l-ring', 's': 'l-ring', 'x': 'l-ring', '2': 'l-ring',
  'e': 'l-middle', 'd': 'l-middle', 'c': 'l-middle', '3': 'l-middle',
  'r': 'l-index', 'f': 'l-index', 'v': 'l-index', '4': 'l-index', 't': 'l-index', 'g': 'l-index', 'b': 'l-index', '5': 'l-index',
  
  // Right Hand
  'y': 'r-index', 'h': 'r-index', 'n': 'r-index', '6': 'r-index', 'u': 'r-index', 'j': 'r-index', 'm': 'r-index', '7': 'r-index',
  'i': 'r-middle', 'k': 'r-middle', ',': 'r-middle', '8': 'r-middle',
  'o': 'r-ring', 'l': 'r-ring', '.': 'r-ring', '9': 'r-ring',
  'p': 'r-pinky', ';': 'r-pinky', '/': 'r-pinky', '0': 'r-pinky', '[': 'r-pinky', ']': 'r-pinky', "'": 'r-pinky', '-': 'r-pinky', '=': 'r-pinky',
  
  // Thumbs
  ' ': 'thumbs'
};