export interface DailyPrice {
  day: number;
  price: number;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface StockPrediction {
  ticker: string;
  exchange: 'NSE' | 'BSE';
  data: DailyPrice[];
  analysis: string;
  currentPrice: number;
  riskAssessment: string;
  keyInfluencer: string;
  shortTermOutlook: string;
  longTermOutlook: string;
  groundingChunks?: GroundingChunk[];
}

export interface GeminiResponse {
    predictions: DailyPrice[];
    analysis: string;
    currentPrice: number;
    riskAssessment: string;
    keyInfluencer: string;
    shortTermOutlook: string;
    longTermOutlook: string;
}
