import React, { useState, useCallback } from 'react';
import { fetchStockPrediction } from './services/geminiService';
import type { StockPrediction } from './types';
import StockChart from './components/StockChart';
import Loader from './components/Loader';
import { SparklesIcon, ChartBarIcon, MagnifyingGlassIcon, ShieldCheckIcon, ExclamationTriangleIcon, ShieldExclamationIcon, LightBulbIcon, CalendarDaysIcon, ArrowTrendingUpIcon, LinkIcon } from './components/Icons';

const App: React.FC = () => {
  const [ticker, setTicker] = useState<string>('');
  const [exchange, setExchange] = useState<'NSE' | 'BSE'>('NSE');
  const [prediction, setPrediction] = useState<StockPrediction | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) {
      setError('Please enter a stock ticker.');
      return;
    }

    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const result = await fetchStockPrediction(ticker.trim().toUpperCase(), exchange);
      setPrediction(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [ticker, exchange]);

  const getRiskUi = (riskAssessment: string) => {
    const riskLevel = (riskAssessment.split(':')[0] || '').toLowerCase();

    if (riskLevel.includes('low')) {
      return {
        level: 'Low',
        classes: 'bg-green-500/10 text-green-400 border-green-500/30',
        Icon: <ShieldCheckIcon className="h-10 w-10 text-green-400" />,
      };
    } else if (riskLevel.includes('medium')) {
      return {
        level: 'Medium',
        classes: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
        Icon: <ExclamationTriangleIcon className="h-10 w-10 text-yellow-400" />,
      };
    } else if (riskLevel.includes('high')) {
      return {
        level: 'High',
        classes: 'bg-red-500/10 text-red-400 border-red-500/30',
        Icon: <ShieldExclamationIcon className="h-10 w-10 text-red-400" />,
      };
    }

    // Default/fallback
    return {
        level: 'Unknown',
        classes: 'bg-slate-700 text-slate-300 border-slate-600',
        Icon: <ShieldCheckIcon className="h-10 w-10 text-slate-400" />,
    };
  };

  const ResultDisplay: React.FC = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center text-center p-8 bg-slate-800/50 rounded-lg mt-8">
          <Loader />
          <p className="mt-4 text-lg text-slate-300 animate-pulse">
            Analyzing market trends for {ticker.toUpperCase()} ({exchange})...
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center p-8 bg-red-900/20 border border-red-500 rounded-lg mt-8">
          <h3 className="text-xl font-bold text-red-400">Analysis Failed</h3>
          <p className="mt-2 text-red-300">{error}</p>
        </div>
      );
    }

    if (prediction) {
      const riskUi = getRiskUi(prediction.riskAssessment);
      const riskDescription = prediction.riskAssessment.includes(':')
          ? prediction.riskAssessment.substring(prediction.riskAssessment.indexOf(':') + 1).trim()
          : '';


      return (
        <div className="mt-8 w-full animate-fade-in">
          <div className="bg-slate-800 rounded-xl shadow-2xl p-6 md:p-8">
            <h2 className="text-3xl font-bold text-cyan-400 mb-4 tracking-tight">
              30-Day Forecast for {prediction.ticker} ({prediction.exchange})
            </h2>
            <div className="h-80 md:h-96 w-full">
              <StockChart data={prediction.data} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
                 <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-3">
                    Current Price
                </h3>
                <p className="text-4xl font-bold text-cyan-400 mt-2">
                    ₹{prediction.currentPrice.toFixed(2)}
                </p>
            </div>
             <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
                 <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-3">
                    <ShieldCheckIcon className="h-6 w-6 text-cyan-400" /> Risk to Invest
                </h3>
                 <div className="flex items-start gap-4 mt-3">
                    <div className="flex-shrink-0 pt-1">
                        {riskUi.Icon}
                    </div>
                    <div className="flex-grow">
                        <span className={`inline-block px-3 py-1 text-sm font-bold rounded-full border ${riskUi.classes}`}>
                            {riskUi.level} Risk
                        </span>
                        <p className="text-slate-300 text-sm mt-2 leading-relaxed">{riskDescription}</p>
                    </div>
                </div>
            </div>
          </div>
          
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-3 mb-2">
                      <LightBulbIcon className="h-6 w-6 text-cyan-400" /> Key Influencer
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{prediction.keyInfluencer}</p>
              </div>
               <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-3 mb-2">
                      <CalendarDaysIcon className="h-6 w-6 text-cyan-400" /> Short-term Outlook
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{prediction.shortTermOutlook}</p>
              </div>
               <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-3 mb-2">
                      <ArrowTrendingUpIcon className="h-6 w-6 text-cyan-400" /> Long-term Outlook
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{prediction.longTermOutlook}</p>
              </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl shadow-lg p-6 md:p-8 mt-6">
            <h3 className="text-2xl font-semibold text-slate-100 flex items-center gap-3">
              <SparklesIcon /> AI Analysis
            </h3>
            <p className="mt-4 text-slate-300 leading-relaxed whitespace-pre-wrap">{prediction.analysis}</p>
          </div>
          
          {prediction.groundingChunks && prediction.groundingChunks.length > 0 && (
            <div className="bg-slate-800/50 rounded-xl shadow-lg p-6 md:p-8 mt-6">
              <h3 className="text-2xl font-semibold text-slate-100 flex items-center gap-3">
                <LinkIcon /> Data Sources
              </h3>
              <ul className="mt-4 space-y-2 list-disc list-inside">
                {prediction.groundingChunks.map((chunk, index) => chunk.web?.uri && (
                  <li key={index} className="text-slate-400">
                    <a 
                      href={chunk.web.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
                    >
                      {chunk.web.title || chunk.web.uri}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      );
    }

    return (
       <div className="text-center p-8 bg-slate-800/30 border-2 border-dashed border-slate-700 rounded-lg mt-8">
          <ChartBarIcon />
          <h3 className="text-xl font-semibold text-slate-300 mt-4">Ready to Predict</h3>
          <p className="mt-1 text-slate-400">Enter an Indian stock ticker to generate its 30-day price forecast.</p>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-6 lg:p-8">
      <main className="max-w-4xl mx-auto">
        <header className="text-center py-6">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
            ML Stock Predictor
          </h1>
          <p className="mt-3 text-lg text-slate-400 max-w-2xl mx-auto">
            Leveraging AI to forecast Indian stock prices (NSE &amp; BSE) for the next 30 days.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mt-8">
          <div className="sticky top-4 z-10">
            <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon />
                </div>
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder="Enter ticker (e.g., RELIANCE, INFY)"
                className="w-full pl-12 pr-32 py-4 text-lg bg-slate-800 border-2 border-slate-700 rounded-full focus:ring-4 focus:ring-cyan-500/50 focus:border-cyan-500 focus:outline-none transition-all duration-300 shadow-lg placeholder-slate-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute inset-y-0 right-0 m-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-transform duration-200"
              >
                Predict
              </button>
            </div>
          </div>
           <fieldset className="mt-4">
            <legend className="sr-only">Select Exchange</legend>
            <div className="flex justify-center gap-3">
                <div>
                    <input type="radio" id="nse" name="exchange" value="NSE" checked={exchange === 'NSE'} onChange={() => setExchange('NSE')} className="sr-only" disabled={loading} />
                    <label htmlFor="nse" className={`px-5 py-2 rounded-full cursor-pointer transition-all duration-200 font-semibold ${exchange === 'NSE' ? 'bg-cyan-500 text-slate-900 shadow-md' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                        NSE
                    </label>
                </div>
                <div>
                    <input type="radio" id="bse" name="exchange" value="BSE" checked={exchange === 'BSE'} onChange={() => setExchange('BSE')} className="sr-only" disabled={loading} />
                    <label htmlFor="bse" className={`px-5 py-2 rounded-full cursor-pointer transition-all duration-200 font-semibold ${exchange === 'BSE' ? 'bg-cyan-500 text-slate-900 shadow-md' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                        BSE
                    </label>
                </div>
            </div>
          </fieldset>
        </form>
        
        <ResultDisplay />

      </main>
        <footer className="text-center py-8 mt-8 text-slate-500">
            <p>Disclaimer: This is an AI-generated simulation for illustrative purposes only and not financial advice.</p>
        </footer>
    </div>
  );
};

export default App;
