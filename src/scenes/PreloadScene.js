import Phaser from 'phaser';

/**
 * PreloadScene
 *  - Generates all placeholder textures programmatically using Phaser Graphics.
 *  - No external image files are required.
 */
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload() {
    this.createBackgroundTexture();
    this.createProjectileTexture();
    this.createEnemyTextures();
    this.createBlockTextures();
    this.createEffectTextures();
    this.createSlingshotTexture();
  }

  create() {
    this.scene.start('GameScene');
  }

  createBackgroundTexture() {
    let width = Number(this.sys.game.config.width);
    let height = Number(this.sys.game.config.height);

    // Jika width/height tidak valid, ambil dari parent DOM
    if (!width || !height || isNaN(width) || isNaN(height)) {
      const parent = document.getElementById('game-container');
      width = parent ? parent.offsetWidth : 1280;
      height = parent ? parent.offsetHeight : 720;
    }

    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Layered sky gradient
    const topSky = Phaser.Display.Color.ValueToColor(0xdff6ff);
    const midSky = Phaser.Display.Color.ValueToColor(0xb6e4ff);
    const bottomSky = Phaser.Display.Color.ValueToColor(0x8fd0ff);
    const steps = 8;
    for (let i = 0; i < steps; i += 1) {
      const t = i / (steps - 1);
      const col =
        t < 0.5
          ? Phaser.Display.Color.Interpolate.ColorWithColor(
              topSky,
              midSky,
              steps / 2,
              i
            )
          : Phaser.Display.Color.Interpolate.ColorWithColor(
              midSky,
              bottomSky,
              steps / 2,
              i - steps / 2
            );
      const band = Phaser.Display.Color.GetColor(col.r, col.g, col.b);
      const bandHeight = height / steps;
      g.fillStyle(band, 1);
      g.fillRect(0, i * bandHeight, width, bandHeight + 2);
    }

    // Sun and glow
    const sunX = width * 0.16;
    const sunY = height * 0.22;
    g.fillStyle(0xfff4c1, 1);
    g.fillCircle(sunX, sunY, 70);
    g.fillStyle(0xfffbd2, 0.4);
    g.fillCircle(sunX, sunY, 120);

    // Soft clouds
    g.fillStyle(0xffffff, 0.9);
    const cloudY = height * 0.18;
    g.fillEllipse(width * 0.36, cloudY, 220, 60);
    g.fillEllipse(width * 0.46, cloudY + 18, 180, 55);
    g.fillEllipse(width * 0.62, cloudY + 6, 240, 64);

    // Distant hills
    g.fillStyle(0x9ccc65, 1);
    g.fillEllipse(width * 0.22, height, width * 0.9, height * 0.85);
    g.fillStyle(0x7fbf6a, 1);
    g.fillEllipse(width * 0.86, height, width * 1.2, height * 0.85);

    // Mid-ground stripes for depth
    g.fillStyle(0x74a356, 0.25);
    for (let i = 0; i < 8; i += 1) {
      g.fillRect(0, height - 140 - i * 10, width, 6);
    }

    // Ground strip with darker edge
    g.fillStyle(0x4b3328, 1);
    g.fillRect(0, height - 44, width, 44);
    g.fillStyle(0x6d4c41, 1);
    g.fillRect(0, height - 36, width, 36);

    // Small shrubs for life
    g.fillStyle(0x567b3a, 0.7);
    for (let x = 30; x < width; x += 110) {
      const shrubH = 12 + (x % 40);
      g.fillEllipse(x, height - 38, 34, shrubH);
    }

    g.generateTexture('background-landscape', width, height);
    g.destroy();
  }

  createProjectileTexture() {
    const size = 512;
    const center = size / 2;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.clear();
    g.fillStyle(0x000000, 0);
    g.fillRect(0, 0, size, size);

    // Bomb body
    g.fillStyle(0x333742, 1);
    g.fillCircle(center, center + 30, 160);
    g.lineStyle(16, 0x1a1d26, 1);
    g.strokeCircle(center, center + 30, 160);

    // Shading
    g.fillStyle(0x4a4f5e, 0.9);
    g.fillCircle(center - 50, center - 10, 60);
    g.fillStyle(0x6b7185, 0.5);
    g.fillCircle(center - 70, center - 40, 40);

    // Wick base
    g.fillStyle(0x1a1d26, 1);
    g.fillRoundedRect(center - 26, center - 120, 52, 36, 10);
    g.lineStyle(8, 0x0c0d11, 1);
    g.strokeRoundedRect(center - 26, center - 120, 52, 36, 10);

    // Wick rope
    g.lineStyle(14, 0xc57c36, 1);
    g.beginPath();
    g.moveTo(center, center - 120);
    g.lineTo(center + 26, center - 170);
    g.lineTo(center + 8, center - 215);
    g.lineTo(center + 14, center - 236);
    g.strokePath();

    // Spark
    g.fillStyle(0xffe082, 1);
    g.fillCircle(center + 6, center - 236, 20);
    g.fillStyle(0xffb300, 1);
    g.fillCircle(center + 6, center - 236, 12);
    g.fillStyle(0xff6f00, 0.8);
    g.fillCircle(center + 6, center - 236, 6);

    g.generateTexture('projectile-bomb', size, size);
    g.destroy();
  }

  createEnemyTextures() {
    this.createEnemyAngryBoss();
    this.createEnemyShadowGoblin();
    this.createEnemyWeirdThinker();
    this.createEnemyGrandpaElder();
  }

  createEnemyAngryBoss() {
    const size = 512;
    const c = size / 2;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.clear();

    // Head
    g.fillStyle(0xffe0b2, 1);
    g.fillCircle(c, c, 200);

    // Hair
    g.fillStyle(0x5d4037, 1);
    g.fillCircle(c, c - 140, 130);
    g.fillRect(c - 130, c - 140, 260, 80);

    // Eyebrows (angry downward)
    g.lineStyle(20, 0x3e2723, 1);
    g.beginPath();
    g.moveTo(c - 110, c - 40);
    g.lineTo(c - 10, c - 60);
    g.moveTo(c + 110, c - 40);
    g.lineTo(c + 10, c - 60);
    g.strokePath();

    // Eyes
    g.fillStyle(0xffffff, 1);
    g.fillCircle(c - 70, c - 20, 32);
    g.fillCircle(c + 70, c - 20, 32);
    g.fillStyle(0x000000, 1);
    g.fillCircle(c - 70, c - 20, 14);
    g.fillCircle(c + 70, c - 20, 14);

    // Cheeks
    g.fillStyle(0xff5252, 0.8);
    g.fillCircle(c - 120, c + 40, 32);
    g.fillCircle(c + 120, c + 40, 32);

    // Mouth (simple curve)
    g.lineStyle(18, 0x3e2723, 1);
    g.beginPath();
    g.moveTo(c - 60, c + 80);
    // Phaser v3: tidak ada bezier/curve, gunakan arc untuk mulut melengkung
    g.arc(c, c + 80, 60, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
    g.strokePath();

    g.generateTexture('enemy-angry-boss', size, size);
    g.destroy();
  }

  createEnemyShadowGoblin() {
    const size = 512;
    const c = size / 2;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.clear();

    // Head
    g.fillStyle(0x212121, 1);
    g.fillCircle(c, c, 200);

    // Ears
    g.fillStyle(0x1b1b1b, 1);
    g.fillTriangle(c - 220, c, c - 120, c - 100, c - 80, c + 40);
    g.fillTriangle(c + 220, c, c + 120, c - 100, c + 80, c + 40);

    // Eyes (yellow glow)
    g.fillStyle(0xffeb3b, 1);
    g.fillEllipse(c - 70, c - 30, 70, 40);
    g.fillEllipse(c + 70, c - 30, 70, 40);
    g.fillStyle(0xffc107, 1);
    g.fillCircle(c - 70, c - 30, 16);
    g.fillCircle(c + 70, c - 30, 16);

    // Mouth - sharp grin
    g.fillStyle(0xffffff, 1);
    g.fillRect(c - 90, c + 40, 180, 40);
    for (let i = -90; i <= 90; i += 30) {
      g.fillTriangle(c + i, c + 40, c + i + 15, c + 80, c + i + 30, c + 40);
    }

    g.generateTexture('enemy-shadow-goblin', size, size);
    g.destroy();
  }

  createEnemyWeirdThinker() {
    const size = 512;
    const c = size / 2;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.clear();

    // Head
    g.fillStyle(0xb3e5fc, 1);
    g.fillCircle(c, c, 210);

    // Hair (messy)
    g.lineStyle(18, 0x455a64, 1);
    for (let i = -120; i <= 120; i += 40) {
      g.beginPath();
      g.moveTo(c + i, c - 180);
      g.lineTo(c + i + 20, c - 230);
      g.lineTo(c + i + 40, c - 180);
      g.strokePath();
    }

    // Eyes (empty stare)
    g.fillStyle(0xffffff, 1);
    g.fillCircle(c - 70, c - 20, 40);
    g.fillCircle(c + 70, c - 20, 40);
    g.fillStyle(0x90a4ae, 1);
    g.fillCircle(c - 70, c - 20, 16);
    g.fillCircle(c + 70, c - 20, 16);

    // Mouth small "o"
    g.lineStyle(16, 0x546e7a, 1);
    g.strokeCircle(c, c + 70, 26);

    // Thinking bubble "..."
    g.fillStyle(0xffffff, 1);
    g.fillCircle(c + 150, c - 150, 40);
    g.fillCircle(c + 190, c - 190, 30);
    g.fillCircle(c + 220, c - 220, 24);
    g.fillStyle(0x546e7a, 1);
    g.fillCircle(c + 220, c - 220, 4);
    g.fillCircle(c + 230, c - 220, 4);
    g.fillCircle(c + 240, c - 220, 4);

    g.generateTexture('enemy-weird-thinker', size, size);
    g.destroy();
  }

  createEnemyGrandpaElder() {
    const size = 512;
    const c = size / 2;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.clear();

    // Head
    g.fillStyle(0xffe0b2, 1);
    g.fillCircle(c, c, 200);

    // Hair
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(c, c - 160, 260, 120);
    g.fillCircle(c - 190, c - 40, 60);
    g.fillCircle(c + 190, c - 40, 60);

    // Beard
    g.fillEllipse(c, c + 160, 260, 140);

    // Glasses
    g.lineStyle(12, 0x795548, 1);
    g.strokeCircle(c - 80, c - 20, 50);
    g.strokeCircle(c + 80, c - 20, 50);
    g.beginPath();
    g.moveTo(c - 30, c - 20);
    g.lineTo(c + 30, c - 20);
    g.strokePath();

    // Eyes
    g.fillStyle(0x000000, 1);
    g.fillCircle(c - 80, c - 20, 10);
    g.fillCircle(c + 80, c - 20, 10);

    // Mouth (talking/grumpy)
    g.lineStyle(14, 0x6d4c41, 1);
    g.beginPath();
    g.moveTo(c - 60, c + 40);
    g.lineTo(c - 10, c + 60);
    g.lineTo(c + 40, c + 40);
    g.strokePath();

    g.generateTexture('enemy-grandpa-elder', size, size);
    g.destroy();
  }

  createBlockTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Wooden block
    g.clear();
    g.fillStyle(0x8d6e63, 1);
    g.fillRoundedRect(0, 0, 200, 40, 6);
    g.lineStyle(2, 0x5d4037, 1);
    g.strokeRoundedRect(0, 0, 200, 40, 6);
    g.generateTexture('block-wood', 200, 40);

    // Steel block
    g.clear();
    g.fillStyle(0xb0bec5, 1);
    g.fillRoundedRect(0, 0, 200, 40, 4);
    g.lineStyle(2, 0x546e7a, 1);
    g.strokeRoundedRect(0, 0, 200, 40, 4);
    g.generateTexture('block-steel', 200, 40);

    // Document box
    g.clear();
    g.fillStyle(0xfff3e0, 1);
    g.fillRoundedRect(0, 0, 80, 80, 6);
    g.lineStyle(2, 0xffcc80, 1);
    g.strokeRoundedRect(0, 0, 80, 80, 6);
    g.lineStyle(2, 0xffb74d, 1);
    g.beginPath();
    g.moveTo(10, 20);
    g.lineTo(70, 20);
    g.moveTo(10, 40);
    g.lineTo(60, 40);
    g.strokePath();
    g.generateTexture('block-box', 80, 80);

    // Narrow platform for hanging
    g.clear();
    g.fillStyle(0x6d4c41, 1);
    g.fillRoundedRect(0, 0, 220, 30, 8);
    g.generateTexture('block-platform', 220, 30);

    g.destroy();
  }

  createEffectTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Generic circle particle
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('particle-circle', 16, 16);

    // Glasses sprite for Grandpa Elder defeat
    g.clear();
    g.lineStyle(4, 0x000000, 1);
    g.strokeCircle(12, 12, 10);
    g.strokeCircle(36, 12, 10);
    g.beginPath();
    g.moveTo(22, 12);
    g.lineTo(26, 12);
    g.strokePath();
    g.generateTexture('particle-glasses', 48, 24);

    // Small trail circle
    g.clear();
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(6, 6, 6);
    g.generateTexture('projectile-trail', 12, 12);

    g.destroy();
  }

  createSlingshotTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Simple wooden slingshot base
    g.clear();
    g.fillStyle(0x6d4c41, 1);
    g.fillRoundedRect(0, 0, 40, 160, 12);
    g.fillRoundedRect(-30, -10, 40, 90, 12);
    g.fillRoundedRect(30, -10, 40, 90, 12);

    g.generateTexture('slingshot-base', 100, 180);
    g.destroy();
  }
}
