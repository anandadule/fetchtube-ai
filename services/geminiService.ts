import { GoogleGenAI, Type } from "@google/genai";
import { VideoMetadata, SearchResult } from "../types";

// Helper to extract ID, robustly supports Shorts, Live, Watch, and shortened links
export const extractVideoId = (url: string): string | null => {
  if (!url) return null;
  const cleanUrl = url.trim();

  try {
    // Try reliable URL parsing first
    const urlObj = new URL(cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`);
    
    // Handle youtu.be
    if (urlObj.hostname.includes('youtu.be')) {
      return urlObj.pathname.slice(1);
    }

    // Handle youtube.com (and m.youtube.com, etc)
    if (urlObj.hostname.includes('youtube.com')) {
      // Standard watch parameter
      if (urlObj.searchParams.has('v')) {
        return urlObj.searchParams.get('v');
      }
      
      // Path based (shorts, embed, live, v)
      const pathSegments = urlObj.pathname.split('/').filter(Boolean);
      // Check common path prefixes
      if (['shorts', 'embed', 'live', 'v'].includes(pathSegments[0]) && pathSegments[1]) {
        return pathSegments[1];
      }
    }
  } catch (e) {
    // Ignore parsing errors, try regex fallback
  }

  // Fallback regex for less standard inputs or partial strings
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = cleanUrl.match(regExp);
  return (match && match[1]) ? match[1] : null;
};

// Fast fallback to get basic metadata using noembed (CORS friendly)
const fetchOEmbedData = async (url: string): Promise<Partial<VideoMetadata> | null> => {
  try {
    // Using noembed.com which supports CORS, unlike direct youtube oembed
    const oembedUrl = `https://noembed.com/embed?url=${encodeURIComponent(url)}`;
    const res = await fetch(oembedUrl);
    if (!res.ok) return null;
    const data = await res.json();
    
    // Check if we actually got valid data (noembed returns error json sometimes)
    if (data.error) return null;

    return {
      title: data.title,
      channelName: data.author_name,
      thumbnailUrl: data.thumbnail_url,
    };
  } catch (e) {
    console.warn("oEmbed fallback failed", e);
    return null;
  }
};

export const searchVideos = async (query: string): Promise<SearchResult[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Optimized prompt for speed
  const prompt = `Find 6 YouTube videos for "${query}".`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        temperature: 0, // Zero temperature for faster, deterministic output
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              channelName: { type: Type.STRING },
              videoId: { type: Type.STRING },
            },
            required: ["title", "videoId", "channelName"],
          },
        },
      },
    });

    const jsonText = response.text || "[]";
    const data = JSON.parse(jsonText);

    return data.map((item: any) => ({
      id: item.videoId,
      title: item.title,
      channelName: item.channelName,
      thumbnailUrl: `https://img.youtube.com/vi/${item.videoId}/mqdefault.jpg`
    })).filter((item: SearchResult) => item.id && item.id.length > 5);

  } catch (error) {
    console.error("Search failed:", error);
    throw new Error("Could not search videos at this time.");
  }
};

export const analyzeVideo = async (inputUrl: string): Promise<VideoMetadata> => {
  // Normalize URL to ensure it has protocol
  let url = inputUrl.trim();
  if (!url.startsWith('http')) {
      url = 'https://' + url;
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube URL");
  }

  // Start oEmbed fetch immediately
  const oEmbedPromise = fetchOEmbedData(url);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Concise prompt for faster processing
  const prompt = `Analyze: ${url}`;

  try {
    // Reduced timeout to 4 seconds to prefer fast fallback if AI lags
    const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("AI Timeout")), 4000)
    );

    const aiPromise = ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        temperature: 0,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            channelName: { type: Type.STRING },
            views: { type: Type.STRING },
            uploadDate: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["title", "channelName"],
        },
      },
    });

    // Race AI against timeout
    const response: any = await Promise.race([aiPromise, timeoutPromise]);
    
    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);

    return {
      id: videoId,
      url,
      title: data.title || "Unknown Video",
      channelName: data.channelName || "Unknown Channel",
      views: data.views || "N/A",
      uploadDate: data.uploadDate || "Recently",
      description: data.description || "No description available.",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
    };

  } catch (error) {
    console.warn("AI Analysis failed or timed out, using fallback:", error);
    
    // Wait for oEmbed if AI failed
    const oEmbedData = await oEmbedPromise;
    
    if (oEmbedData) {
        return {
            id: videoId,
            url,
            title: oEmbedData.title || "YouTube Video",
            channelName: oEmbedData.channelName || "YouTube Channel",
            views: "N/A",
            uploadDate: "N/A",
            description: "Basic details loaded. Click 'Get Link' to download.",
            thumbnailUrl: oEmbedData.thumbnailUrl || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        };
    }

    // Ultimate fallback
    return {
      id: videoId,
      url,
      title: "YouTube Video",
      channelName: "YouTube Channel",
      views: "---",
      uploadDate: "---",
      description: "Could not retrieve details. Please check the URL.",
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
    };
  }
};