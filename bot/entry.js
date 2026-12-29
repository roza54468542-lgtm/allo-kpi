// Точка входа для Netlify: сборка кладёт всё в bot/dist/bot.mjs, его подключает netlify/functions/bot.mjs
export {handler,tick} from './main.js';
import {handler} from './main.js';
export default req=>handler(req);
