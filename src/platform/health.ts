import type { SessionRecord } from '../types';

/**
 * Platform seam for writing a completed sit to the OS health store
 * (Apple Health "Mindful Minutes"). On the web this is a no-op; when the app
 * is wrapped with Capacitor, a HealthKit plugin implementation slots in here
 * without touching the rest of the app.
 */
export async function writeMindfulSession(record: SessionRecord): Promise<void> {
  // Web: nothing to do. Native build replaces this with a HealthKit write.
  void record;
}
