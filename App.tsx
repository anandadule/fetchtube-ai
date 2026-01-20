import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { VideoResult } from './components/VideoResult';
import { SearchResults } from './components/SearchResults';
import { analyzeVideo, searchVideos, extractVideoId } from './services/geminiService';
import { VideoMetadata, SearchResult } from './types';

function App() {
  const [loading, setLoading] = useState(false);
  const [videoData, setVideoData] = useState<VideoMetadata | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processInput = async (input: string) => {
    setLoading(true);
    setError(null);
    setVideoData(null);
    setSearchResults(null);
    
    try {
      // Check if input is a direct URL
      const isUrl = input.includes('youtube.com') || input.includes('youtu.be') || input.startsWith('http');
      
      if (isUrl) {
        // Direct Analysis
        const data = await analyzeVideo(input);
        setVideoData(data);
      } else {
        // Search Mode
        const results = await searchVideos(input);
        if (results.length === 0) {
            setError("No videos found for that keyword.");
        } else {
            setSearchResults(results);
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.message === "Invalid YouTube URL") {
        setError("Invalid YouTube URL. Please make sure you are pasting a valid YouTube link.");
      } else {
        setError(err.message || "Unable to process request. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearchResultSelect = async (url: string) => {
    // When a user clicks a search result card, we analyze that specific URL
    // We treat this as a new "analysis" action
    window.scrollTo({ top: 0, behavior: 'smooth' });
    await processInput(url);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] selection:bg-red-500/30 selection:text-red-200">
      <Navbar />
      
      <main>
        <Hero onAnalyze={processInput} isLoading={loading} />

        {error && (
            <div className="max-w-md mx-auto mb-10 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-center fade-in-up">
                <i className="fa-solid fa-circle-exclamation text-red-400 text-xl mb-2"></i>
                <p className="text-red-200">{error}</p>
            </div>
        )}

        {/* Show Single Video Result */}
        {videoData && (
          <VideoResult data={videoData} />
        )}

        {/* Show Search Results Grid */}
        {searchResults && !videoData && (
          <SearchResults results={searchResults} onSelect={handleSearchResultSelect} />
        )}
      </main>
      
      {!videoData && !searchResults && !loading && (
          <footer className="py-12 text-center text-slate-600 text-sm">
            <p>© {new Date().getFullYear()} TubeFetch AI. All rights reserved.</p>
          </footer>
      )}
    </div>
  );
}

export default App;