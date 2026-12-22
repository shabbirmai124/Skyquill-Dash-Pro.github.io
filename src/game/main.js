import { GAME_CONFIG } from './config.js';
import { storage } from './storage.js';
import { audio } from './audio.js';
import { particles } from './particles.js';
import { Background } from './background.js';
import { Bird, PipeSpawner } from './entities.js';
import { InputManager } from './input.js';
import { UIManager } from './ui.js';
import { getSkinById } from './birdRenderer.js';
import {
  advanceFixedTimestep,
  checkGroundCollision,
  evaluateCombo,
} from './physics.js';

export const GameState = {
  MENU: 'MENU',
  READY: 'READY',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER',
  CONTINUE: 'CONTINUE',
};

export class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.state = GameState.MENU;
    this.score = 0;
    this.coinsEarned = 0;
    this.comboCount = 0;
    this.lastPipeTime = 0;
    this.maxComboThisRun = 0;
    this.continuesUsed = 0;
    this._runFinalized = false;
    this.continueTimer = 0;
    this.continueInterval = null;
    this._dieSoundTimer = null;
    this._gameOverDelayTimer = null;

    this.lastFrameTime = performance.now();
    this.accumulator = 0;
    this.hitstopTimer = 0;

    this.initCanvasResolution();
    storage.load();

    this.background = new Background();
    this.pipeSpawner = new PipeSpawner();
    this.bird = new Bird();
    this.input = new InputManager(this.canvas);
    this.ui = new UIManager(this);

    this.input.onJump(() => this.handleJumpInput());
    this.input.onPause(() => this.togglePause());
    this.input.onAnyKey(() => this.handleAnyKey());

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const loadingScreen = document.getElementById('loading-screen');
      if (loadingScreen) loadingScreen.style.display = 'none';
      this.startReady();
      this.startGame();
    } else {
      this.quitToMenu();
    }

    this.lastFrameTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  initCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = GAME_CONFIG.CANVAS_WIDTH * dpr;
    this.canvas.height = GAME_CONFIG.CANVAS_HEIGHT * dpr;
    this.canvas.style.width = `${GAME_CONFIG.CANVAS_WIDTH}px`;
    this.canvas.style.height = `${GAME_CONFIG.CANVAS_HEIGHT}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  handleJumpInput() {
    if (this.state === GameState.MENU) {
      if (!this.ui.hasBlockingModalOpen()) {
        audio.init();
        this.startReady();
      }
    } else if (this.state === GameState.READY) {
      this.startGame();
    } else if (this.state === GameState.PLAYING) {
      this.bird.jump();
      audio.playJump();
    }
  }

  handleAnyKey() {
    if (this.state === GameState.MENU && !this.ui.hasBlockingModalOpen()) {
      audio.init();
    }
  }

  startReady() {
    this._cancelPendingTimers();
    this.state = GameState.READY;
    this.score = 0;
    this.coinsEarned = 0;
    this.comboCount = 0;
    this.maxComboThisRun = 0;
    this.continuesUsed = 0;
    this._runFinalized = false;
    this.lastPipeTime = 0;
    this.hitstopTimer = 0;
    this.accumulator = 0;

    this.bird.reset();
    this.pipeSpawner.reset();
    particles.clear();
    this.input.clearInputs();

    this.ui.setHUDScore(0);
    this.ui.setHUDCoins(storage.data.coins);
    this.ui.hideCombo();
    this.ui.showScreen('ready');
  }

  startGame() {
    this.state = GameState.PLAYING;
    this.bird.jump();
    audio.playJump();
    audio.startMusic();
    this.ui.showScreen('playing');
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      audio.stopMusic();
      this.ui.showScreen('pause');
    } else if (this.state === GameState.PAUSED) {
      this.resumeGame();
    }
  }

  resumeGame() {
    this.state = GameState.PLAYING;
    this.lastFrameTime = performance.now();
    this.accumulator = 0;
    this.input.clearInputs();
    audio.startMusic();
    this.ui.showScreen('playing');
  }

  quitToMenu() {
    this._cancelPendingTimers();
    this.state = GameState.MENU;
    this.hitstopTimer = 0;
    this.accumulator = 0;
    audio.stopMusic();
    this.bird.reset();
    this.pipeSpawner.reset();
    particles.clear();
    this.input.clearInputs();
    this.ui.hideCombo();
    this.ui.showScreen('menu');
  }

  incrementScore() {
    this.score += 1;
    this.ui.setHUDScore(this.score);
    audio.playScore();

    const now = performance.now();
    const combo = evaluateCombo(now, this.lastPipeTime, this.comboCount, GAME_CONFIG.COMBO);
    this.comboCount = combo.comboCount;
    this.lastPipeTime = now;
    if (this.comboCount > this.maxComboThisRun) {
      this.maxComboThisRun = this.comboCount;
    }

    if (combo.coinBonus > 0) {
      storage.addCoins(combo.coinBonus);
      this.coinsEarned += combo.coinBonus;
      this.ui.setHUDCoins(storage.data.coins);
    }

    if (this.comboCount >= 2) {
      this.ui.showCombo(this.comboCount, combo.multiplier);
      particles.spawnRing(this.bird.x, this.bird.y, '#fde047', 48, 0.38, 2.8);
      particles.spawnPopup(this.bird.x + 12, this.bird.y - 26, `${this.comboCount}x COMBO!`, '#fde047', 1.15);
    } else {
      this.ui.hideCombo();
      particles.spawnPopup(this.bird.x + 10, this.bird.y - 22, '+1', '#e0f2fe', 0.96);
    }

    storage.checkAchievements(this.score, this.maxComboThisRun, (ach) => {
      this.ui.showToast(`Achievement: ${ach.name}! (+${ach.reward} coins)`, 'success');
      this.ui.setHUDCoins(storage.data.coins);
    });
  }

  collectCoin(x, y) {
    storage.addCoins(1);
    this.coinsEarned += 1;
    this.ui.setHUDCoins(storage.data.coins);
    particles.spawnStars(x, y);
    particles.spawnPopup(x, y - 16, '+1 ★', '#7dd3fc', 1.05);
    audio.playScore();

    storage.checkAchievements(this.score, this.maxComboThisRun, (ach) => {
      this.ui.showToast(`Achievement: ${ach.name}! (+${ach.reward} coins)`, 'success');
      this.ui.setHUDCoins(storage.data.coins);
    });
  }

  handleCollision() {
    if (this.state === GameState.GAMEOVER || this.state === GameState.CONTINUE) return;

    this.bird.isDead = true;
    this.state = GameState.GAMEOVER;
    this.comboCount = 0;
    this.hitstopTimer = GAME_CONFIG.HITSTOP_SEC;
    this.ui.hideCombo();

    audio.stopMusic();
    audio.playHit();
    particles.triggerShake(0.95, 14);
    particles.triggerFlash(0.55);

    const skin = getSkinById(storage.data.selectedSkin);
    particles.spawnFeathers(this.bird.x, this.bird.y, skin.color, skin.accent);

    this._cancelCollisionTimers();
    this._dieSoundTimer = setTimeout(() => audio.playDie(), 140);

    if (this.score > storage.data.highScore) {
      storage.data.highScore = this.score;
      this.ui.showToast('New High Score!', 'success');
    }

    storage.updateMaxCombo(this.maxComboThisRun);
    storage.save();

    this._gameOverDelayTimer = setTimeout(() => {
      if (this.state === GameState.GAMEOVER) {
        if (this.continuesUsed < GAME_CONFIG.MAX_CONTINUES && this.score >= 3) {
          this._startContinueCountdown();
        } else {
          this._finalizeAndShowGameOver();
        }
      }
    }, 750);
  }

  _finalizeAndShowGameOver() {
    if (!this._runFinalized) {
      this._runFinalized = true;
      storage.incrementGamesPlayed();
      storage.checkAchievements(this.score, this.maxComboThisRun, (ach) => {
        this.ui.showToast(`Achievement: ${ach.name}! (+${ach.reward} coins)`, 'success');
      });
      storage.addLeaderboardEntry(this.score, storage.data.selectedSkin);
      storage.save();
    }
    this.ui.showGameOver(this.score, this.coinsEarned);
  }

  _startContinueCountdown() {
    this.state = GameState.CONTINUE;
    this.continueTimer = GAME_CONFIG.CONTINUE_COUNTDOWN_SEC;
    this.ui.showContinueScreen(this.continueTimer);
    this._cancelContinueTimer();
    this.continueInterval = setInterval(() => {
      this.continueTimer -= 1;
      this.ui.updateContinueTimer(this.continueTimer);
      if (this.continueTimer <= 0) {
        this._cancelContinueTimer();
        this._finalizeAndShowGameOver();
      }
    }, 1000);
  }

  pauseContinueTimer() {
    this._cancelContinueTimer();
  }

  _cancelCollisionTimers() {
    if (this._dieSoundTimer) {
      clearTimeout(this._dieSoundTimer);
      this._dieSoundTimer = null;
    }
    if (this._gameOverDelayTimer) {
      clearTimeout(this._gameOverDelayTimer);
      this._gameOverDelayTimer = null;
    }
  }

  _cancelContinueTimer() {
    if (this.continueInterval) {
      clearInterval(this.continueInterval);
      this.continueInterval = null;
    }
  }

  _cancelPendingTimers() {
    this._cancelCollisionTimers();
    this._cancelContinueTimer();
  }

  doRevive() {
    if (this.state !== GameState.CONTINUE) return;
    this._cancelPendingTimers();
    this.continuesUsed += 1;
    this.bird.isDead = false;
    this.bird.y = GAME_CONFIG.CANVAS_HEIGHT / 2 - 50;
    this.bird.velocity = GAME_CONFIG.JUMP_VELOCITY;
    this.bird.rotation = 0;
    this.bird.invulnTimer = GAME_CONFIG.REVIVE_INVULN_SEC;
    this.pipeSpawner.clearNearX(this.bird.x, GAME_CONFIG.REVIVE_CLEARANCE_PX);

    this.state = GameState.PLAYING;
    this.hitstopTimer = 0;
    this.accumulator = 0;
    this.lastFrameTime = performance.now();
    this.input.clearInputs();
    audio.startMusic();
    this.ui.showScreen('playing');
    this.ui.showToast('Revived! Keep flying!', 'success');
    particles.spawnRing(this.bird.x, this.bird.y, '#5eead4', 64, 0.45, 3.2);
    particles.spawnPopup(this.bird.x, this.bird.y - 26, 'REVIVED!', '#5eead4', 1.2);
    storage.addCoins(20);
    this.coinsEarned += 20;
    this.ui.setHUDCoins(storage.data.coins);
  }

  skipContinue() {
    this._cancelContinueTimer();
    this._finalizeAndShowGameOver();
  }

  loop(nowMs) {
    const rawDt = (nowMs - this.lastFrameTime) / 1000;
    this.lastFrameTime = nowMs;

    const stepInfo = advanceFixedTimestep(this.accumulator, rawDt);
    this.accumulator = stepInfo.accumulator;

    // Render-level FX (camera trauma shake, hit flash, hero menu bob) tick in real clamped dt
    if (this.state !== GameState.PAUSED) {
      particles.update(stepInfo.clampedDt);
    }
    this.ui.drawMenuHeroBird(stepInfo.clampedDt);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - stepInfo.clampedDt);
    } else {
      for (let i = 0; i < stepInfo.steps; i++) {
        this.stepSimulation(GAME_CONFIG.FIXED_DT);
      }
    }

    this.draw();
    requestAnimationFrame((t) => this.loop(t));
  }

  stepSimulation(dt) {
    const isPlaying = this.state === GameState.PLAYING;
    const isFallingAfterCrash = this.state === GameState.GAMEOVER || this.state === GameState.CONTINUE;
    const diffKey = storage.data.selectedDifficulty || 'normal';
    const diff = GAME_CONFIG.DIFFICULTIES[diffKey] || GAME_CONFIG.DIFFICULTIES.normal;

    const isScrolling = isPlaying || this.state === GameState.MENU || this.state === GameState.READY;
    this.background.update(diff.pipeSpeed, dt, isScrolling);

    if (this.state !== GameState.PAUSED) {
      this.bird.update(dt, isPlaying || isFallingAfterCrash);
    }

    if (isPlaying) {
      this.pipeSpawner.update(dt, true);
      const hitPipe = this.pipeSpawner.checkCollision(
        this.bird,
        () => this.incrementScore(),
        (x, y) => this.collectCoin(x, y)
      );
      const hitGround = checkGroundCollision(this.bird.y, this.bird.radius, GAME_CONFIG);
      if (hitPipe || hitGround) {
        this.handleCollision();
      }
    }

    if (isFallingAfterCrash && checkGroundCollision(this.bird.y, this.bird.radius, GAME_CONFIG)) {
      this.bird.y = GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GROUND_HEIGHT - this.bird.radius;
      this.bird.velocity = 0;
    }
  }

  draw() {
    const w = GAME_CONFIG.CANVAS_WIDTH;
    const h = GAME_CONFIG.CANVAS_HEIGHT;
    const groundY = h - GAME_CONFIG.GROUND_HEIGHT;

    this.ctx.clearRect(0, 0, w, h);
    const theme = GAME_CONFIG.THEMES[storage.data.selectedTheme] || GAME_CONFIG.THEMES.day;

    const didShake = particles.applyShake(this.ctx);
    this.background.draw(this.ctx, theme);
    this.pipeSpawner.draw(this.ctx, theme);

    // Subtle diagonal combo speed lines when cruising on a streak
    if (this.state === GameState.PLAYING && this.comboCount >= 2) {
      this.ctx.save();
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      this.ctx.lineWidth = 1.6;
      const t = performance.now() * 0.65;
      for (let i = 0; i < 6; i++) {
        const lx = w - ((t + i * 97) % (w + 140));
        const ly = 54 + ((i * 89) % (groundY - 90));
        this.ctx.beginPath();
        this.ctx.moveTo(lx, ly);
        this.ctx.lineTo(lx + 72, ly);
        this.ctx.stroke();
      }
      this.ctx.restore();
    }

    if (this.state !== GameState.MENU) {
      this.bird.draw(this.ctx);
    }
    particles.draw(this.ctx);
    this.background.drawGround(this.ctx, theme);

    // Perspective altitude-reactive contact shadow directly below courier on ground terrace
    if (this.state !== GameState.MENU) {
      const altitude = Math.max(0, groundY - (this.bird.y + this.bird.radius));
      const altRatio = Math.max(0.18, 1 - altitude / groundY);
      this.ctx.save();
      this.ctx.fillStyle = `rgba(2, 6, 23, ${0.42 * altRatio})`;
      this.ctx.beginPath();
      this.ctx.ellipse(this.bird.x, groundY + 6, 24 * altRatio, 5.2 * altRatio, 0, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Soft atmospheric vignette for cinematic depth & focus
    const vig = this.ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.34, w * 0.5, h * 0.5, h * 0.72);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(2, 6, 23, 0.28)');
    this.ctx.fillStyle = vig;
    this.ctx.fillRect(0, 0, w, h);

    particles.drawPopups(this.ctx);
    particles.restoreShake(this.ctx, didShake);
    particles.drawFlash(this.ctx, w, h);
  }
}

const initGame = () => {
  if (!window.game) {
    window.game = new Game();
  }
};

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
