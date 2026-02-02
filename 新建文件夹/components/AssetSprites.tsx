
import { COLORS } from '../constants';

export const drawPlayer = (
  ctx: CanvasRenderingContext2D, 
  x: number, 
  y: number, 
  width: number, 
  height: number, 
  frame: number,
  activePowerUps?: { speed: number, double: number, hasShield: boolean },
  isCover?: boolean
) => {
  ctx.save();
  
  // 模拟呼吸感/跑步跳跃
  const bounce = isCover ? Math.sin(frame * 0.08) * 1.5 : ((frame % 20 < 10) ? 0 : 2);
  const py = Math.floor(y) + bounce;
  const px = Math.floor(x);

  // 1. 鞋子 (黑白配色)
  ctx.fillStyle = '#111';
  ctx.fillRect(px + 4, py + 44, 7, 4); // 左鞋
  ctx.fillRect(px + 13, py + 44, 7, 4); // 右鞋
  ctx.fillStyle = '#fff';
  ctx.fillRect(px + 4, py + 46, 7, 2); // 鞋底
  ctx.fillRect(px + 13, py + 46, 7, 2);

  // 2. 裤子 (紫色工装裤 + 细节阴影)
  ctx.fillStyle = '#4a4a75'; // 阴影
  ctx.fillRect(px + 5, py + 32, 6, 13); 
  ctx.fillRect(px + 13, py + 32, 6, 13); 
  ctx.fillStyle = '#5b5c8c'; // 主色
  ctx.fillRect(px + 5, py + 32, 5, 12); 
  ctx.fillRect(px + 14, py + 32, 5, 12); 
  ctx.fillRect(px + 5, py + 30, 14, 6); // 连通处
  // 侧边口袋
  ctx.fillStyle = '#4a4a75';
  ctx.fillRect(px + 4, py + 35, 2, 6);
  ctx.fillRect(px + 18, py + 35, 2, 6);

  // 3. 躯干 (白色 STAFF T恤)
  ctx.fillStyle = '#e0e0e0'; // 侧面阴影
  ctx.fillRect(px + 4, py + 16, 16, 15);
  ctx.fillStyle = '#ffffff'; // 主色
  ctx.fillRect(px + 5, py + 16, 14, 14); 
  
  // T恤上的 STAFF 字样
  ctx.fillStyle = '#2e4c94';
  ctx.font = 'bold 5px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('STAFF', px + 12, py + 26);

  // 袖口与手臂
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(px + 3, py + 16, 3, 5); // 左袖
  ctx.fillRect(px + 18, py + 16, 3, 5); // 右袖
  ctx.fillStyle = '#ffc8a0'; // 肤色
  ctx.fillRect(px + 3, py + 21, 3, 9); // 左臂
  ctx.fillRect(px + 18, py + 21, 3, 9); // 右臂

  // 4. 头部 (眼镜+笑容)
  ctx.fillStyle = '#ffc8a0';
  ctx.fillRect(px + 7, py + 5, 10, 11); 
  
  // 黑框眼镜
  ctx.fillStyle = '#111';
  ctx.fillRect(px + 6, py + 8, 12, 5); // 框架
  ctx.fillStyle = '#ffc8a0';
  ctx.fillRect(px + 7, py + 9, 4, 3); // 镜片左
  ctx.fillRect(px + 13, py + 9, 4, 3); // 镜片右
  ctx.fillStyle = '#111';
  ctx.fillRect(px + 9, py + 10, 1, 1); // 眼睛
  ctx.fillRect(px + 14, py + 10, 1, 1);
  
  // 灿烂笑容
  ctx.fillStyle = '#fff';
  ctx.fillRect(px + 9, py + 14, 6, 2);

  // 黑色针织帽
  ctx.fillStyle = '#222';
  ctx.fillRect(px + 6, py + 0, 12, 7); 
  ctx.fillStyle = '#111';
  for(let i=0; i<6; i++) {
    ctx.fillRect(px + 6 + (i*2), py, 1, 7); // 纹理
  }

  // 5. 超大红色剪刀 (红柄银刃)
  ctx.save();
  ctx.translate(px + 4, py + 26);
  const scissorAnim = isCover ? Math.sin(frame * 0.1) * 0.12 : 0;
  
  // 刀刃
  const drawBlade = (angle: number) => {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#d0d0d0';
    ctx.fillRect(-1.5, -20, 3, 20);
    ctx.fillStyle = '#f0f0f0'; // 高光刃口
    ctx.fillRect(0.5, -20, 1, 20);
    ctx.restore();
  }
  drawBlade(-0.4 - scissorAnim);
  drawBlade(0.4 + scissorAnim);

  // 红色剪刀柄
  ctx.fillStyle = '#b31d1d';
  ctx.beginPath();
  ctx.arc(-2, 2, 5, 0, Math.PI * 2);
  ctx.arc(2, 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffc8a0'; // 手指穿过处的背景肤色
  ctx.beginPath();
  ctx.arc(-2, 2, 2, 0, Math.PI * 2);
  ctx.arc(2, 2, 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();

  // 护盾效果
  if (activePowerUps?.hasShield) {
    ctx.strokeStyle = '#a040f0';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.arc(px + 12, py + 24, 38, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
};

export const drawCoverBackground = (ctx: CanvasRenderingContext2D, width: number, height: number, frame: number) => {
  // 1. 天空像素渐变
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.5);
  skyGrad.addColorStop(0, '#7bc1f9');
  skyGrad.addColorStop(0.7, '#a9dcfd');
  skyGrad.addColorStop(1, '#e1f5ff');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. 地平线反光
  ctx.fillStyle = '#bde5f2';
  ctx.fillRect(0, height * 0.48, width, 5);
  ctx.fillStyle = '#ffffffaa';
  ctx.fillRect(0, height * 0.49, width, 1);

  // 3. 像素云朵 (形状复刻)
  const drawDetailedCloud = (cx: number, cy: number, scale: number) => {
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx, cy, 35 * scale, 10 * scale);
    ctx.fillRect(cx + 8 * scale, cy - 6 * scale, 20 * scale, 15 * scale);
    ctx.fillRect(cx - 4 * scale, cy + 2 * scale, 8 * scale, 6 * scale);
    ctx.restore();
  };
  drawDetailedCloud(((frame * 0.08) % (width + 120)) - 60, 85, 1.2);
  drawDetailedCloud(((frame * 0.05 + 180) % (width + 150)) - 75, 130, 0.9);

  // 4. 复刻版灌木丛
  const drawBushWithDetail = (bx: number, by: number, r: number) => {
    ctx.fillStyle = '#2e7d15';
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#40a020';
    ctx.beginPath(); ctx.arc(bx - r*0.2, by - r*0.2, r*0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6fc540';
    ctx.beginPath(); ctx.arc(bx - r*0.4, by - r*0.4, r*0.4, 0, Math.PI * 2); ctx.fill();
  };
  drawBushWithDetail(25, height * 0.52, 38);
  drawBushWithDetail(65, height * 0.54, 28);
  drawBushWithDetail(width - 35, height * 0.52, 45);
  drawBushWithDetail(width - 80, height * 0.55, 32);

  // 5. 繁茂草地与彩色小花
  ctx.fillStyle = '#5eb531';
  ctx.fillRect(0, height * 0.62, width, height * 0.38);
  
  for (let i = 0; i < 70; i++) {
    const gx = (i * 19.5) % width;
    const gy = height * 0.62 + ((i * 23.1) % (height * 0.35));
    ctx.fillStyle = i % 3 === 0 ? '#4a9020' : '#73c345';
    ctx.fillRect(gx, gy, 2, 4 + (i % 6));
    
    if (i % 8 === 0) {
      const colors = ['#ffffff', '#ffeb3b', '#f44336', '#2196f3'];
      ctx.fillStyle = colors[i % 4];
      ctx.fillRect(gx - 1, gy - 2, 3, 3);
      ctx.fillStyle = '#fb8c00'; 
      ctx.fillRect(gx, gy - 1, 1, 1);
    }
  }

  // 6. 完美复刻 "Coupure" Logo (针对清晰度进行大幅优化)
  ctx.save();
  ctx.translate(width / 2, 85);
  ctx.scale(0.72, 0.72); // 稍微缩小整体，增加字母呼吸空间
  
  const drawLogoLettering = (isStroke: boolean) => {
    ctx.beginPath();
    const xSkew = -22; // 标准斜体斜率
    const step = 35;   // 增加字母间距，确保不“糊在一起”
    const base = -115; // 起始 X 坐标

    // C
    let cx = base;
    ctx.moveTo(cx + xSkew, -35); ctx.lineTo(cx + 28 + xSkew, -35); 
    ctx.lineTo(cx + 22 + xSkew, -22); ctx.lineTo(cx + 12 + xSkew, -22);
    ctx.lineTo(cx + 5 + xSkew, 18); ctx.lineTo(cx + 25 + xSkew, 18);
    ctx.lineTo(cx + 20 + xSkew, 30); ctx.lineTo(cx - 12 + xSkew, 30);
    ctx.lineTo(cx - 15 + xSkew, -35);

    // o
    let ox = base + step + 5;
    ctx.moveTo(ox + xSkew, -10); ctx.lineTo(ox + 22 + xSkew, -10);
    ctx.lineTo(ox + 12 + xSkew, 25); ctx.lineTo(ox - 10 + xSkew, 25);
    ctx.closePath();

    // u
    let ux = ox + step;
    ctx.moveTo(ux + xSkew, -10); ctx.lineTo(ux + 12 + xSkew, -10);
    ctx.lineTo(ux + 10 + xSkew, 12); ctx.lineTo(ux + 15 + xSkew, 12);
    ctx.lineTo(ux + 18 + xSkew, -10); ctx.lineTo(ux + 30 + xSkew, -10);
    ctx.lineTo(ux + 22 + xSkew, 25); ctx.lineTo(ux - 8 + xSkew, 25);
    ctx.closePath();

    // p
    let px = ux + step + 5;
    ctx.moveTo(px + xSkew, -10); ctx.lineTo(px + 22 + xSkew, -10);
    ctx.lineTo(px + 14 + xSkew, 15); ctx.lineTo(px + 4 + xSkew, 15);
    ctx.lineTo(px - 2 + xSkew, 45); ctx.lineTo(px - 15 + xSkew, 45);
    ctx.closePath();

    // u (second)
    let ux2 = px + step - 2;
    ctx.moveTo(ux2 + xSkew, -10); ctx.lineTo(ux2 + 12 + xSkew, -10);
    ctx.lineTo(ux2 + 10 + xSkew, 12); ctx.lineTo(ux2 + 15 + xSkew, 12);
    ctx.lineTo(ux2 + 18 + xSkew, -10); ctx.lineTo(ux2 + 30 + xSkew, -10);
    ctx.lineTo(ux2 + 22 + xSkew, 25); ctx.lineTo(ux2 - 8 + xSkew, 25);
    ctx.closePath();

    // r
    let rx = ux2 + step + 5;
    ctx.moveTo(rx + xSkew, -10); ctx.lineTo(rx + 22 + xSkew, -10);
    ctx.lineTo(rx + 18 + xSkew, 2); ctx.lineTo(rx + 10 + xSkew, 2);
    ctx.lineTo(rx + 6 + xSkew, 25); ctx.lineTo(rx - 8 + xSkew, 25);
    ctx.closePath();

    // e
    let ex = rx + step - 2;
    ctx.moveTo(ex + xSkew, -10); ctx.lineTo(ex + 26 + xSkew, -10);
    ctx.lineTo(ex + 22 + xSkew, 0); ctx.lineTo(ex + 12 + xSkew, 0);
    ctx.lineTo(ex + 14 + xSkew, 10); ctx.lineTo(ex + 24 + xSkew, 10);
    ctx.lineTo(ex + 20 + xSkew, 25); ctx.lineTo(ex - 8 + xSkew, 25);
    ctx.closePath();

    if (isStroke) {
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#3b5ba5'; // 深蓝主色
      ctx.fill();
    }
  };

  drawLogoLettering(true); // 黑色粗描边
  drawLogoLettering(false); // 深蓝色填充
  
  // 贯穿 Logo 的水平浅蓝色装饰条
  ctx.save();
  ctx.clip(); 
  ctx.fillStyle = '#869cd1';
  ctx.fillRect(-220, 2, 440, 8); 
  ctx.restore();

  ctx.restore();
};

export const drawGrass = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => {
  const px = Math.floor(x);
  const py = Math.floor(y);
  ctx.fillStyle = '#4a9020';
  ctx.fillRect(px + 4, py + 8, 8, 4);
  ctx.fillStyle = '#5eb531';
  ctx.fillRect(px + 2, py + 4, 2, 8);
  ctx.fillRect(px + 6, py + 2, 2, 10);
};

export const drawRock = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => {
  const px = Math.floor(x);
  const py = Math.floor(y);
  ctx.fillStyle = '#333';
  ctx.fillRect(px, py + 4, 16, 12);
  ctx.fillStyle = '#666';
  ctx.fillRect(px + 2, py + 2, 12, 12);
  ctx.fillStyle = '#999';
  ctx.fillRect(px + 4, py + 4, 4, 4);
};

export const drawPowerUp = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, type: string) => {
  const px = Math.floor(x);
  const py = Math.floor(y);
  let color = '#00a0f0';
  if (type === 'DOUBLE') color = '#f0c000';
  if (type === 'SHIELD') color = '#a040f0';
  ctx.fillStyle = '#000';
  ctx.fillRect(px, py, 16, 16);
  ctx.fillStyle = color;
  ctx.fillRect(px + 2, py + 2, 12, 12);
  ctx.fillStyle = '#fff';
  ctx.fillRect(px + 4, py + 4, 3, 3);
};
