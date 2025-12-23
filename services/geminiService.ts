
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartTaskBreakdown = async (projectName: string, taskTitle: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Forneça uma lista de 5 sub-tarefas concretas e acionáveis em PORTUGUÊS para o seguinte objetivo: "${taskTitle}" dentro do projeto "${projectName}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              priority: { type: Type.STRING, enum: ["low", "medium", "high"] }
            },
            required: ["title", "priority"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro na decomposição do Gemini:", error);
    return null;
  }
};

export const getProjectSummary = async (projectName: string, tasks: string[]) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Dê um resumo breve e motivador em PORTUGUÊS (máximo 2 frases) para um projeto chamado "${projectName}" que possui as seguintes tarefas: ${tasks.join(", ")}.`,
    });
    return response.text;
  } catch (error) {
    console.error("Erro no resumo do Gemini:", error);
    return "Continue o ótimo trabalho no seu projeto!";
  }
};
