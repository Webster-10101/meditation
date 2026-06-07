import type { Settings } from '../types';

/** Defaults from Al's spec: settle ~20s, bells every 90s–5min, total 12–25min. */
export const DEFAULT_SETTINGS: Settings = {
  settleSec: 20,
  firstIntervalSec: 120, // opening check-in bell lands at a fixed 2 min
  minIntervalSec: 90,
  maxIntervalSec: 300,
  minTotalSec: 12 * 60,
  maxTotalSec: 25 * 60,
  showPrompts: true,
  readAloud: false, // off by default — light-touch unless you want hands-free
  haptics: true,
  volume: 0.5,
  bellVoice: 'bell',
};
