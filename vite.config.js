import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';

const backendDir=fileURLToPath(new URL('../Backend/',import.meta.url));
export default defineConfig(({mode})=>{
  const backendEnv=loadEnv(mode,backendDir,'PORT');
  const frontendEnv=loadEnv(mode,fileURLToPath(new URL('./',import.meta.url)),'VITE_API_PROXY_TARGET');
  const target=frontendEnv.VITE_API_PROXY_TARGET || 'http://127.0.0.1:'+(backendEnv.PORT || 5000);
  return {plugins:[react()],server:{proxy:{'/api':{target,changeOrigin:true}}}};
});
