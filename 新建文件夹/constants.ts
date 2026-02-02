
// Internal resolution for authentic pixel art
export const INTERNAL_WIDTH = 200;
export const INTERNAL_HEIGHT = 350;

// Display resolution
export const CANVAS_WIDTH = 400;
export const CANVAS_HEIGHT = 700;

export const PLAYER_WIDTH = 24;
export const PLAYER_HEIGHT = 48;
export const PLAYER_BOTTOM_MARGIN = 40;

// Slower starting speed
export const INITIAL_SPEED = 0.3; 
// Slower max speed
export const MAX_SPEED = 3.0;

// Spatial spawning: entities appear every X pixels of travel
// Reduced from 80 to 55 for higher vertical density
export const SPAWN_DISTANCE = 55; 
export const GRASS_CHANCE = 0.65; 
export const ROCK_CHANCE = 0.25; 
export const POWERUP_CHANCE = 0.1; 
export const POWERUP_DURATION = 300; 

// 16-bit Limited Palette
export const COLORS = {
  GRASS_LIGHT: '#50c040',
  GRASS_DARK: '#206010',
  GROUND: '#90b040',
  ROCK: '#707070',
  ROCK_LIGHT: '#a0a0a0',
  ROCK_DARK: '#404040',
  SKIN: '#e0c0a0',
  SHIRT: '#f0f0f0',
  PANTS: '#5060a0',
  HAIR: '#202020',
  SCISSORS: '#b0b0b0',
  HANDLE: '#d01010',
  SPEED: '#00a0f0',
  DOUBLE: '#f0c000',
  SHIELD: '#a040f0'
};
