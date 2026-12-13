import express from 'express';import serverless from 'serverless-http';import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';import bcrypt from 'bcryptjs';import jwt from 'jsonwebtoken';
import {z} from 'zod';import sanitize from 'sanitize-html';import {v2 as cloud} from 'cloudinary';
import {db,listPosts,listCases,triggerBuild} from './_lib/db.mjs';
import {slugify} from '../../shared/content.js';

const app=express();app.set('trust proxy',1);app.disable('x-powered-by');
app.use(express.json({limit:'1mb'}),cookieParser());
const ip=r=>r.headers['x-nf-client-connection-ip']||r.ip;
const limiter=(windowMs,limit,message)=>rateLimit({windowMs,limit,keyGenerator:ip,validate:false,message:{error:message}});
const r=express.Router();
const wrap=f=>(q,s,n)=>Promise.resolve(f(q,s,n)).catch(e=>{console.error(e);s.status(500).json({error:'Server error'})});
const auth=(q,s,n)=>{try{q.admin=jwt.verify(q.cookies.aat,process.env.JWT_SECRET);n()}catch{s.status(401).json({error:'Unauthorised'})}};

/* ---------- public contact form (Google Sheets) ---------- */
const contact=z.object({name:z.string().trim().min(2).max(100),email:z.string().trim().email().max(160),subject:z.string().trim().max(120).default('General'),message:z.string().trim().min(10).max(4000),company_website:z.string().max(0).optional()});
r.post('/contact',limiter(3600e3,5,'Too many submissions. Please try again later.'),wrap(async(q,s)=>{
 if(q.body?.company_website)return s.json({ok:true}); // honeypot: pretend success
 const p=contact.safeParse(q.body);if(!p.success)return s.status(400).json({error:'Please check the form fields.'});
 const {name,email,subject,message}=p.data;
 const res=await fetch(process.env.GOOGLE_SHEET_URL,{method:'POST',body:new URLSearchParams({name,email,subject,message,source:'alaziz.co.uk'})});
 if(!res.ok)throw new Error('sheet '+res.status);s.json({ok:true});}));

/* ---------- auth ---------- */
r.post('/auth/login',limiter(15*60e3,8,'Too many login attempts. Try again in 15 minutes.'),wrap(async(q,s)=>{
 const {email='',password=''}=q.body||{};
 const {rows:[a]}=await db().query('SELECT * FROM admins WHERE email=$1',[String(email).toLowerCase()]);
 const ok=a&&await bcrypt.compare(String(password),a.password_hash);
 if(!ok)return s.status(401).json({error:'Invalid credentials'});
 s.cookie('aat',jwt.sign({id:a.id,email:a.email},process.env.JWT_SECRET,{expiresIn:'12h'}),{httpOnly:true,secure:true,sameSite:'strict',maxAge:12*3600e3,path:'/'});
 s.json({email:a.email});}));
r.post('/auth/logout',(q,s)=>{s.clearCookie('aat',{path:'/'});s.json({ok:true})});
r.get('/auth/me',auth,(q,s)=>s.json({email:q.admin.email}));

/* ---------- posts ---------- */
const clean=h=>sanitize(h||'',{allowedTags:sanitize.defaults.allowedTags.concat(['img','h1','h2','h3']),allowedAttributes:{a:['href','target','rel'],img:['src','alt','width','height','loading']},allowedSchemes:['http','https','mailto']});
const postSchema=z.object({title:z.string().trim().min(3).max(200),slug:z.string().trim().max(100).optional(),excerpt:z.string().max(400).default(''),content_html:z.string().max(400000).default(''),cover_url:z.string().url().or(z.literal('')).default(''),
 category:z.string().trim().max(60).default(''),tags:z.array(z.string().trim().min(1).max(40)).max(10).default([]),seo_title:z.string().max(70).default(''),seo_description:z.string().max(170).default(''),
 status:z.enum(['draft','published','scheduled']).default('draft'),scheduled_at:z.string().nullable().optional()});
