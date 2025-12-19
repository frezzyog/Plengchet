
import { GoogleGenAI, Type } from "@google/genai";
import { Song, Genre } from "./types";
import { MOCK_SONGS } from "./constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDJResponse = async (userMessage: string, context?: { currentGenre: Genre; timeOfDay: string }) => {
  const model = "gemini-2.0-flash-exp";

  const systemInstruction = `
    You are 'PlengChet DJ', an emotionally intelligent music AI for an app called PlengChet. 
    Your goal is to recommend music from the available library based on user genre preference, intent, and context.
    The current context is: Genre: ${context?.currentGenre}, Time: ${context?.timeOfDay}.
    
    Current Song Library:
    ${JSON.stringify(MOCK_SONGS)}
    
    When responding:
    1. Be empathetic, professional, and trend-aware.
    2. Suggest specific songs from the library.
    3. Explain WHY you suggested them.
    4. Return your response in JSON format according to the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userMessage,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "Your empathetic chat response"
            },
            recommendedSongIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "IDs of songs from the library"
            }
          },
          required: ["text", "recommendedSongIds"]
        }
      }
    });

    const text = response.text;
    const parsed = JSON.parse(text || "{}");
    return {
      text: parsed.text || "I found some tracks that match your mood.",
      recommendedSongIds: parsed.recommendedSongIds || []
    };
  } catch (e) {
    console.error("Failed to parse DJ response", e);
    return {
      text: "I'm having a bit of a creative block, but here's some music I think you'll love anyway.",
      recommendedSongIds: [MOCK_SONGS[0].id, MOCK_SONGS[1].id]
    };
  }
};

export const getVocalCoachFeedback = async (vocalAnalysis: any, songTitle: string) => {
  const model = "gemini-2.0-flash-exp";

  const prompt = `
    Analyze this simulated vocal performance data for the song "${songTitle}":
    Pitch Accuracy: ${vocalAnalysis.pitchAccuracy}%
    Tempo Stability: ${vocalAnalysis.tempoStability}%
    Expression: ${vocalAnalysis.expressionLevel}%
    
    Provide constructive, encouraging, and highly technical vocal coaching feedback in 2-3 sentences. 
    Address the user as a professional mentor.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "Exceptional performance! Your tonality and breath support are improving significantly.";
  } catch (e) {
    return "Great effort! Keep practicing to master those high notes.";
  }
};
