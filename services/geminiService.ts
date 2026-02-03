
import { GoogleGenAI, Type } from "@google/genai";
import { BillAnalysis } from "../types";

export async function analyzeEnergyBill(imageBase64: string): Promise<BillAnalysis> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analise esta conta de energia e extraia:
    1. Nome da concessionária.
    2. Média de consumo mensal em kWh (olhe o histórico de 12 meses).
    3. Valor aproximado da última conta em Reais.
    
    Baseado nisso, calcule para um sistema fotovoltaico:
    - suggestedSystemSize: Tamanho do sistema em kWp para suprir 100% da carga.
    - estimatedPanels: Número de painéis (considere painéis de 550W).
    - estimatedSavings: Economia mensal estimada em Reais (considere tarifa média de R$ 0.95/kWh).
    - paybackYears: Tempo de retorno (ROI) estimado em anos.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          provider: { type: Type.STRING },
          averageConsumption: { type: Type.NUMBER },
          monthlyCost: { type: Type.NUMBER },
          suggestedSystemSize: { type: Type.NUMBER },
          estimatedPanels: { type: Type.INTEGER },
          estimatedSavings: { type: Type.NUMBER },
          paybackYears: { type: Type.NUMBER }
        },
        required: ["provider", "averageConsumption", "monthlyCost", "suggestedSystemSize", "estimatedPanels", "estimatedSavings", "paybackYears"]
      }
    }
  });

  return JSON.parse(response.text.trim());
}
