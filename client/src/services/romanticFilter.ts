declare global {
  interface Window {
    FaceMesh: any;
  }
}

interface Point {
  x: number;
  y: number;
}

export class RomanticFilterEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animId: number | null = null;
  private videoEl: HTMLVideoElement | null = null;
  private isRunning = false;
  private faceMesh: any = null;
  private faceLandmarks: Point[] | null = null;
  private isMeshProcessing = false;
  private lastMeshTime = 0;

  // Freckle offsets relative to nose center
  private freckles: Array<{ dx: number; dy: number; r: number; alpha: number }> = [];

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640;
    this.canvas.height = 480;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: false })!;
    this.initFreckles();
    this.initFaceMesh();
  }

  private initFreckles() {
    this.freckles = [];
    // Generate ~35 realistic freckle points clustered on the nose bridge and upper cheeks
    for (let i = 0; i < 36; i++) {
      // spread across horizontal -60px to +60px, vertical -15px to +20px
      const dx = (Math.random() - 0.5) * 110;
      const dy = (Math.random() - 0.5) * 32 - 4;
      const r = 1.0 + Math.random() * 1.6;
      const alpha = 0.35 + Math.random() * 0.38;
      this.freckles.push({ dx, dy, r, alpha });
    }
  }

  private async initFaceMesh() {
    try {
      if (typeof window === 'undefined' || !window.FaceMesh) {
        return;
      }
      const fm = new window.FaceMesh({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      });

      fm.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      fm.onResults((results: any) => {
        this.isMeshProcessing = false;
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          const lms = results.multiFaceLandmarks[0];
          this.faceLandmarks = lms.map((pt: any) => ({
            x: (1 - pt.x) * this.canvas.width, // mirrored
            y: pt.y * this.canvas.height
          }));
        } else {
          this.faceLandmarks = null;
        }
      });

      this.faceMesh = fm;
    } catch (err) {
      console.warn('FaceMesh initialization failed or offline, using calibrated beauty model:', err);
    }
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  public getStream(): MediaStream {
    return this.canvas.captureStream(30);
  }

  public start(videoElement: HTMLVideoElement): MediaStream {
    this.videoEl = videoElement;
    this.isRunning = true;

    if (!this.faceMesh) {
      this.initFaceMesh();
    }

    if (videoElement.videoWidth && videoElement.videoHeight) {
      this.canvas.width = videoElement.videoWidth;
      this.canvas.height = videoElement.videoHeight;
    }

    const render = () => {
      if (!this.isRunning) return;

      this.drawFrame();
      this.animId = requestAnimationFrame(render);
    };

    render();
    return this.getStream();
  }

  public stop() {
    this.isRunning = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }

  // Draw delicate winged eyeliner flick
  private drawWingedEyeliner(
    ctx: CanvasRenderingContext2D,
    innerX: number,
    innerY: number,
    outerX: number,
    outerY: number,
    wingDir: 1 | -1 // 1 for right eye flick, -1 for left eye flick
  ) {
    ctx.save();
    ctx.strokeStyle = '#180e14';
    ctx.fillStyle = '#180e14';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Upper lash line curve
    const midX = (innerX + outerX) / 2;
    const midY = Math.min(innerY, outerY) - 5;

    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(midX, midY, outerX, outerY);
    ctx.stroke();

    // Wing flick curving upward and outward
    const wingLength = 14;
    const wingX = outerX + wingDir * wingLength;
    const wingY = outerY - 7;

    ctx.beginPath();
    ctx.moveTo(outerX - wingDir * 2, outerY - 1);
    ctx.quadraticCurveTo(outerX + wingDir * 6, outerY - 2, wingX, wingY);
    ctx.quadraticCurveTo(outerX + wingDir * 2, outerY + 2, outerX, outerY + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Draw starry glam eye glint catchlight
  private drawEyeSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, radius = 2.5) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 6;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Tiny star rays
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-radius * 2, 0);
    ctx.lineTo(radius * 2, 0);
    ctx.moveTo(0, -radius * 2);
    ctx.lineTo(0, radius * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawFrame() {
    if (!this.videoEl || this.videoEl.readyState < 2) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;
    const now = performance.now();

    // Trigger FaceMesh processing every ~100ms for smooth performance
    if (this.faceMesh && !this.isMeshProcessing && now - this.lastMeshTime > 90) {
      this.isMeshProcessing = true;
      this.lastMeshTime = now;
      this.faceMesh.send({ image: this.videoEl }).catch(() => {
        this.isMeshProcessing = false;
      });
    }

    // 1. Base video (mirrored selfie orientation)
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.videoEl, 0, 0, w, h);
    ctx.restore();

    // 2. Snapchat "Glow Up" Skin Smoothing & Radiant Brightness Pass
    // Soft peach/golden warmth and gentle skin glow
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const skinGlow = ctx.createRadialGradient(w / 2, h / 2, w * 0.1, w / 2, h / 2, w * 0.7);
    skinGlow.addColorStop(0, 'rgba(255, 235, 220, 0.65)'); // bright golden peach
    skinGlow.addColorStop(0.5, 'rgba(255, 215, 225, 0.45)'); // radiant soft blush
    skinGlow.addColorStop(1, 'rgba(250, 190, 205, 0.25)'); // gentle rose vignette
    ctx.fillStyle = skinGlow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Subtle skin smoothing screen highlight for that poreless "Glow Up" feel
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = 'rgba(255, 240, 245, 0.12)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Determine Landmark Coordinates (using FaceMesh if available, otherwise calibrated positions)
    let leftEyeOuter = { x: w * 0.38, y: h * 0.42 };
    let leftEyeInner = { x: w * 0.46, y: h * 0.42 };
    let rightEyeInner = { x: w * 0.54, y: h * 0.42 };
    let rightEyeOuter = { x: w * 0.62, y: h * 0.42 };

    let noseCenter = { x: w * 0.5, y: h * 0.50 };
    let leftCheek = { x: w * 0.36, y: h * 0.55 };
    let rightCheek = { x: w * 0.64, y: h * 0.55 };
    let lipCenter = { x: w * 0.5, y: h * 0.68 };
    let lipWidth = w * 0.16;
    let lipHeight = h * 0.08;

    if (this.faceLandmarks && this.faceLandmarks.length >= 468) {
      const lm = this.faceLandmarks;
      // Precise FaceMesh points
      // Left eye outer: 33, inner: 133
      leftEyeOuter = lm[33];
      leftEyeInner = lm[133];
      // Right eye inner: 362, outer: 263
      rightEyeInner = lm[362];
      rightEyeOuter = lm[263];

      // Nose bridge / tip: 1, 4, 168
      noseCenter = lm[4] || lm[1];

      // Cheeks: left 116/123, right 345/352
      leftCheek = lm[116] || leftCheek;
      rightCheek = lm[345] || rightCheek;

      // Lips center: 13 (upper inner) / 14 (lower inner)
      lipCenter = lm[13] || lipCenter;
      const leftLipCorner = lm[61];
      const rightLipCorner = lm[291];
      if (leftLipCorner && rightLipCorner) {
        lipWidth = Math.abs(rightLipCorner.x - leftLipCorner.x);
        lipHeight = lipWidth * 0.5;
      }
    }

    // 3. Snapchat Glow Up: Peachy-Rose Cheek Blush
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const blushRadius = w * 0.09;

    // Left cheek blush
    const leftBlushGrad = ctx.createRadialGradient(
      leftCheek.x, leftCheek.y, 0,
      leftCheek.x, leftCheek.y, blushRadius
    );
    leftBlushGrad.addColorStop(0, 'rgba(255, 125, 145, 0.42)'); // vibrant peach-rose
    leftBlushGrad.addColorStop(0.5, 'rgba(255, 145, 165, 0.22)');
    leftBlushGrad.addColorStop(1, 'rgba(255, 145, 165, 0)');
    ctx.fillStyle = leftBlushGrad;
    ctx.beginPath();
    ctx.arc(leftCheek.x, leftCheek.y, blushRadius, 0, Math.PI * 2);
    ctx.fill();

    // Right cheek blush
    const rightBlushGrad = ctx.createRadialGradient(
      rightCheek.x, rightCheek.y, 0,
      rightCheek.x, rightCheek.y, blushRadius
    );
    rightBlushGrad.addColorStop(0, 'rgba(255, 125, 145, 0.42)');
    rightBlushGrad.addColorStop(0.5, 'rgba(255, 145, 165, 0.22)');
    rightBlushGrad.addColorStop(1, 'rgba(255, 145, 165, 0)');
    ctx.fillStyle = rightBlushGrad;
    ctx.beginPath();
    ctx.arc(rightCheek.x, rightCheek.y, blushRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Snapchat Glow Up: Cute Natural Freckles across nose and cheekbones
    ctx.save();
    for (const f of this.freckles) {
      const fx = noseCenter.x + f.dx * (w / 640);
      const fy = noseCenter.y + f.dy * (h / 480);
      ctx.fillStyle = `rgba(139, 69, 19, ${f.alpha})`; // warm honey brown
      ctx.beginPath();
      ctx.arc(fx, fy, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Snapchat Glow Up: Winged Eyeliner & Lashes
    // Left eye (flick goes outward left: -1)
    this.drawWingedEyeliner(ctx, leftEyeInner.x, leftEyeInner.y, leftEyeOuter.x, leftEyeOuter.y, -1);
    // Right eye (flick goes outward right: 1)
    this.drawWingedEyeliner(ctx, rightEyeInner.x, rightEyeInner.y, rightEyeOuter.x, rightEyeOuter.y, 1);

    // 6. Snapchat Glow Up: Eye Glint / Catchlight Sparkles
    const leftPupilX = (leftEyeInner.x + leftEyeOuter.x) / 2;
    const leftPupilY = (leftEyeInner.y + leftEyeOuter.y) / 2 - 1;
    const rightPupilX = (rightEyeInner.x + rightEyeOuter.x) / 2;
    const rightPupilY = (rightEyeInner.y + rightEyeOuter.y) / 2 - 1;

    this.drawEyeSparkle(ctx, leftPupilX - 2, leftPupilY - 1, 2.5);
    this.drawEyeSparkle(ctx, rightPupilX + 2, rightPupilY - 1, 2.5);

    // 7. Snapchat Glow Up: Matte Rosy Lip Tint
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const lipGrad = ctx.createRadialGradient(
      lipCenter.x, lipCenter.y, 2,
      lipCenter.x, lipCenter.y, lipWidth * 0.55
    );
    lipGrad.addColorStop(0, 'rgba(235, 65, 110, 0.42)'); // velvety berry rose
    lipGrad.addColorStop(0.7, 'rgba(220, 50, 95, 0.28)');
    lipGrad.addColorStop(1, 'rgba(220, 50, 95, 0)');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.ellipse(lipCenter.x, lipCenter.y, lipWidth * 0.48, lipHeight * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 8. Subtle Glam Glow Sparkles (2-3 delicate twinkling glints on cheekbones)
    const sparkleTime = now * 0.003;
    const s1Alpha = 0.5 + 0.5 * Math.sin(sparkleTime * 2);
    const s2Alpha = 0.5 + 0.5 * Math.cos(sparkleTime * 2.5);

    ctx.save();
    this.drawEyeSparkle(ctx, leftCheek.x - 12, leftCheek.y - 18, 3 * s1Alpha);
    this.drawEyeSparkle(ctx, rightCheek.x + 12, rightCheek.y - 18, 3 * s2Alpha);
    ctx.restore();
  }
}

export const romanticFilterEngine = new RomanticFilterEngine();
