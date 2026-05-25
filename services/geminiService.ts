
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIProjectBrief } from "../types";

const modelId = "gemini-3-flash-preview";

export const generateProjectBrief = async (userIdea: string, language: string = 'ru'): Promise<AIProjectBrief> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
      console.warn("Gemini API Key is missing or is still set to PLACEHOLDER_API_KEY. Please set GEMINI_API_KEY in your environment variables.");
      throw new Error("API Key is missing or invalid.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: "Professional executive summary.",
        },
        technologies: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Tech stack list.",
        },
        estimatedTimeline: {
          type: Type.STRING,
          description: "Timeline (e.g. '4-6 weeks').",
        },
        keyFeatures: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Key features list.",
        },
      },
      required: ["summary", "technologies", "estimatedTimeline", "keyFeatures"],
    };

    const prompt = `
      You are a Senior Technical Product Manager at Zero Digital.
      Analyze the following project idea and generate a structured project brief.
      
      Project Idea: "${userIdea}"
    `;

    const systemInstruction = `You are an expert digital strategist. Always respond in ${language === 'kg' ? 'Kyrgyz' : language === 'en' ? 'English' : 'Russian'}.`;

    const result = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: systemInstruction,
      },
    });

    const text = result.text;
    if (!text) {
      throw new Error("No response generated");
    }

    return JSON.parse(text) as AIProjectBrief;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