async function savePost(id,body){
 const d=postSchema.parse(body);const c=db();let catId=null;
 if(d.category){const cs=slugify(d.category);catId=(await c.query('INSERT INTO categories(slug,name) VALUES($1,$2) ON CONFLICT(slug) DO UPDATE SET name=categories.name RETURNING id',[cs,d.category])).rows[0].id;}
 if(d.status==='scheduled'&&!d.scheduled_at)throw new Error('Schedule date required');
 const slug=slugify(d.slug||d.title);const html=clean(d.content_html);
 const vals=[slug,d.title,d.excerpt,html,d.cover_url,catId,d.seo_title,d.seo_description,d.status,d.status==='scheduled'?d.scheduled_at:null];
 let pid=id;
 if(id){await c.query(`UPDATE posts SET slug=$1,title=$2,excerpt=$3,content_html=$4,cover_url=$5,category_id=$6,seo_title=$7,seo_description=$8,status=$9,scheduled_at=$10,updated_at=now(),
  published_at=CASE WHEN $9='published' THEN COALESCE(published_at,now()) WHEN $9='scheduled' THEN NULL ELSE published_at END WHERE id=$11`,[...vals,id]);}
 else pid=(await c.query(`INSERT INTO posts(slug,title,excerpt,content_html,cover_url,category_id,seo_title,seo_description,status,scheduled_at,published_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,CASE WHEN $9='published' THEN now() END) RETURNING id`,vals)).rows[0].id;
 await c.query('DELETE FROM post_tags WHERE post_id=$1',[pid]);
 for(const t of d.tags){const tid=(await c.query('INSERT INTO tags(slug,name) VALUES($1,$2) ON CONFLICT(slug) DO UPDATE SET name=tags.name RETURNING id',[slugify(t),t])).rows[0].id;await c.query('INSERT INTO post_tags VALUES($1,$2) ON CONFLICT DO NOTHING',[pid,tid]);}
 return (await listPosts({id:pid}))[0];
}
const postErr=(f)=>wrap(async(q,s)=>{try{await f(q,s)}catch(e){if(e.code==='23505')return s.status(409).json({error:'Slug already exists'});if(e instanceof z.ZodError||e.message==='Schedule date required')return s.status(400).json({error:e.errors?.[0]?.message?`${e.errors[0].path.join('.')}: ${e.errors[0].message}`:e.message});throw e}});
r.get('/admin/posts',auth,wrap(async(q,s)=>s.json(await listPosts())));
r.get('/admin/posts/:id',auth,wrap(async(q,s)=>{const p=(await listPosts({id:+q.params.id}))[0];p?s.json(p):s.status(404).json({error:'Not found'})}));
r.post('/admin/posts',auth,postErr(async(q,s)=>{const p=await savePost(null,q.body);if(p.status==='published')triggerBuild();s.status(201).json(p)}));
r.put('/admin/posts/:id',auth,postErr(async(q,s)=>{const p=await savePost(+q.params.id,q.body);triggerBuild();s.json(p)}));
r.post('/admin/posts/:id/duplicate',auth,postErr(async(q,s)=>{const o=(await listPosts({id:+q.params.id}))[0];
 const p=await savePost(null,{...o,category:o.category_name||'',slug:`${o.slug}-copy-${Date.now().toString(36)}`,title:`${o.title} (copy)`,status:'draft',scheduled_at:null});s.status(201).json(p)}));
r.delete('/admin/posts/:id',auth,wrap(async(q,s)=>{await db().query('DELETE FROM posts WHERE id=$1',[+q.params.id]);triggerBuild();s.json({ok:true})}));
r.get('/admin/categories',auth,wrap(async(q,s)=>s.json((await db().query('SELECT * FROM categories ORDER BY name')).rows)));

/* ---------- case studies ---------- */
const cs=z.object({title:z.string().min(3).max(200),slug:z.string().max(100).optional(),industry:z.string().max(80).default(''),challenge:z.string().default(''),solution:z.string().default(''),stack:z.array(z.string()).default([]),result:z.string().default(''),timeline:z.string().default(''),metrics:z.array(z.tuple([z.string(),z.string()])).default([]),status:z.enum(['draft','published']).default('published'),sort:z.number().default(0)});
r.get('/admin/case-studies',auth,wrap(async(q,s)=>s.json(await listCases(true))));
r.post('/admin/case-studies',auth,postErr(async(q,s)=>{const d=cs.parse(q.body);const x=(await db().query('INSERT INTO case_studies(slug,title,industry,challenge,solution,stack,result,metrics,timeline,status,sort) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *',[slugify(d.slug||d.title),d.title,d.industry,d.challenge,d.solution,d.stack,d.result,JSON.stringify(d.metrics),d.timeline,d.status,d.sort])).rows[0];triggerBuild();s.status(201).json(x)}));
r.put('/admin/case-studies/:id',auth,postErr(async(q,s)=>{const d=cs.parse(q.body);const x=(await db().query('UPDATE case_studies SET slug=$1,title=$2,industry=$3,challenge=$4,solution=$5,stack=$6,result=$7,metrics=$8,timeline=$9,status=$10,sort=$11,updated_at=now() WHERE id=$12 RETURNING *',[slugify(d.slug||d.title),d.title,d.industry,d.challenge,d.solution,d.stack,d.result,JSON.stringify(d.metrics),d.timeline,d.status,d.sort,+q.params.id])).rows[0];triggerBuild();s.json(x)}));
r.delete('/admin/case-studies/:id',auth,wrap(async(q,s)=>{await db().query('DELETE FROM case_studies WHERE id=$1',[+q.params.id]);triggerBuild();s.json({ok:true})}));

/* ---------- Cloudinary signed upload (browser uploads directly) ---------- */
r.post('/admin/upload-sign',auth,(q,s)=>{
 const {CLOUDINARY_CLOUD_NAME:cn,CLOUDINARY_API_KEY:key,CLOUDINARY_API_SECRET:sec}=process.env;if(!cn||!key||!sec)return s.status(500).json({error:'Cloudinary not configured'});
 const timestamp=Math.floor(Date.now()/1e3),folder='alaziz-blog';
 s.json({cloudName:cn,apiKey:key,timestamp,folder,signature:cloud.utils.api_sign_request({timestamp,folder},sec)});});

app.use('/api',r);app.use('/.netlify/functions/api',r);
export const handler=serverless(app);
