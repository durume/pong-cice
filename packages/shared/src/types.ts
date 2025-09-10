export type SeatId = "A" | "B";

export interface SeatInfo { sessionId: string; ready: boolean; }
export interface Paddle { x: number; y: number; }
export interface Ball { x: number; y: number; vx: number; vy: number; }
export interface Scores { A: number; B: number; }
export type Phase = "lobby" | "countdown" | "playing" | "pause";

export interface MatchState {
  A: SeatInfo;
  B: SeatInfo;
  paddles: Record<SeatId, Paddle>;
  ball: Ball;
  scores: Scores;
  phase: Phase;
  t: number;
}

export interface InputMsg { t: number; x: number; y: number; }
export interface ClaimMsg { seat: SeatId; }
export interface ReadyMsg { ready: boolean; }
