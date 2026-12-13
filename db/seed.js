// Usage: node --env-file=.env db/seed.js   (or: npm run seed with env vars set)
import fs from 'fs';import bcrypt from 'bcryptjs';
import {db} from '../netlify/functions/_lib/db.mjs';
import {CASES,SEED_POST,CATEGORIES,slugify} from '../shared/content.js';
const q=(s,p)=>db().query(s,p);
await q(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const {ADMIN_EMAIL:e,ADMIN_PASSWORD:pw}=process.env;
if(e&&pw)await q('INSERT INTO admins(email,password_hash) VALUES($1,$2) ON CONFLICT(email) DO UPDATE SET password_hash=$2',[e.toLowerCase(),await bcrypt.hash(pw,12)]);
for(const c of CATEGORIES)await q('INSERT INTO categories(slug,name) VALUES($1,$2) ON CONFLICT DO NOTHING',[c.slug,c.name]);
let i=0;for(const c of CASES)await q(`INSERT INTO case_studies(slug,title,industry,challenge,solution,stack,result,metrics,timeline,sort) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(slug) DO NOTHING`,[c.slug,c.title,c.industry,c.challenge,c.solution,c.stack,c.result,JSON.stringify(c.metrics),c.timeline,i++]);
const {rows:[cat]}=await q('SELECT id FROM categories WHERE slug=$1',['software-development']);
await q(`INSERT INTO posts(slug,title,excerpt,content_html,category_id,seo_title,seo_description,status,published_at) VALUES($1,$2,$3,$4,$5,$6,$7,'published',$8) ON CONFLICT DO NOTHING`,[SEED_POST.slug,SEED_POST.title,SEED_POST.excerpt,SEED_POST.content_html,cat.id,SEED_POST.seo_title,SEED_POST.seo_description,SEED_POST.published_at]);
console.log('Seed complete');process.exit(0);
