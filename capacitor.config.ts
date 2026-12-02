import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tarikul.minitrips',
  appName: 'Mini Trips',
  // Static SPA output of `npm run build:mobile` (see vite.config.mobile.ts)
  webDir: 'dist-mobile/client',
  server: {
    androidScheme: 'https',
  },
};

export default config;
