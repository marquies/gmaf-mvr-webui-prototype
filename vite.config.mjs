import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// PORT keeps working as with Create React App (the workspace's dev script sets it).
const port = Number(process.env.PORT) || 3000;

export default defineConfig({
  plugins: [react()],
  server: { port, strictPort: true },
  preview: { port: 4173, strictPort: true },
  // same output folder as Create React App, so scripts and .gitignore stay valid
  build: { outDir: 'build' },
});
