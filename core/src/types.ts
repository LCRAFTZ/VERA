export interface Cast {
  fid: string;
  hash: string;
  text: string;
  timestamp: number;
  threadHash: string;
}

export interface Reply {
  fid: string;
  hash: string;
  parentHash: string;
  threadHash: string;
  text: string;
  timestamp: number;
  isNonEnglish: boolean;
  deleted?: boolean;
}

export interface VERAScore {
  signal: number;
  gravity: number;
  radius: number;
  veraScore: number;
  language: string;
}