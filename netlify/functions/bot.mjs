import handler from '../../bot/dist/bot.mjs';
export default async req=>handler(req);
export const config={path:['/','/tg','/tick','/mini/auth','/mini/file']};
