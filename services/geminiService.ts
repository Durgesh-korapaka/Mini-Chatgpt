
import { GoogleGenAI, Type } from "@google/genai";
import { AIMessageContent } from '../types';

// This is a placeholder check. In a real environment, the API key would be set.
const apiKey = process.env.API_KEY || "YOUR_API_KEY";
if (apiKey === "YOUR_API_KEY") {
  console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    description: {
      type: Type.STRING,
      description: "A brief, informative description related to the user's query.",
    },
    table: {
      type: Type.OBJECT,
      description: "Tabular data related to the query. Optional.",
      properties: {
        headers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Column headers for the table."
        },
        rows: {
          type: Type.ARRAY,
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING, // Keep it simple for mock data
              description: "Cell value"
            },
          },
           description: "Row data for the table."
        },
      },
      required: ['headers', 'rows']
    },
  },
  required: ['description']
};

export const generateChatResponse = async (prompt: string): Promise<AIMessageContent> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Based on the user prompt "${prompt}", generate a relevant, brief description and a sample table of data. If a table is not applicable, create a simple one with placeholder information related to the topic. Ensure the JSON output is valid.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonString = response.text;
    const parsedResponse = JSON.parse(jsonString);

    // Basic validation
    if (parsedResponse.description && typeof parsedResponse.description === 'string') {
        return parsedResponse as AIMessageContent;
    } else {
        throw new Error("Invalid response structure from Gemini API");
    }

  } catch (error) {
    console.error("Error generating chat response:", error);
    // Fallback response
    return {
      description: "I'm sorry, I couldn't process that request. Here's some example data.",
      table: {
        headers: ["Column 1", "Column 2", "Column 3"],
        rows: [
          ["Data A", "Data B", "Data C"],
          ["Data D", "Data E", "Data F"],
        ],
      },
    };
  }
};


export const generateSessionTitle = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate a short, concise title (4 words max) for a chat conversation that starts with this prompt: "${prompt}"`,
        });
        return response.text.trim().replace(/"/g, ''); // Clean up quotes
    } catch (error) {
        console.error("Error generating session title:", error);
        return "New Chat";
    }
}
