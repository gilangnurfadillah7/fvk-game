import Phaser from 'phaser';

/**
 * GameScene
 *  - Sets up MatterJS physics world.
 *  - Implements slingshot mechanics with a fist projectile.
 *  - Creates one full level with four unique enemies.
 *  - Handles collisions, defeat effects, and win/lose conditions.
 */
export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });

    this.slingshotAnchor = new Phaser.Math.Vector2(150, 360);
    this.slingRadius = 120;
    this.pullStrength = 0;
    this.minLaunchSpeed = 7;
    this.maxLaunchSpeed = 24;

    this.projectile = null;
    this.isDragging = false;
    this.isLaunched = false;
    this.aimDots = [];

    this.tensionGraphics = null;

    this.enemies = [];
    this.remainingEnemies = 0;

    this.projectilesLeft = 3;
    this.trailTimer = 0;

    this.statusText = null;
    this.shotsText = null;
    this.hintText = null;

    this.levelCleared = false;
    this.levelFailed = false;

    this.worldWidth = 0;
    this.worldHeight = 0;
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.worldWidth = width * 2.4;
    this.worldHeight = height;

    // Reposition sling based on viewport so it sits on a perch and not flush to the edge
    this.slingshotAnchor.set(width * 0.18, height - 150);
    this.slingRadius = Math.max(120, Math.min(170, height * 0.2));

    // Background
    this.add.image(0, 0, 'background-landscape').setOrigin(0, 0).setDepth(-10);

    // Matter world bounds
    this.matter.world.setBounds(0, 0, this.worldWidth, height, 64, true, true, true, true);

    // Slightly wider world so projectiles can fly to the right
    this.cameras.main.setBounds(0, 0, this.worldWidth, height);
    this.cameras.main.setLerp(0.12, 0.12);
    this.cameras.main.setZoom(0.78);

    // Ground
    this.createGround();

    // Level layout
    this.createLevelLayout();

    // UI overlays
    this.createUI();
    this.createHint();

    // Slingshot and first projectile
    this.createSlingshot();
    this.createProjectile();
    this.createAimPreview();

    // Collision handling
    this.matter.world.on('collisionstart', this.handleCollisionStart, this);

    // Input handlers
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    this.input.keyboard.on('keydown-R', () => {
      if (!this.levelCleared && !this.levelFailed) {
        this.scene.restart();
      }
    });
  }

  createGround() {
    const width = this.worldWidth;
    const height = this.worldHeight;

    const ground = this.matter.add.image(width / 2, height - 20, 'block-steel', null, {
      isStatic: true
    });
    ground.setScale(width / 200, 1); // Stretch horizontally
    ground.setDepth(-1);
    ground.setFriction(0.9, 0);
    ground.setBounce(0.05);
    ground.setData('isGround', true);
    ground.setData('isBlock', true);
  }

  createLevelLayout() {
    const h = this.worldHeight;
    const groundY = h - 70;
    const worldMid = this.scale.width;

    // Perch for slingshot (small rocky ledge)
    const perch = this.matter.add.image(this.slingshotAnchor.x + 20, groundY - 28, 'block-steel', null, {
      isStatic: true
    });
    perch.setScale(0.8, 1);
    perch.setData('isBlock', true);
    perch.setDepth(0);

    // Lower foreground crate for flavor near sling
    const slingCrate = this.matter.add.image(this.slingshotAnchor.x + 110, groundY - 44, 'block-box');
    this.tuneBlock(slingCrate, 'box');

    // Structure A (mid-left smaller fort)
    const fortAX = worldMid * 1.05;
    const baseA1 = this.matter.add.image(fortAX - 40, groundY - 10, 'block-wood');
    const baseA2 = this.matter.add.image(fortAX + 40, groundY - 10, 'block-wood');
    this.tuneBlock(baseA1, 'wood');
    this.tuneBlock(baseA2, 'wood');

    const colA1 = this.matter.add.image(fortAX - 40, groundY - 60, 'block-steel');
    const colA2 = this.matter.add.image(fortAX + 40, groundY - 60, 'block-steel');
    this.tuneBlock(colA1, 'steel');
    this.tuneBlock(colA2, 'steel');

    const beamA = this.matter.add.image(fortAX, groundY - 110, 'block-wood');
    this.tuneBlock(beamA, 'wood');

    const topCrateA = this.matter.add.image(fortAX, groundY - 160, 'block-box');
    this.tuneBlock(topCrateA, 'box');

    // Structure B (larger multi-level fort)
    const fortBX = worldMid * 1.55;
    const baseBSpacing = 90;
    const baseB1 = this.matter.add.image(fortBX - baseBSpacing, groundY - 12, 'block-steel');
    const baseB2 = this.matter.add.image(fortBX, groundY - 12, 'block-steel');
    const baseB3 = this.matter.add.image(fortBX + baseBSpacing, groundY - 12, 'block-steel');
    [baseB1, baseB2, baseB3].forEach((b) => this.tuneBlock(b, 'steel'));

    const colB1 = this.matter.add.image(fortBX - baseBSpacing, groundY - 64, 'block-wood');
    const colB2 = this.matter.add.image(fortBX, groundY - 64, 'block-wood');
    const colB3 = this.matter.add.image(fortBX + baseBSpacing, groundY - 64, 'block-wood');
    [colB1, colB2, colB3].forEach((b) => this.tuneBlock(b, 'wood'));

    const beamBLower = this.matter.add.image(fortBX, groundY - 110, 'block-wood');
    this.tuneBlock(beamBLower, 'wood');

    const colBTop1 = this.matter.add.image(fortBX - baseBSpacing, groundY - 160, 'block-box');
    const colBTop2 = this.matter.add.image(fortBX + baseBSpacing, groundY - 160, 'block-box');
    this.tuneBlock(colBTop1, 'box');
    this.tuneBlock(colBTop2, 'box');

    const beamBUpper = this.matter.add.image(fortBX, groundY - 210, 'block-wood');
    this.tuneBlock(beamBUpper, 'wood');

    const roofB1 = this.matter.add.image(fortBX - 60, groundY - 260, 'block-wood');
    const roofB2 = this.matter.add.image(fortBX + 60, groundY - 260, 'block-wood');
    this.tuneBlock(roofB1, 'wood');
    this.tuneBlock(roofB2, 'wood');

    const capBox = this.matter.add.image(fortBX, groundY - 300, 'block-box');
    this.tuneBlock(capBox, 'box');

    // Bridge-like mini platform between forts
    const bridgeX = worldMid * 1.28;
    const bridgeY = groundY - 130;
    const bridge = this.matter.add.image(bridgeX, bridgeY, 'block-platform', null, { isStatic: true });
    bridge.setData('isBlock', true);
    bridge.setDepth(1);

    // Scatter some light crates under the bridge
    const looseBox1 = this.matter.add.image(bridgeX - 60, groundY - 40, 'block-box');
    const looseBox2 = this.matter.add.image(bridgeX + 40, groundY - 60, 'block-box');
    this.tuneBlock(looseBox1, 'box');
    this.tuneBlock(looseBox2, 'box');

    // Enemies placed across the structures
    this.createEnemy(fortAX, groundY - 200, 'enemy-angry-boss', 'angry-boss');
    this.createEnemy(bridgeX, bridgeY - 50, 'enemy-shadow-goblin', 'shadow-goblin');
    this.createEnemy(fortBX - baseBSpacing, groundY - 240, 'enemy-weird-thinker', 'weird-thinker');
    this.createEnemy(fortBX + baseBSpacing, groundY - 140, 'enemy-grandpa-elder', 'grandpa-elder');
  }

  createEnemy(x, y, textureKey, type) {
    const enemy = this.matter.add.image(x, y, textureKey);
    enemy.setCircle(64, { restitution: 0.2 });
    enemy.setScale(0.35);
    enemy.setDepth(2);
    enemy.setBounce(0.22);
    enemy.setFriction(0.5);
    enemy.setFrictionAir(0.0025);
    enemy.setDensity(0.0015);
    enemy.setAngularVelocity(0);
    enemy.setData('isEnemy', true);
    enemy.setData('type', type);
    enemy.setData('hp', 3);
    enemy.setName(`enemy-${type}`);

    this.enemies.push(enemy);
    this.remainingEnemies += 1;
  }

  createSlingshot() {
    const { x, y } = this.slingshotAnchor;

    this.add.circle(x, y, 14, 0xffffff, 0.35).setDepth(1);
    this.add.circle(x, y, 6, 0x2f2b24, 0.9).setDepth(2);

    // Slingshot base graphic
    this.add
      .image(x, y + 40, 'slingshot-base')
      .setOrigin(0.5, 1)
      .setDepth(2);

    // Tension line graphics
    this.tensionGraphics = this.add.graphics();
    this.tensionGraphics.setDepth(3);
  }

  createProjectile() {
    const { x, y } = this.slingshotAnchor;

    this.projectile = this.matter.add.image(x, y, 'projectile-bomb');
    this.projectile.setScale(0.24);
    this.projectile.setCircle(40);
    this.projectile.setBounce(0.32);
    this.projectile.setFriction(0.8);
    this.projectile.setFrictionAir(0.01);
    this.projectile.setAngularVelocity(0);
    this.projectile.setDensity(0.0022);
    this.projectile.setDepth(4);
    this.projectile.setStatic(true);
    this.projectile.setIgnoreGravity(true);
    this.projectile.setData('isProjectile', true);
    this.projectile.setName('projectile-bomb');

    this.isDragging = false;
    this.isLaunched = false;

    // Camera follows projectile slightly after launch
    this.cameras.main.startFollow(this.projectile, true, 0.12, 0.12, -180, 0);

    this.pullStrength = 0;
    this.hideAimPreview();
    this.updateUI();
  }

  createUI() {
    const panel = this.add.graphics();
    panel.fillStyle(0x0e1b29, 0.45);
    panel.fillRoundedRect(8, 8, 260, 76, 14);
    panel.setScrollFactor(0);
    panel.setDepth(9);
    this.uiPanel = panel;

    this.statusText = this.add
      .text(16, 16, '', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '20px',
        color: '#f9f9f9',
        stroke: '#ffffff',
        strokeThickness: 2
      })
      .setScrollFactor(0)
      .setDepth(10);

    this.shotsText = this.add
      .text(16, 42, '', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '18px',
        color: '#e6ffd8',
        stroke: '#ffffff',
        strokeThickness: 2
      })
      .setScrollFactor(0)
      .setDepth(10);

    this.updateUI();
  }

  createHint() {
    const w = this.scale.width;

    this.hintText = this.add
      .text(w - 20, 18, 'Drag, aim, release\nR: restart level', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '16px',
        color: '#102131',
        backgroundColor: 'rgba(255,255,255,0.8)',
        padding: { x: 10, y: 6 }
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10)
      .setAlpha(0.92);
  }

  updateUI() {
    if (this.statusText) {
      this.statusText.setText(`Enemies remaining: ${this.remainingEnemies}`);
    }
    if (this.shotsText) {
      this.shotsText.setText(`Shots left: ${this.projectilesLeft}`);
    }
  }

  handlePointerDown(pointer) {
    if (this.levelCleared || this.levelFailed) return;
    if (!this.projectile || this.isLaunched) return;

    const worldPoint = pointer.positionToCamera(this.cameras.main);
    const distanceToProjectile = Phaser.Math.Distance.Between(
      worldPoint.x,
      worldPoint.y,
      this.projectile.x,
      this.projectile.y
    );
    const distanceToAnchor = Phaser.Math.Distance.Between(
      worldPoint.x,
      worldPoint.y,
      this.slingshotAnchor.x,
      this.slingshotAnchor.y
    );

    // Allow generous grab radius so the fist is always draggable
    if (distanceToProjectile <= 90 || distanceToAnchor <= this.slingRadius * 0.65) {
      this.isDragging = true;
    }
  }

  handlePointerMove(pointer) {
    if (!this.isDragging || !this.projectile || this.levelCleared || this.levelFailed) return;

    const worldPoint = pointer.positionToCamera(this.cameras.main);
    const { x: ax, y: ay } = this.slingshotAnchor;

    const dx = worldPoint.x - ax;
    const dy = worldPoint.y - ay;
    const distance = Math.min(this.slingRadius, Math.sqrt(dx * dx + dy * dy));
    const angle = Math.atan2(dy, dx);

    const newX = ax + Math.cos(angle) * distance;
    const newY = ay + Math.sin(angle) * distance;

    this.projectile.setStatic(true);
    this.projectile.setIgnoreGravity(true);
    this.projectile.setPosition(newX, newY);

    this.pullStrength = distance / this.slingRadius;
    this.drawTensionLine();
    this.updateAimPreview();
  }

  handlePointerUp() {
    if (!this.isDragging || !this.projectile || this.levelCleared || this.levelFailed) return;

    this.isDragging = false;

    const { x: ax, y: ay } = this.slingshotAnchor;
    const px = this.projectile.x;
    const py = this.projectile.y;

    // Pull vector from anchor to projectile
    const pullX = px - ax;
    const pullY = py - ay;


    // Launch velocity is opposite of pull vector
    const launch = this.computeLaunchVelocity(px, py, ax, ay);

    this.projectile.setStatic(false);
    this.projectile.setIgnoreGravity(false);
    this.projectile.setVelocity(launch.vx, launch.vy);
    this.projectile.setAngularVelocity(0.1 * launch.pullAmount);

    this.isLaunched = true;
    this.projectilesLeft = Math.max(0, this.projectilesLeft - 1);
    this.clearTensionLine();
    this.hideAimPreview();
    this.updateUI();
  }

  computeLaunchVelocity(px, py, ax, ay) {
    const pullX = px - ax;
    const pullY = py - ay;
    const distance = Phaser.Math.Clamp(Math.sqrt(pullX * pullX + pullY * pullY), 0, this.slingRadius);
    const pullAmount = distance / this.slingRadius;
    const speed = Phaser.Math.Linear(this.minLaunchSpeed, this.maxLaunchSpeed, pullAmount);
    const angle = Math.atan2(-pullY, -pullX);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    return { vx, vy, pullAmount };
  }

  drawTensionLine() {
    if (!this.tensionGraphics || !this.projectile) return;

    const { x: ax, y: ay } = this.slingshotAnchor;

    this.tensionGraphics.clear();
    const pull = Phaser.Math.Clamp(
      Phaser.Math.Distance.Between(ax, ay, this.projectile.x, this.projectile.y) / this.slingRadius,
      0,
      1
    );
    const thickness = 5 + pull * 4;
    this.tensionGraphics.lineStyle(thickness, 0x3b2a20, 0.95);
    this.tensionGraphics.beginPath();
    this.tensionGraphics.moveTo(ax, ay);
    this.tensionGraphics.lineTo(this.projectile.x, this.projectile.y);
    this.tensionGraphics.strokePath();

    this.tensionGraphics.lineStyle(thickness * 0.5, 0xf6c244, 0.6);
    this.tensionGraphics.beginPath();
    this.tensionGraphics.moveTo(ax, ay + 4);
    this.tensionGraphics.lineTo(this.projectile.x, this.projectile.y + 4);
    this.tensionGraphics.strokePath();
  }

  clearTensionLine() {
    if (this.tensionGraphics) {
      this.tensionGraphics.clear();
    }
  }

  createAimPreview() {
    this.aimDots = [];
    for (let i = 0; i < 16; i += 1) {
      const dot = this.add
        .image(this.slingshotAnchor.x, this.slingshotAnchor.y, 'projectile-trail')
        .setAlpha(0)
        .setDepth(3)
        .setScale(0.9 - i * 0.04);
      this.aimDots.push(dot);
    }
  }

  hideAimPreview() {
    if (!this.aimDots) return;
    this.aimDots.forEach((dot) => dot.setAlpha(0));
  }

  updateAimPreview() {
    if (!this.projectile || !this.isDragging || !this.aimDots.length) return;

    const { x: ax, y: ay } = this.slingshotAnchor;
    const launch = this.computeLaunchVelocity(this.projectile.x, this.projectile.y, ax, ay);
    const gravity = this.matter.world.engine.gravity.y || 0;
    const step = 0.7;

    let px = this.projectile.x;
    let py = this.projectile.y;
    let vx = launch.vx;
    let vy = launch.vy;

    this.aimDots.forEach((dot, index) => {
      px += vx * step;
      py += vy * step;
      vy += gravity * step;

      dot.setPosition(px, py);
      dot.setAlpha(0.9 - index * 0.04);
      dot.setScale(0.9 - index * 0.035);
    });
  }

  handleCollisionStart(event) {
    const pairs = event.pairs;

    for (let i = 0; i < pairs.length; i += 1) {
      const pair = pairs[i];
      const bodyA = pair.bodyA;
      const bodyB = pair.bodyB;

      const goA = bodyA.gameObject;
      const goB = bodyB.gameObject;

      if (!goA || !goB) {
        continue;
      }

      const velA = bodyA.velocity || { x: 0, y: 0 };
      const velB = bodyB.velocity || { x: 0, y: 0 };
      const relativeVelocity = Phaser.Math.Distance.Between(velA.x, velA.y, velB.x, velB.y);
      const massFactor = (bodyA.mass + bodyB.mass) * 0.5;
      const impact = relativeVelocity * (0.3 + massFactor * 0.12);

      const impactX = (goA.x + goB.x) / 2;
      const impactY = (goA.y + goB.y) / 2;

      const isProjectileA = goA.getData('isProjectile');
      const isProjectileB = goB.getData('isProjectile');
      const isBlockA = goA.getData('isBlock');
      const isBlockB = goB.getData('isBlock');
      const isEnemyA = goA.getData('isEnemy');
      const isEnemyB = goB.getData('isEnemy');

      // Slow motion and camera shake on strong projectile impact
      if ((isProjectileA || isProjectileB) && impact > 6) {
        this.triggerImpactEffects(impact, impactX, impactY);
      }

      // Enemy damage
      if (isEnemyA && (isProjectileB || isBlockB)) {
        this.damageEnemy(goA, impact);
      } else if (isEnemyB && (isProjectileA || isBlockA)) {
        this.damageEnemy(goB, impact);
      }
    }
  }

  triggerImpactEffects(impactStrength, x, y) {
    // Clamp strength
    const strength = Phaser.Math.Clamp(impactStrength, 6, 18);

    // Slight slow motion
    this.matter.world.engine.timing.timeScale = 0.55;
    this.time.delayedCall(200, () => {
      this.matter.world.engine.timing.timeScale = 1;
    });

    // Camera shake
    const intensity = 0.004 + (strength - 6) * 0.0012;
    this.cameras.main.shake(200, intensity);

    // Generic particle burst
    const emitter = this.add.particles(x, y, 'particle-circle', {
      speed: { min: -150, max: 150 },
      scale: { start: 0.6, end: 0 },
      lifespan: 400,
      gravityY: 300,
      quantity: 20,
      tint: 0xffffff,
      emitting: false
    });

    emitter.explode(20, x, y);

    this.time.delayedCall(500, () => {
      emitter.manager && emitter.manager.destroy();
    });
  }

  damageEnemy(enemy, impact) {
    if (!enemy || enemy.getData('defeated')) {
      return;
    }

    // Only high-impact collisions damage enemies
    if (impact < 3.5) {
      return;
    }

    const damage = impact > 12 ? 3 : impact > 8 ? 2 : 1;
    const currentHp = enemy.getData('hp') || 3;
    const newHp = currentHp - damage;

    enemy.setData('hp', newHp);

    // Small squash effect
    this.tweens.add({
      targets: enemy,
      scaleX: enemy.scaleX * 1.05,
      scaleY: enemy.scaleY * 0.95,
      duration: 60,
      yoyo: true
    });

    if (newHp <= 0) {
      this.defeatEnemy(enemy);
    }
  }

  defeatEnemy(enemy) {
    if (!enemy || enemy.getData('defeated')) {
      return;
    }

    enemy.setData('defeated', true);
    this.remainingEnemies = Math.max(0, this.remainingEnemies - 1);
    this.updateUI();

    const type = enemy.getData('type');
    const x = enemy.x;
    const y = enemy.y;

    // Pop animation & specific defeat effects
    this.tweens.add({
      targets: enemy,
      scaleX: enemy.scaleX * 1.4,
      scaleY: enemy.scaleY * 1.4,
      alpha: 0,
      duration: 180,
      ease: 'Back.easeIn',
      onComplete: () => {
        enemy.destroy();
      }
    });

    this.spawnEnemyDefeatEffect(type, x, y);

    if (this.remainingEnemies === 0 && !this.levelCleared) {
      this.onLevelCleared();
    }
  }

  spawnEnemyDefeatEffect(type, x, y) {
    const baseConfig = {
      speed: { min: -160, max: 160 },
      scale: { start: 0.7, end: 0 },
      lifespan: 500,
      gravityY: 350,
      quantity: 24,
      emitting: false
    };

    let tint = 0xffffff;

    if (type === 'angry-boss') {
      tint = 0xff5252; // Red burst
    } else if (type === 'shadow-goblin') {
      tint = 0xffeb3b; // Yellow glow burst
    } else if (type === 'weird-thinker') {
      tint = 0x90caf9; // Soft bluish burst
    } else if (type === 'grandpa-elder') {
      tint = 0xffffff; // Neutral burst; extra glasses sprite below
    }

    const emitter = this.add.particles(x, y, 'particle-circle', { ...baseConfig, tint });

    emitter.explode(26, x, y);

    // Extra visual details for specific enemies
    if (type === 'weird-thinker') {
      const bubbleText = this.add
        .text(x, y - 40, '...', {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '28px',
          color: '#546e7a',
          backgroundColor: 'rgba(255,255,255,0.8)'
        })
        .setOrigin(0.5);

      this.tweens.add({
        targets: bubbleText,
        y: y - 120,
        alpha: 0,
        duration: 600,
        ease: 'Sine.easeOut',
        onComplete: () => bubbleText.destroy()
      });
    }

    if (type === 'grandpa-elder') {
      const glasses = this.add
        .image(x, y - 30, 'particle-glasses')
        .setScale(0.6);

      this.tweens.add({
        targets: glasses,
        x: x + 60,
        y: y - 120,
        angle: 40,
        alpha: 0,
        duration: 700,
        ease: 'Cubic.easeOut',
        onComplete: () => glasses.destroy()
      });
    }

    this.time.delayedCall(700, () => {
      emitter.manager && emitter.manager.destroy();
    });
  }

  tuneBlock(block, material) {
    if (!block) return;

    const materials = {
      wood: { friction: 0.4, restitution: 0.12, air: 0.002, density: 0.0009 },
      steel: { friction: 0.7, restitution: 0.06, air: 0.001, density: 0.0024 },
      box: { friction: 0.35, restitution: 0.18, air: 0.003, density: 0.0007 },
      platform: { friction: 0.6, restitution: 0.05, air: 0.001 }
    };

    const config = materials[material] || materials.wood;
    block.setData('isBlock', true);
    block.setFriction(config.friction);
    block.setBounce(config.restitution);
    if (config.air !== undefined) {
      block.setFrictionAir(config.air);
    }
    if (!block.body || block.body.isStatic) {
      return;
    }
    if (config.density) {
      block.setDensity(config.density);
    }
  }

  onLevelCleared() {
    this.levelCleared = true;
    this.matter.world.pause();

    const w = this.scale.width;
    const h = this.scale.height;

    const overlay = this.add
      .rectangle(w / 2, h / 2, w * 0.8, 160, 0x000000, 0.65)
      .setScrollFactor(0)
      .setDepth(20);

    const text = this.add
      .text(w / 2, h / 2 - 30, 'LEVEL CLEARED!', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '40px',
        color: '#ffeb3b'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21);

    const button = this.add
      .text(w / 2, h / 2 + 30, 'Restart', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        backgroundColor: '#4caf50',
        padding: { x: 16, y: 6 }
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
      .setInteractive({ useHandCursor: true });

    button.on('pointerup', () => {
      overlay.destroy();
      text.destroy();
      button.destroy();
      this.scene.restart();
    });
  }

  showLevelFailed() {
    if (this.levelFailed || this.levelCleared) return;

    this.levelFailed = true;
    this.matter.world.pause();

    const w = this.scale.width;
    const h = this.scale.height;

    const overlay = this.add
      .rectangle(w / 2, h / 2, w * 0.8, 160, 0x000000, 0.7)
      .setScrollFactor(0)
      .setDepth(20);

    const text = this.add
      .text(w / 2, h / 2 - 30, 'TRY AGAIN', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '40px',
        color: '#ffab91'
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21);

    const button = this.add
      .text(w / 2, h / 2 + 30, 'Restart', {
        fontFamily: '"Trebuchet MS", "Arial Black", sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        backgroundColor: '#f4511e',
        padding: { x: 16, y: 6 }
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(21)
      .setInteractive({ useHandCursor: true });

    button.on('pointerup', () => {
      overlay.destroy();
      text.destroy();
      button.destroy();
      this.scene.restart();
    });
  }

  removeProjectile() {
    if (this.projectile) {
      this.cameras.main.stopFollow();
      this.projectile.destroy();
      this.projectile = null;
    }
    this.isLaunched = false;
    this.isDragging = false;
    this.clearTensionLine();
    this.hideAimPreview();
  }

  update(time, delta) {
    if (this.isDragging) {
      this.updateAimPreview();
    }

    if (this.projectile && this.isLaunched && !this.levelCleared && !this.levelFailed) {
      this.updateProjectileTrail(time);
      this.checkProjectileRestOrOutOfBounds();
    }

    this.checkEnemiesOutOfBounds();
  }

  updateProjectileTrail(time) {
    if (!this.projectile) return;

    const body = this.projectile.body;
    if (!body) return;

    const speed = body.speed || 0;
    if (speed < 1) return;

    if (time >= this.trailTimer) {
      const trail = this.add
        .image(this.projectile.x, this.projectile.y, 'projectile-trail')
        .setDepth(1)
        .setAlpha(0.85)
        .setTint(0xf5e9d7);

      this.tweens.add({
        targets: trail,
        alpha: 0,
        scale: 0.2,
        duration: 300,
        onComplete: () => {
          trail.destroy();
        }
      });

      this.trailTimer = time + 60;
    }
  }

  checkProjectileRestOrOutOfBounds() {
    if (!this.projectile || this.levelCleared || this.levelFailed) return;

    const body = this.projectile.body;
    if (!body) return;

    const speed = body.speed || 0;
    const w = this.worldWidth;
    const h = this.worldHeight;

    const outOfBounds =
      this.projectile.y > h + 200 ||
      this.projectile.x < -200 ||
      this.projectile.x > w + 200;

    const nearlyStopped = speed < 0.25;

    if ((outOfBounds || nearlyStopped) && this.isLaunched) {
      this.removeProjectile();

      if (this.remainingEnemies > 0) {
        if (this.projectilesLeft > 0) {
          // Next projectile after brief pause
          this.time.delayedCall(600, () => {
            if (!this.levelCleared && !this.levelFailed) {
              this.createProjectile();
            }
          });
        } else {
          this.showLevelFailed();
        }
      }
    }
  }

  checkEnemiesOutOfBounds() {
    const h = this.scale.height;

    this.enemies.forEach((enemy) => {
      if (!enemy || enemy.getData('defeated')) return;

      if (enemy.y > h + 200) {
        this.defeatEnemy(enemy);
      }
    });
  }
}
