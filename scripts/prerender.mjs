import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
import {SITE,SERVICES,CASES,SEED_POST,CATEGORIES,slugify} from '../shared/content.js';
const dist='dist',tpl=fs.readFileSync(`${dist}/index.html`,'utf8');
const {render}=await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);
let posts=[],cases=CASES;
if(process.env.DATABASE_URL){try{const {listPosts,listCases,db}=await import('../netlify/functions/_lib/db.mjs');
 posts=(await listPosts({published:true})).map(p=>({...p,published_at:new Date(p.published_at).toISOString(),updated_at:new Date(p.updated_at).toISOString(),scheduled_at:null,created_at:null}));
 const c=await listCases();if(c.length)cases=c.map(x=>({...x,metrics:x.metrics||[],stack:x.stack||[]}));await db().end();console.log(`DB: ${posts.length} posts, ${cases.length} case studies`)}
 catch(e){console.warn('DB unavailable, using bundled content:',e.message);posts=[{...SEED_POST}]}}else{console.warn('No DATABASE_URL: using bundled content');posts=[{...SEED_POST}]}
const data={posts,cases};
const routes=['/','/about','/services','/case-studies','/blog','/contact','/privacy-policy','/terms','/cookie-policy',
 ...SERVICES.map(s=>`/services/${s.slug}`),...cases.map(c=>`/case-studies/${c.slug}`),...posts.map(p=>`/blog/${p.slug}`),
 ...[...new Set(posts.map(p=>p.category_slug).filter(Boolean))].map(s=>`/blog/category/${s}`),...[...new Set(posts.flatMap(p=>p.tags.map(slugify)))].map(s=>`/blog/tag/${s}`)];
const json=JSON.stringify(data).replace(/</g,'\\u003c');
const out=(url,html,head,file)=>{const f=path.join(dist,file||(url==='/'?'index.html':`${url.slice(1)}/index.html`));fs.mkdirSync(path.dirname(f),{recursive:true});
 fs.writeFileSync(f,tpl.replace('<!--head-->',head+`\n<script id="__DATA__" type="application/json">${json}</script>`).replace('<!--app-->',html))};
for(const u of routes){const {html,head}=render(u,data);out(u,html,head)}
const nf=render('/__404__',data);out('/404',nf.html,nf.head,'404.html');
out('/admin','', '<title>Admin | Al Aziz Technologies</title><meta name="robots" content="noindex,nofollow">','admin/index.html');
// sitemap, image sitemap, robots, rss
const U=SITE.url,x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const lastmod=new Date().toISOString().slice(0,10);
const imgs=u=>u==='/'?['/img/hero.webp','/img/logo.webp']:u==='/about'?['/img/about.webp']:[];
const postBy=Object.fromEntries(posts.map(p=>[`/blog/${p.slug}`,p]));
fs.writeFileSync(`${dist}/sitemap.xml`,`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${routes.map(u=>{const p=postBy[u];const im=[...imgs(u),...(p?.cover_url?[p.cover_url]:[])];
 return `<url><loc>${U}${u==='/'?'/':u}</loc><lastmod>${p?(p.updated_at||p.published_at).slice(0,10):lastmod}</lastmod>${im.map(i=>`<image:image><image:loc>${i.startsWith('http')?x(i):U+i}</image:loc></image:image>`).join('')}</url>`}).join('\n')}\n</urlset>`);
fs.writeFileSync(`${dist}/robots.txt`,`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${U}/sitemap.xml\n`);
fs.writeFileSync(`${dist}/rss.xml`,`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${SITE.name} Blog</title><link>${U}/blog</link><description>Insights on software, AI, data and managed IT.</description><language>en-gb</language><atom:link href="${U}/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.map(p=>`<item><title>${x(p.title)}</title><link>${U}/blog/${p.slug}</link><guid>${U}/blog/${p.slug}</guid><pubDate>${new Date(p.published_at).toUTCString()}</pubDate><description>${x(p.excerpt)}</description></item>`).join('\n')}\n</channel></rss>`);
console.log(`Prerendered ${routes.length} pages + sitemap, robots, rss`);
