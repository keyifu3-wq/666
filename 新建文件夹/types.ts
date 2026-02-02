
export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}

export enum EntityType {
  GRASS = 'GRASS',
  ROCK = 'ROCK',
  SPEED = 'SPEED',
  DOUBLE = 'DOUBLE',
  SHIELD = 'SHIELD'
}

export interface Entity {
  id: number;
  type: EntityType;
  x: number;
  y: number;
  width: number;
  height: number;
  collected: boolean;
}

export interface ActivePowerUps {
  speed: number; // Time remaining in frames
  double: number; // Time remaining in frames
  hasShield: boolean;
}

export interface GameState {
  status: GameStatus;
  score: number;
  speed: number;
}
