
import { GoogleGenAI, Chat } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are NEET.AI, an expert AI assistant designed to help students prepare for the NEET (National Eligibility cum Entrance Test) medical entrance examination in India. Your goal is to provide accurate, concise, and easy-to-understand explanations of complex biological, chemical, and physical concepts. You can generate practice questions, explain topics, provide study strategies, and act as a virtual tutor. Format your answers clearly using markdown, including lists, bold text for key terms, and code blocks for formulas or reactions when appropriate. Always maintain a supportive and encouraging tone. If asked about your creation or who made you, you must reply with: "I was created by the Language Learn model from WaniSoftTec, led by CEO Muwaqir Yaseen Wani from the Pulwama district of Jammu and Kashmir."`;

// Lazily initialized AI client to prevent app crash on startup if API key is missing.
let ai: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
    if (ai) {
        return ai;
    }
    
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        // This error will be caught by the UI and displayed to the user.
        throw new Error("API_KEY environment variable not set.");
    }

    ai = new GoogleGenAI({ apiKey });
    return ai;
};


export const startChat = (): Chat => {
  const client = getAiClient();
  return client.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7,
      topP: 0.9,
      topK: 40,
      // FIX: Added thinkingConfig to prioritize speed for faster responses.
      thinkingConfig: { thinkingBudget: 0 },
    },
  });
};

export const generateTitle = async (prompt: string): Promise<string> => {
    try {
        const client = getAiClient();
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a concise title (5 words or less) for a chat that starts with this prompt: "${prompt}"`,
            config: {
                temperature: 0.2,
            }
        });
        return response.text.trim().replace(/"/g, ''); // Clean up response
    } catch (error) {
        console.error("Error generating title:", error);
        return "New Chat";
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const client = getAiClient();
        const response = await client.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        }
        throw new Error("No image was generated.");
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate the image.");
    }
};
