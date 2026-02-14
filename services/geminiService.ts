import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Safely initialize Gemini. If no key, we will handle it gracefully in the UI.
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generatePracticeText = async (topic: string, mode: 'story' | 'code' | 'facts'): Promise<string> => {
  if (!ai) {
    console.warn("No API Key found. Returning default text.");
    return "API Key missing. Please provide a valid Gemini API Key to generate custom text. For now, practice with this default sentence.";
  }

  try {
    let prompt = "";
    if (mode === 'code') {
      prompt = `Generate a valid, compile-ready code snippet in ${topic || 'Python'} for a beginner to practice typing. Do not include markdown backticks. Just the code. Keep it under 15 lines.`;
    } else if (mode === 'facts') {
      prompt = `Generate a paragraph of interesting facts about ${topic || 'science'}. Keep it under 60 words. No bullet points, just continuous text.`;
    } else {
      prompt = `Write a short, engaging story about ${topic || 'a futuristic city'}. Keep it under 60 words.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    const text = response.text;
    return text ? text.trim() : "Failed to generate text.";
  } catch (error) {
    console.error("Gemini generation error:", error);
    return "Error connecting to AI service. Please try again later.";
  }
};