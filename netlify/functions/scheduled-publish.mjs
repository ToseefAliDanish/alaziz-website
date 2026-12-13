import {db,triggerBuild} from './_lib/db.mjs';
export default async()=>{
 const {rowCount}=await db().query(`UPDATE posts SET status='published',published_at=scheduled_at,updated_at=now() WHERE status='scheduled' AND scheduled_at<=now()`);
 if(rowCount)await triggerBuild();
 return new Response(`published ${rowCount}`);};
export const config={schedule:'*/15 * * * *'};
