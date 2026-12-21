import "server-only";
import { env } from "@/server/env";

/**
 * Sends a message to the salon owner's Telegram chat via the Bot API.
 * No-ops (returns false) when TELEGRAM_BOT_TOKEN / TELEGRAM_OWNER_CHAT_ID are unset.
 * Never throws — notification failures must not break a booking.
 */
export async function sendOwnerTelegram(text: string): Promise<boolean> {
  const { botToken, ownerChatId } = env.telegram;
  if (!botToken || !ownerChatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: ownerChatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) {
      console.error("[telegram] sendMessage failed", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[telegram] sendMessage error", err);
    return false;
  }
}
