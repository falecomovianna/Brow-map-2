
export interface BrowPoint {
  x: number; // 0 to 1
  y: number; // 0 to 1
  label: string;
}

export interface BrowAnalysis {
  recommendation: string;
  symmetryScore: number;
  points: {
    start: BrowPoint;
    arch: BrowPoint;
    tail: BrowPoint;
    base: BrowPoint;
  };
  details: string[];
}

export enum AppState {
  IDLE = 'IDLE',
  STREAMING = 'STREAMING',
  CAPTURING = 'CAPTURING',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT'
}
