export interface VideoMetadata {
  id: string;
  url: string;
  title: string;
  channelName: string;
  views: string;
  uploadDate: string;
  description: string;
  thumbnailUrl: string;
}

export interface SearchResult {
  id: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
}

export enum Resolution {
  R1080P = '1080p',
  R720P = '720p',
  R480P = '480p',
  R360P = '360p',
  AUDIO = 'Audio MP3',
}

export interface DownloadOption {
  resolution: Resolution;
  format: string;
  size: string;
  isBest?: boolean;
}