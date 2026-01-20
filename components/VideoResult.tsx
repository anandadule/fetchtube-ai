import React, { useState, useEffect } from 'react';
import { VideoMetadata, DownloadOption, Resolution } from '../types';

interface VideoResultProps {
  data: VideoMetadata;
}

const MOCK_OPTIONS: DownloadOption[] = [
  { resolution: Resolution.R1080P, format: 'mp4', size: 'High Quality', isBest: true },
  { resolution: Resolution.R720P, format: 'mp4', size: 'Standard' },
  { resolution: Resolution.R360P, format: 'mp4', size: 'Data Saver' },
  { resolution: Resolution.AUDIO, format: 'mp3', size: 'Audio Only' },
];

export const VideoResult: React.FC<VideoResultProps> = ({ data }) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(data.url).catch(err => 
        console.warn("Could not copy to clipboard", err)
    );
  };

  // Construct secure embed URL
  const embedUrl = `https://www.youtube-nocookie.com/embed/${data.id}?autoplay=1&modestbranding=1&rel=0&origin=${origin}`;
  
  // External downloader URL - using savefrom.net
  const downloadUrl = `https://en.savefrom.net/1-youtube-video-downloader-360/?url=${encodeURIComponent(data.url)}`;

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20 fade-in-up">
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
        
        {/* Video Player Section */}
        <div className="md:w-2/5 bg-black relative min-h-[300px] md:min-h-full group flex flex-col">
          {showPlayer ? (
            <div className="relative w-full h-full flex-1 flex flex-col bg-black">
                {/* The Iframe */}
                <iframe 
                  src={embedUrl} 
                  title={data.title}
                  className="w-full h-full absolute inset-0 z-10"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>

                {/* Overlay Button for Error 153 / External Watch */}
                <div className="absolute top-0 right-0 z-20 p-2">
                    <a 
                        href={data.url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded shadow-lg flex items-center gap-2 transition-colors"
                    >
                        <i className="fa-brands fa-youtube"></i> Open in App
                    </a>
                </div>
                
                <div className="absolute bottom-0 left-0 w-full bg-slate-900/90 text-slate-400 text-[10px] p-2 text-center z-20 pointer-events-none">
                    If playback fails, use the 'Open in App' button.
                </div>
            </div>
          ) : (
            <div 
                className="w-full h-full absolute inset-0 cursor-pointer"
                onClick={() => setShowPlayer(true)}
            >
                <img 
                    src={data.thumbnailUrl} 
                    alt={data.title} 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                        <i className="fa-solid fa-play text-white text-2xl ml-1"></i>
                    </div>
                </div>
                <div className="absolute bottom-4 left-4 bg-black/70 px-2 py-1 rounded text-xs text-white backdrop-blur-sm">
                    Click to Preview
                </div>
            </div>
          )}
           {/* Aspect Ratio spacer for mobile */}
           <div className="md:hidden pt-[56.25%]"></div> 
        </div>

        {/* Details & Options */}
        <div className="md:w-3/5 p-8 flex flex-col">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2 line-clamp-2">{data.title}</h2>
            <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-4">
              <span className="flex items-center gap-1">
                <i className="fa-solid fa-user"></i> {data.channelName}
              </span>
              <span className="flex items-center gap-1">
                <i className="fa-solid fa-eye"></i> {data.views} views
              </span>
              <span className="flex items-center gap-1">
                <i className="fa-regular fa-clock"></i> {data.uploadDate}
              </span>
            </div>
            <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <i className="fa-solid fa-wand-magic-sparkles text-purple-400"></i> AI Summary
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">{data.description}</p>
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-4">Download Options</h3>
            <div className="space-y-3">
              {MOCK_OPTIONS.map((option) => (
                <div 
                  key={option.resolution} 
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-800 hover:border-slate-600 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${option.resolution.includes('Audio') ? 'bg-purple-500/20 text-purple-400' : 'bg-red-500/20 text-red-400'}`}>
                      <i className={`fa-solid ${option.resolution.includes('Audio') ? 'fa-music' : 'fa-video'}`}></i>
                    </div>
                    <div>
                      <div className="font-medium text-white flex items-center gap-2">
                        {option.resolution}
                        {option.isBest && (
                            <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded border border-green-500/20">BEST</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 uppercase">{option.format} • {option.size}</div>
                    </div>
                  </div>
                  
                  <a 
                    href={downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleCopyLink}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all bg-white text-slate-900 hover:bg-slate-200 min-w-[120px] text-center flex items-center justify-center"
                  >
                     <span><i className="fa-solid fa-download mr-1"></i> Download</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
          
           <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-start gap-3">
               <i className="fa-solid fa-circle-info text-blue-400 mt-0.5"></i>
               <p className="text-xs text-blue-200">
                   Clicking "Download" will open our trusted partner server (savefrom.net) where you can finalize your format selection.
               </p>
           </div>

        </div>
      </div>
    </div>
  );
};