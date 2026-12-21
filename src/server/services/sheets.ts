import "server-only";
import { env } from "@/server/env";

export type LeadRow = Record<string, string | number | null | undefined>;

/**
 * Appends a lead/booking row to a Google Sheet via a Google Apps Script web app.
 * The Apps Script URL is set in SHEETS_WEBHOOK_URL; an optional shared secret
 * (SHEETS_WEBHOOK_SECRET) lets the script reject anything it didn't expect.
 * No-ops (returns false) when unconfigured. Never throws.
 */
export async function appendLead(row: LeadRow): Promise<boolean> {
  const url = env.sheets.webhookUrl;
  if (!url) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: env.sheets.secret ?? "", ...row }),
      // Apps Script responds via a redirect; follow it so we can read the result.
      redirect: "follow",
    });
    if (!res.ok) {
      console.error("[sheets] append failed", res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[sheets] append error", err);
    return false;
  }
}
