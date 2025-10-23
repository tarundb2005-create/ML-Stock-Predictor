import { GoogleGenAI } from "@google/genai";
import type { StockPrediction, GeminiResponse, GroundingChunk } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Validates the structure of the parsed JSON from the Gemini API.
 * @param data The object to validate.
 * @returns True if the data is a valid GeminiResponse, otherwise false.
 */
const isValidGeminiResponse = (data: any): data is GeminiResponse => {
    return (
        data &&
        typeof data.analysis === 'string' &&
        typeof data.currentPrice === 'number' &&
        typeof data.riskAssessment === 'string' &&
        typeof data.keyInfluencer === 'string' &&
        typeof data.shortTermOutlook === 'string' &&
        typeof data.longTermOutlook === 'string' &&
        Array.isArray(data.predictions) &&
        (data.predictions.length === 0 || (typeof data.predictions[0].day === 'number' && typeof data.predictions[0].price === 'number'))
    );
};


/**
 * Fetches stock prediction data from the Gemini API using Google Search grounding.
 * @param ticker The stock ticker symbol.
 * @param exchange The stock exchange ('NSE' or 'BSE').
 * @returns A promise that resolves to a StockPrediction object.
 */
export const fetchStockPrediction = async (
  ticker: string,
  exchange: 'NSE' | 'BSE'
): Promise<StockPrediction> => {
  const prompt = `
    Perform a real-time financial analysis for the stock ticker "${ticker}" on India's "${exchange}" exchange. 
    Use your search capabilities to find the most recent, accurate data.

    Your entire response must be a single JSON object, and nothing else. Do not wrap it in markdown backticks.

    The JSON object must strictly adhere to the following structure:
    - "predictions": An array of 30 objects, each with "day" (integer 1-30) and "price" (number in INR). The prediction should be realistic based on current trends.
    - "analysis": A detailed 3-4 sentence analysis explaining the prediction rationale, based on searched data.
    - "currentPrice": The latest available closing price for the stock in INR. Verify this with your search tool.
    - "riskAssessment": A risk assessment starting with "Low Risk:", "Medium Risk:", or "High Risk:", followed by a justification.
    - "keyInfluencer": The single most important factor from your search influencing the stock in the next 30 days.
    - "shortTermOutlook": A brief outlook for the next 7 days.
    - "longTermOutlook": A brief outlook for the next 6 months.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const rawText = response.text.trim();
    let jsonText: string | null = null;

    // The model might wrap the JSON in markdown backticks. Let's try to extract it.
    const markdownMatch = rawText.match(/```(?:json)?([\s\S]*?)```/);
    if (markdownMatch && markdownMatch[1]) {
        jsonText = markdownMatch[1].trim();
    } else {
        // If no markdown, find the first '{' and last '}' to isolate the JSON object.
        // This helps strip any conversational text before or after the JSON.
        const firstBrace = rawText.indexOf('{');
        const lastBrace = rawText.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
            jsonText = rawText.substring(firstBrace, lastBrace + 1);
        }
    }
    
    if (!jsonText) {
        console.error("Could not find JSON in response:", rawText);
        throw new Error("Could not find a valid JSON object in the AI's response.");
    }

    let geminiResponse: GeminiResponse;
    try {
        geminiResponse = JSON.parse(jsonText);
    } catch (e) {
        console.error("Failed to parse cleaned JSON:", jsonText);
        throw new Error("AI returned invalid JSON. Please try again.");
    }
    
    if (!isValidGeminiResponse(geminiResponse)) {
        console.error("Invalid response structure:", geminiResponse);
        throw new Error("AI response is missing required fields. Please try again.");
    }
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];

    const stockPrediction: StockPrediction = {
      ticker,
      exchange,
      data: geminiResponse.predictions,
      analysis: geminiResponse.analysis,
      currentPrice: geminiResponse.currentPrice,
      riskAssessment: geminiResponse.riskAssessment,
      keyInfluencer: geminiResponse.keyInfluencer,
      shortTermOutlook: geminiResponse.shortTermOutlook,
      longTermOutlook: geminiResponse.longTermOutlook,
      groundingChunks,
    };
    
    return stockPrediction;
    
  } catch (error) {
    console.error("Error fetching stock prediction from Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to get analysis from AI: ${error.message}`);
    }
    throw new Error("An unknown error occurred while fetching the stock prediction.");
  }
};