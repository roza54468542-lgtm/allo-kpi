// Каждые 5 минут с 8 до 20 по Киеву просит бота проверить напоминания
import {createHash} from 'node:crypto';
export default async()=>{const t=(process.env.BOT_TOKEN||'').trim();if(!t)return;const r=await fetch(process.env.URL+'/tick',{method:'POST',headers:{'x-tick':createHash('sha256').update('hook:'+t).digest('hex')}});console.log('tick',r.status)};
export const config={schedule:'*/5 5-17 * * *'};
