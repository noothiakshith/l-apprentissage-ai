import { GoogleGenAI, Type } from "@google/genai";
import { ModuleContent, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export const generatePersonalizedModule = async (user: UserProfile, moduleId: number): Promise<ModuleContent> => {
  const model = "gemini-3.1-pro-preview";
  const prompt = `
    Generate a personalized French learning module (Module ${moduleId}) for a user with the following profile:
    - Current Level: A2/B1
    - Weak Areas: ${user.weakAreas.join(", ")}
    - Category Scores: ${JSON.stringify(user.scores)}
    
    The module should focus on reinforcing their weak areas while introducing new intermediate concepts.
    Ensure the content is unique and creative, avoiding repetitive patterns from previous modules.
    Include 3 lessons, 5 exercises, and a quiz with 5 questions.
    IMPORTANT: All educational content (lesson titles, lesson content, exercise questions, quiz questions, and options) MUST be in French.
    Return the response in the specified JSON format.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          title: { type: Type.STRING },
          lessons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["vocabulary", "grammar", "listening", "speaking", "writing"] }
              },
              required: ["id", "title", "content", "type"]
            }
          },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["mcq", "fill-in-the-blank", "translation"] },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["id", "question", "type", "correctAnswer", "explanation"]
            }
          },
          quiz: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    question: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["mcq", "fill-in-the-blank", "listening", "speaking", "writing"] },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.STRING }
                  },
                  required: ["id", "question", "type"]
                }
              }
            },
            required: ["questions"]
          }
        },
        required: ["id", "title", "lessons", "exercises", "quiz"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return { ...result, isPersonalized: true };
};

export const getTutorResponse = async (message: string, user: UserProfile, history: { role: string, text: string }[]) => {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are a helpful French tutor. The user is at level A1-B2. 
      Their weak areas are: ${user.weakAreas.join(", ")}.
      Always respond in a mix of French and English to help them learn.
      Correct their French mistakes gently.
      Keep responses concise and encouraging.`
    }
  });

  // Convert history to Gemini format
  const contents = history.map(h => ({
    role: h.role === 'user' ? 'user' : 'model',
    parts: [{ text: h.text }]
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [...contents, { role: 'user', parts: [{ text: message }] }]
  });

  return response.text;
};

export const evaluateWriting = async (text: string, prompt: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Evaluate the following French writing response for the prompt: "${prompt}".
    Text: "${text}"
    Provide a score (0-100), corrections, and feedback in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          corrections: { type: Type.ARRAY, items: { type: Type.STRING } },
          feedback: { type: Type.STRING }
        },
        required: ["score", "corrections", "feedback"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};
