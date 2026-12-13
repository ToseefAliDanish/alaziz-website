import sharp from 'sharp';import fs from 'fs';const s='/home/claude/assets',o='public/img';fs.mkdirSync(o,{recursive:true});
const w=(f,out,width,fmt='webp')=>sharp(`${s}/${f}`).resize({width}).toFormat(fmt,fmt==='webp'?{quality:82}:{compressionLevel:9}).toFile(`${o}/${out}`);
await Promise.all([w('logo.png','logo.webp',420),w('logo.png','logo.png',600,'png'),w('hero.png','hero.webp',1200),w('5.png','about.webp',800)]);
const f=(n,sz)=>sharp(`${s}/favicon.png`).resize(sz,sz).png().toFile(`public/${n}`);await Promise.all([f('favicon-32.png',32),f('favicon-192.png',192),f('apple-touch-icon.png',180),f('favicon-512.png',512)]);
