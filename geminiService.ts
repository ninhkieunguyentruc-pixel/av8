
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, QuizType } from "./types";

// Always use process.env.API_KEY directly for initialization without fallbacks.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestions = async (type: QuizType): Promise<QuizQuestion[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 5 high-quality English multiple-choice questions for Grade 8 students (Vietnam curriculum) specifically for the category: ${type}. 
      Make them educational and relevant. Ensure the output is a valid JSON array matching the specified schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.OBJECT,
                properties: {
                  A: { type: Type.STRING },
                  B: { type: Type.STRING },
                  C: { type: Type.STRING },
                  D: { type: Type.STRING },
                },
                required: ["A", "B", "C", "D"]
              },
              answer: { type: Type.STRING, description: "Must be 'A', 'B', 'C', or 'D'" },
              meaning: { type: Type.STRING, description: "Short explanation in Vietnamese" }
            },
            required: ["id", "type", "question", "options", "answer", "meaning"]
          }
        }
      }
    });

    // Access text property directly from GenerateContentResponse
    const jsonStr = response.text;
    if (!jsonStr) return [];
    
    return JSON.parse(jsonStr) as QuizQuestion[];
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
};
