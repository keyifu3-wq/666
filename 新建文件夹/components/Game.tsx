
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameStatus, EntityType, Entity, ActivePowerUps } from '../types';
import { 
  INTERNAL_WIDTH, 
  INTERNAL_HEIGHT, 
  PLAYER_WIDTH, 
  PLAYER_HEIGHT, 
  PLAYER_BOTTOM_MARGIN,
  INITIAL_SPEED,
  MAX_SPEED,
  SPAWN_DISTANCE,
  GRASS_CHANCE,
  POWERUP_CHANCE,
  ROCK_CHANCE,
  POWERUP_DURATION
} from '../constants';
import { drawPlayer, drawGrass, drawRock, drawPowerUp } from './AssetSprites';

interface GameProps {
  status: GameStatus;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onPowerUpUpdate?: (powerUps: ActivePowerUps) => void;
}

const Game: React.FC<GameProps> = ({ status, onGameOver, onScoreUpdate, onPowerUpUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const lastTimeRef = useRef<number>(0);
  
  const gameState = useRef({
    playerX: (INTERNAL_WIDTH - PLAYER_WIDTH) / 2,
    targetX: (INTERNAL_WIDTH - PLAYER_WIDTH) / 2,
    entities: [] as Entity[],
    speed: INITIAL_SPEED,
    frame: 0,
    distanceTravelled: 0,
    nextSpawnDistance: 0,
    nextEntityId: 0,
    activePowerUps: { speed: 0, double: 0, hasShield: false } as ActivePowerUps
  });

  const resetGame = useCallback(() => {
    gameState.current = {
      playerX: (INTERNAL_WIDTH - PLAYER_WIDTH) / 2,
      targetX: (INTERNAL_WIDTH - PLAYER_WIDTH) / 2,
      entities: [],
      speed: INITIAL_SPEED,
      frame: 0,
      distanceTravelled: 0,
      nextSpawnDistance: SPAWN_DISTANCE,
      nextEntityId: 0,
      activePowerUps: { speed: 0, double: 0, hasShield: false }
    };
    setScore(0);
    onScoreUpdate(0);
    onPowerUpUpdate?.(gameState.current.activePowerUps);
    lastTimeRef.current = performance.now();
  }, [onScoreUpdate, onPowerUpUpdate]);

  useEffect(() => {
    if (status === GameStatus.PLAYING) resetGame();
  }, [status, resetGame]);

  const handleInput = (clientX: number) => {
    if (status !== GameStatus.PLAYING) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (clientX - rect.left) * (INTERNAL_WIDTH / rect.width);
    gameState.current.targetX = Math.max(0, Math.min(INTERNAL_WIDTH - PLAYER_WIDTH, x - PLAYER_WIDTH / 2));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== GameStatus.PLAYING) return;
      const step = 40;
      if (e.code === 'Space' || e.key === ' ') {
        const center = gameState.current.playerX + PLAYER_WIDTH / 2;
        gameState.current.targetX = center > INTERNAL_WIDTH / 2 ? 10 : INTERNAL_WIDTH - PLAYER_WIDTH - 10;
      } else if (e.key === 'ArrowLeft') {
        gameState.current.targetX = Math.max(0, gameState.current.playerX - step);
      } else if (e.key === 'ArrowRight') {
        gameState.current.targetX = Math.min(INTERNAL_WIDTH - PLAYER_WIDTH, gameState.current.playerX + step);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status]);

  const update = useCallback((dt: number) => {
    if (status !== GameStatus.PLAYING) return;

    const state = gameState.current;
    // dt 是相对于 60fps 的时间缩放系数
    // 如果是 60fps，dt 接近 1；如果是 120fps，dt 接近 0.5
    
    state.frame += dt;
    const moveStep = state.speed * dt;
    state.distanceTravelled += moveStep;
    
    if (state.activePowerUps.speed > 0) state.activePowerUps.speed -= dt;
    if (state.activePowerUps.double > 0) state.activePowerUps.double -= dt;
    onPowerUpUpdate?.({ ...state.activePowerUps });

    const lerpBase = state.activePowerUps.speed > 0 ? 0.4 : 0.2;
    // 使用时间校正的插值
    state.playerX += (state.targetX - state.playerX) * (1 - Math.pow(1 - lerpBase, dt));

    const incrementRate = 0.2;
    const framesPerInterval = 600;
    state.speed = Math.min(
      MAX_SPEED, 
      INITIAL_SPEED + (INITIAL_SPEED * incrementRate * (state.frame / framesPerInterval))
    );

    // Spawning Logic
    if (state.distanceTravelled >= state.nextSpawnDistance) {
      state.nextSpawnDistance += SPAWN_DISTANCE;
      
      const spawnItem = (xRange: { min: number, max: number }, forceNoRock: boolean = false) => {
        const roll = Math.random();
        let type: EntityType;
        
        if (roll < GRASS_CHANCE) {
          type = EntityType.GRASS;
        } else if (roll < GRASS_CHANCE + POWERUP_CHANCE) {
          const pRoll = Math.random();
          if (pRoll < 0.33) type = EntityType.SPEED;
          else if (pRoll < 0.66) type = EntityType.DOUBLE;
          else type = EntityType.SHIELD;
        } else {
          type = forceNoRock ? EntityType.GRASS : EntityType.ROCK;
        }

        state.entities.push({
          id: state.nextEntityId++,
          type, 
          x: xRange.min + Math.random() * (xRange.max - xRange.min - 16), 
          y: -32,
          width: 16, 
          height: 16, 
          collected: false
        });
        return type;
      };

      const isDouble = Math.random() < 0.4;
      if (isDouble) {
        const side = Math.random() < 0.5;
        const leftRange = { min: 5, max: INTERNAL_WIDTH / 2 - 10 };
        const rightRange = { min: INTERNAL_WIDTH / 2 + 10, max: INTERNAL_WIDTH - 21 };
        const firstType = spawnItem(side ? leftRange : rightRange);
        spawnItem(side ? rightRange : leftRange, firstType === EntityType.ROCK);
      } else {
        spawnItem({ min: 0, max: INTERNAL_WIDTH });
      }
    }

    state.entities.forEach(entity => { entity.y += moveStep; });
    
    // Collision Detection
    const playerRect = {
      left: state.playerX + 4,
      right: state.playerX + PLAYER_WIDTH - 4,
      top: INTERNAL_HEIGHT - PLAYER_BOTTOM_MARGIN + 12,
      bottom: INTERNAL_HEIGHT - PLAYER_BOTTOM_MARGIN + PLAYER_HEIGHT - 6
    };

    for (let i = state.entities.length - 1; i >= 0; i--) {
      const e = state.entities[i];
      if (
        playerRect.left < e.x + e.width && 
        playerRect.right > e.x && 
        playerRect.top < e.y + e.height && 
        playerRect.bottom > e.y
      ) {
        if (!e.collected) {
          if (e.type === EntityType.GRASS) {
            e.collected = true;
            setScore(prev => {
              const ns = prev + (state.activePowerUps.double > 0 ? 2 : 1);
              onScoreUpdate(ns); return ns;
            });
          } else if (e.type === EntityType.ROCK) {
            if (state.activePowerUps.hasShield) {
              state.activePowerUps.hasShield = false;
              state.entities.splice(i, 1);
              onPowerUpUpdate?.({ ...state.activePowerUps });
            } else { 
              onGameOver(score);
              return; 
            }
          } else {
            e.collected = true;
            if (e.type === EntityType.SPEED) state.activePowerUps.speed = POWERUP_DURATION;
            if (e.type === EntityType.DOUBLE) state.activePowerUps.double = POWERUP_DURATION;
            if (e.type === EntityType.SHIELD) state.activePowerUps.hasShield = true;
            onPowerUpUpdate?.({ ...state.activePowerUps });
          }
        }
      }
      if (e.y > INTERNAL_HEIGHT) state.entities.splice(i, 1);
    }
  }, [status, onGameOver, onScoreUpdate, onPowerUpUpdate, score]);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d', { alpha: false });
    if (!ctx) return;

    ctx.fillStyle = '#90b040'; 
    ctx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);

    const offset = Math.floor((gameState.current.frame * gameState.current.speed) % 40);
    ctx.fillStyle = '#80a030';
    for (let y = offset; y < INTERNAL_HEIGHT; y += 40) {
      ctx.fillRect(0, y, INTERNAL_WIDTH, 2);
    }

    gameState.current.entities.forEach(entity => {
      if (entity.collected) return;
      if (entity.type === EntityType.GRASS) drawGrass(ctx, entity.x, entity.y, entity.width, entity.height);
      else if (entity.type === EntityType.ROCK) drawRock(ctx, entity.x, entity.y, entity.width, entity.height);
      else drawPowerUp(ctx, entity.x, entity.y, entity.width, entity.height, entity.type);
    });

    drawPlayer(
      ctx, gameState.current.playerX, INTERNAL_HEIGHT - PLAYER_BOTTOM_MARGIN, 
      PLAYER_WIDTH, PLAYER_HEIGHT, Math.floor(gameState.current.frame), gameState.current.activePowerUps
    );
  }, []);

  useEffect(() => {
    let anim: number;
    const loop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // 目标是 60fps (16.67ms)，计算当前帧的时间比例
      const dt = elapsed / (1000 / 60);
      
      // 防止标签页隐藏后再切换回来导致的巨大 dt 导致瞬移
      const constrainedDt = Math.min(dt, 3); 

      update(constrainedDt);
      draw();
      anim = requestAnimationFrame(loop);
    };
    anim = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(anim);
  }, [update, draw]);

  return (
    <canvas
      ref={canvasRef}
      width={INTERNAL_WIDTH}
      height={INTERNAL_HEIGHT}
      style={{ width: '100%', height: '100%' }}
      onMouseDown={(e) => handleInput(e.clientX)}
      onTouchStart={(e) => handleInput(e.touches[0].clientX)}
      onMouseMove={(e) => { if (e.buttons === 1) handleInput(e.clientX); }}
      onTouchMove={(e) => handleInput(e.touches[0].clientX)}
    />
  );
};

export default Game;
