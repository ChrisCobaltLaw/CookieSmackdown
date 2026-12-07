import {cpSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/,'');
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
if (!url || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) || !key) throw Error('Set NEXT_PUBLIC_SUPABASE_URL to the base Supabase project URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the public key in Vercel.');
if(key.startsWith('sb_secret_')) throw Error('Use only the public anon/publishable key.');
if(key.includes('.')) {try {if(JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role !== 'anon') throw Error();}catch {throw Error('Use the public anon key, not a service-role key.');}}
rmSync('dist',{recursive:true,force:true}); mkdirSync('dist'); cpSync('site','dist',{recursive:true});
writeFileSync('dist/config.js','window.SMACKDOWN_CONFIG = '+JSON.stringify({url,key})+';\n');
