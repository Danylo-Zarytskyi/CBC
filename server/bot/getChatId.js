// Запустити один раз: node getChatId.js, потім написати боту /id
import "dotenv/config";
import { Bot } from "grammy";

const bot = new Bot(process.env.BOT_TOKEN);

bot.command("id", (ctx) => ctx.reply(`ID цього чату: ${ctx.chat.id}`));

bot.start();
console.log("Бот запущений. Напишіть йому /id");
