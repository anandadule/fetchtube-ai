import React from 'react';
import { SearchResult } from '../types';

interface SearchResultsProps {
  results: SearchResult[];
  onSelect: (url: string) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ results, onSelect }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 fade-in-up">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <i className="fa-brands fa-youtube text-red-500"></i> Search Results
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((video) => (
          <div 
            key={video.id}
            onClick={() => onSelect(`https://www.youtube.com/watch?v=${video.id}`)}
            className="group bg-slate-800/50 border border-slate-700 hover:border-slate-500 rounded-xl overflow-hidden cursor-pointer transition-all hover:transform hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative aspect-video overflow-hidden">
              <img 
                src={video.thumbnailUrl} 
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                 <div className="w-12 h-12 bg-red-600/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all">
                    <i className="fa-solid fa-download text-white"></i>
                 </div>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="text-white font-semibold line-clamp-2 mb-2 group-hover:text-red-400 transition-colors">
                {video.title}
              </h3>
              <p className="text-slate-400 text-sm flex items-center gap-2">
                <i className="fa-solid fa-user-circle text-xs"></i> {video.channelName}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};