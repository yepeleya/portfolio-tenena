import { defineConfig, devices } from '@playwright/test';

// Rendu 3D logiciel : les tests tournent aussi sur une machine sans carte graphique.
const launchOptions = {
  executablePath: process.env.CHROME || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
};

export default defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 60_000, // le rendu 3D logiciel est lent
  use: { baseURL: 'http://localhost:3000', launchOptions },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'telephone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: { command: 'npm start', url: 'http://localhost:3000', reuseExistingServer: true },
});
