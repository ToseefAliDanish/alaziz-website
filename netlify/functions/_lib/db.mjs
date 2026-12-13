import pg from 'pg';
let pool;
export const db=()=>pool??=new pg.Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false},max:2});
const BASE=`SELECT p.*,c.name category_name,c.slug category_slug,COALESCE(array_agg(t.name) FILTER(WHERE t.id IS NOT NULL),'{}') tags
FROM posts p LEFT JOIN categories c ON c.id=p.category_id LEFT JOIN post_tags pt ON pt.post_id=p.id LEFT JOIN tags t ON t.id=pt.tag_id`;
export const listPosts=async({published=false,id}={})=>(await db().query(`${BASE} ${id?'WHERE p.id=$1':published?`WHERE p.status='published' AND p.published_at<=now()`:''} GROUP BY p.id,c.id ORDER BY COALESCE(p.published_at,p.created_at) DESC`,id?[id]:[])).rows;
export const listCases=async(all=false)=>(await db().query(`SELECT * FROM case_studies ${all?'':`WHERE status='published'`} ORDER BY sort,id`)).rows;
export const triggerBuild=()=>process.env.NETLIFY_BUILD_HOOK?fetch(process.env.NETLIFY_BUILD_HOOK,{method:'POST'}).catch(()=>{}):null;
