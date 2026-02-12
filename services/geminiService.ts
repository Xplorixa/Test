import { GoogleGenAI, Type } from "@google/genai";
import { ProjectStructure } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize client
// Note: We create a new instance per call in the component to ensure latest key if it changes, 
// but for this structure we can export a helper function.

const SYSTEM_INSTRUCTION = `
You are a world-class Senior Python Architect. 
Your goal is to generate complete, production-ready Python project structures based on user requests.

Rules:
1. Always include a 'requirements.txt' file.
2. Always include a 'README.md' with setup instructions.
3. Use modern Python practices (type hinting, PEP 8).
4. Structure the code logically (e.g., separate 'src', 'tests', 'data' directories where appropriate).
5. The 'path' property in the JSON output should be the relative file path (e.g., "src/main.py").
6. Provide substantial, working code in the 'content' fields, not just placeholders.
`;

export const generatePythonProject = async (prompt: string): Promise<ProjectStructure> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is available.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingBudget: 2048 }, // Allow it to think about the architecture
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projectName: {
            type: Type.STRING,
            description: "A short, slug-friendly name for the project",
          },
          description: {
            type: Type.STRING,
            description: "A brief summary of what the project does",
          },
          files: {
            type: Type.ARRAY,
            description: "List of files in the project",
            items: {
              type: Type.OBJECT,
              properties: {
                path: {
                  type: Type.STRING,
                  description: "Relative path of the file (e.g., src/app.py)",
                },
                content: {
                  type: Type.STRING,
                  description: "Full source code content of the file",
                },
              },
              required: ["path", "content"],
            },
          },
        },
        required: ["projectName", "description", "files"],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response received from Gemini.");
  }

  try {
    return JSON.parse(text) as ProjectStructure;
  } catch (e) {
    console.error("Failed to parse JSON", e);
    throw new Error("Failed to parse project structure from AI response.");
  }
};
