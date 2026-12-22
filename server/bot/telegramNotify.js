import { Bot, InlineKeyboard } from "grammy";

let bot;

// Екрануємо текст клієнта, щоб символи < > & не ламали HTML-розмітку
const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export async function notifyNewOrder(order) {
  // Змінні читаємо тут, а не на рівні модуля: dotenv уже встигне їх завантажити
  const { BOT_TOKEN, TELEGRAM_CHAT_ID, ADMIN_URL } = process.env;

  if (!BOT_TOKEN || !TELEGRAM_CHAT_ID || !ADMIN_URL) {
    console.warn("Telegram не налаштований: перевірте .env");
    return;
  }

  bot ??= new Bot(BOT_TOKEN);

  const comment = order.comment || "—";
  const shortComment =
    comment.length > 800 ? `${comment.slice(0, 800)}…` : comment;

  const files = order.files?.length
    ? order.files
        .map((file) => `• ${escapeHtml(file.originalName)}`)
        .join("\n")
    : "немає";

  const text = [
    "🆕 <b>Нова заявка</b>",
    "",
    `👤 <b>Ім’я:</b> ${escapeHtml(order.name)}`,
    `📞 <b>Телефон:</b> ${escapeHtml(order.phone)}`,
    `🛠 <b>Послуга:</b> ${escapeHtml(order.service)}`,
    "",
    "💬 <b>Опис:</b>",
    escapeHtml(shortComment),
    "",
    `📎 <b>Файли (${order.files?.length || 0}):</b>`,
    files,
  ].join("\n");

  const url = new URL(ADMIN_URL);
  url.searchParams.set("order", String(order._id));

  await bot.api.sendMessage(TELEGRAM_CHAT_ID, text, {
    parse_mode: "HTML",
    reply_markup: new InlineKeyboard().url("🔎 Детальніше на сайті", url.href),
  });
}
