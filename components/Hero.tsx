import React, { useState } from 'react';

interface HeroProps {
  onAnalyze: (input: string) => void;
  isLoading: boolean;
}

export const Hero: React.FC<HeroProps> = ({ onAnalyze, isLoading }) => {
  const [inputVal, setInputVal] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      onAnalyze(inputVal.trim());
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputVal(text);
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
    }
  };

  return (
    <div className="relative pt-32 pb-12 sm:pt-40 sm:pb-16 lg:pb-24 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6">
          Download YouTube Videos <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-600">
            Powered by AI
          </span>
        </h1>
        <p className="mt-4 text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Paste a link or search for a video to analyze metadata, generate summaries, and choose your preferred download quality.
        </p>

        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center bg-slate-900 rounded-xl p-2 border border-slate-700 shadow-2xl">
            <div className="pl-4 text-slate-500">
              <i className="fa-brands fa-youtube text-xl"></i>
            </div>
            <input
              type="text"
              className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-slate-500 px-4 py-3 text-lg w-full outline-none"
              placeholder="Paste URL or search keywords..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <div className="flex gap-2 pr-2">
               {inputVal.length === 0 && (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="hidden sm:flex items-center px-4 py-2 text-sm text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <i className="fa-regular fa-clipboard mr-2"></i> Paste
                </button>
               )}
              <button
                type="submit"
                disabled={isLoading || !inputVal}
                className={`flex items-center px-6 py-3 rounded-lg font-semibold text-white transition-all shadow-lg ${
                  isLoading || !inputVal
                    ? 'bg-slate-700 cursor-not-allowed text-slate-500'
                    : 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 shadow-red-500/25'
                }`}
              >
                {isLoading ? (
                  <>
                    <i className="fa-solid fa-circle-notch fa-spin mr-2"></i> Processing...
                  </>
                ) : (
                  <>
                    Go <i className="fa-solid fa-arrow-right ml-2"></i>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="mt-12 flex justify-center gap-8 text-slate-500 grayscale opacity-70">
          <div className="flex items-center gap-2"><i className="fa-solid fa-shield-halved"></i> Secure</div>
          <div className="flex items-center gap-2"><i className="fa-solid fa-bolt"></i> Fast</div>
          <div className="flex items-center gap-2"><i className="fa-solid fa-wand-magic-sparkles"></i> AI Enhanced</div>
        </div>
      </div>
      
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-red-600/10 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};