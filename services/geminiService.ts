
import { GoogleGenAI, Type } from "@google/genai";
import { BrowAnalysis } from "../types";

// Always use process.env.API_KEY directly as per SDK guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeBrowImage = async (base64Image: string): Promise<BrowAnalysis> => {
  const model = 'gemini-3-flash-preview';

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: `You are a world-class professional eyebrow artist and facial anatomy expert. 
          Analyze this photo and provide precise mapping points for the perfect eyebrow design based on the Golden Ratio and the individual's facial structure.
          Identify the start point (inner corner), arch point (highest peak), tail point (outer corner), and base point (start of the bottom line).
          Provide coordinates as normalized floats between 0 and 1.
          Also provide a professional recommendation, a symmetry score (0-100), and specific design details.`
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendation: { type: Type.STRING },
          symmetryScore: { type: Type.NUMBER },
          points: {
            type: Type.OBJECT,
            properties: {
              start: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  label: { type: Type.STRING }
                },
                required: ['x', 'y', 'label']
              },
              arch: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  label: { type: Type.STRING }
                },
                required: ['x', 'y', 'label']
              },
              tail: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  label: { type: Type.STRING }
                },
                required: ['x', 'y', 'label']
              },
              base: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                  label: { type: Type.STRING }
                },
                required: ['x', 'y', 'label']
              }
            },
            required: ['start', 'arch', 'tail', 'base']
          },
          details: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ['recommendation', 'symmetryScore', 'points', 'details']
      }
    }
  });

  try {
    // response.text is a property, not a method
    const data = JSON.parse(response.text || '{}');
    return data as BrowAnalysis;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Analysis failed. Please try again with a clearer photo.");
  }
};
