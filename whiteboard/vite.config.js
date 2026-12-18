import {cpSync} from 'node:fs';
import {defineConfig} from 'vite';

export default defineConfig({
  base:'/whiteboard/',
  build:{outDir:'../public/whiteboard', emptyOutDir:true},
  plugins:[{
    name:'local-excalidraw-fonts',
    closeBundle(){
      cpSync('node_modules/@excalidraw/excalidraw/dist/prod/fonts',
        '../public/whiteboard/excalidraw/fonts',{recursive:true});
    }
  }]
});
