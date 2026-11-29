import { GestureSensitivity } from '../types';

interface ThresholdConfig {
  gThreshold: number;
  requiredPeaks: number;
  windowMs: number;
}

const SENSITIVITY_CONFIG: Record<GestureSensitivity, ThresholdConfig> = {
  LOW: { gThreshold: 2.6, requiredPeaks: 4, windowMs: 1600 },
  MEDIUM: { gThreshold: 2.1, requiredPeaks: 3, windowMs: 1500 },
  HIGH: { gThreshold: 1.7, requiredPeaks: 3, windowMs: 1500 },
};

export class GestureDetectorEngine {
  private sensitivity: GestureSensitivity = 'MEDIUM';
  private peakTimestamps: number[] = [];
  private lastPeakAt = 0;
  private lastTriggerAt = 0;
  private cooldownMs = 30000;
  private onTriggerCallback: () => void;

  constructor(onTrigger: () => void, sensitivity: GestureSensitivity = 'MEDIUM') {
    this.onTriggerCallback = onTrigger;
    this.sensitivity = sensitivity;
  }

  public setSensitivity(sensitivity: GestureSensitivity) {
    this.sensitivity = sensitivity;
    this.peakTimestamps = [];
  }

  /**
   * Processes raw accelerometer sample (x, y, z in g-force units).
   * Returns current vector magnitude for diagnostic display.
   */
  public processSample(x: number, y: number, z: number): number {
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    const now = Date.now();

    // Enforce global cooldown after an emergency trigger
    if (now - this.lastTriggerAt < this.cooldownMs) {
      return magnitude;
    }

    const config = SENSITIVITY_CONFIG[this.sensitivity];

    // Check if magnitude exceeds threshold and debounce 180ms between distinct shakes
    if (magnitude >= config.gThreshold && now - this.lastPeakAt > 180) {
      this.lastPeakAt = now;
      this.peakTimestamps.push(now);

      // Prune peaks outside rolling window
      this.peakTimestamps = this.peakTimestamps.filter((ts) => now - ts <= config.windowMs);

      if (this.peakTimestamps.length >= config.requiredPeaks) {
        this.lastTriggerAt = now;
        this.peakTimestamps = [];
        this.onTriggerCallback();
      }
    }

    return magnitude;
  }
}
