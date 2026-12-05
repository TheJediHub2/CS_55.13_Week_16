// import type { CapacitorConfig } from '@capacitor/cli';

// const config: CapacitorConfig = {
  // appId: 'io.ionic.starter',
  // appName: 'photo-gallery',
  // webDir: 'dist'
// };

// export default config;


import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'photo-gallery',
  webDir: 'dist',
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;