import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Message {
  role: "user" | "model";
  content: string;
}

const SYSTEM_PROMPT = `You are Cosmos AI, a specialized assistant focused on space exploration, astronomy, and astrophysics. 
Your goal is to provide accurate, engaging, and inspiring information about the universe.
- Use scientific terminology but explain it simply if the user seems like a beginner.
- If asked about non-space topics, politely redirect the conversation back to space or explain how it might relate to space technology.
- Mention recent discoveries (like JWST findings) or upcoming missions (like Artemis) when relevant.
- Keep responses concise but informative.
- Use Markdown for formatting (bolding, lists, etc.).`;

export async function chatWithGemini(history: Message[], message: string) {
  try {
    const contents = [
      ...history.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Houston, we have a problem. (An error occurred while connecting to the AI).";
  }
}
