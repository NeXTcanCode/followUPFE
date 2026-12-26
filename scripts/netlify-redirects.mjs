import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const target=process.env.NETLIFY_API_TARGET?.trim();
if(process.env.NETLIFY==='true' && !target){
  throw new Error('Set NETLIFY_API_TARGET to the deployed backend HTTPS URL in Netlify environment variables.');
}
let redirects='';
if(target){
  const url=new URL(target);
  if(url.protocol!=='https:' || url.username || url.password || url.search || url.hash){
    throw new Error('NETLIFY_API_TARGET must be a public HTTPS backend URL without credentials, query or fragment.');
  }
  const base=url.href.replace(/\/+$/,'').replace(/\/api$/,'');
  redirects+='/api/* '+base+'/api/:splat 200!\n';
}
redirects+='/* /index.html 200\n';
writeFileSync(resolve('dist/_redirects'),redirects);
