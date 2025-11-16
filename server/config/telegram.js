const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");

const BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN ||
  "7838683847:AAGTlTxOIMkT7bJ9QWqmDudNuw0lj4Pbhe8";

// Polling bot (no domain needed)
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

console.log("Telegram bot started...");

// When a user messages the bot
bot.on("message", (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(
    chatId,
    `👋 Hello ${msg.chat.first_name}!\nYour Telegram Chat ID is: *${chatId}*\n\nPlease copy & paste this Chat ID into the booking form.`,
    { parse_mode: "Markdown" }
  );
});

// Function to send notification from controllers
async function sendTelegramNotification(chatId, message) {
  try {
    console.log("Sending Telegram message to:", chatId);
    console.log("Message:", message);

    const res = await axios.post(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        chat_id: chatId,
        text: message,
        parse_mode: "Markdown",
      }
    );

    console.log("Telegram message sent successfully:", res.data);
  } catch (err) {
    console.error("Telegram Error:", err.response?.data || err.message);
  }
}

module.exports = { sendTelegramNotification };
