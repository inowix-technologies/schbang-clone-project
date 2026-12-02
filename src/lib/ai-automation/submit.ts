import { insertContactLead, type ContactLeadRow } from "@/lib/lead-webhook";
import { AIA_CONFIG } from "./config";

export type LeadPayload = Record<string, string | boolean>;

export const LEAD_SOURCE = "ai-automation-lp";

const text = (payload: LeadPayload, key: string) => String(payload[key] ?? "").trim();

const toContactLead = (payload: LeadPayload): ContactLeadRow => {
  const stage = text(payload, "stage");
  const message = [
    stage === "step1" ? "[partial — step 1 of 2 completed]" : null,
    `Wants to automate: ${text(payload, "automation_goal") || "-"}`,
    `Industry: ${text(payload, "industry") || "-"}`,
    `Budget: ${text(payload, "budget") || "-"}`,
    `Timeline: ${text(payload, "timeline") || "-"}`,
    `Note: ${text(payload, "note") || "-"}`,
    `WhatsApp: ${text(payload, "whatsapp")} (${text(payload, "phone_country")})`,
    `Qualified budget: ${payload.budget_qualified ? "yes" : "no"}`,
    "",
    `utm_source: ${text(payload, "utm_source") || "-"}`,
    `utm_campaign: ${text(payload, "utm_campaign") || "-"}`,
    `utm_content: ${text(payload, "utm_content") || "-"}`,
    `fbclid: ${text(payload, "fbclid") || "-"}`,
    `Lead ID: ${text(payload, "lead_id")}`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return {
    name: text(payload, "full_name"),
    email: text(payload, "email"),
    phone: text(payload, "whatsapp") || null,
    company: text(payload, "note").slice(0, 255) || null,
    subject:
      stage === "step1"
        ? `[partial] AI automation enquiry`
        : `AI automation | ${text(payload, "budget")} | ${text(payload, "industry")}`,
    message,
    source: LEAD_SOURCE,
  };
};

/** Step-1 capture: fire-and-forget so a slow network never blocks the visitor from reaching step 2. */
export const sendLeadInBackground = (payload: LeadPayload) => {
  if (!AIA_CONFIG.sendPartialLeads) return;
  insertContactLead(toContactLead(payload)).catch(() => {});
};

/** Saves the finished lead to the admin panel; true when it was accepted. */
export const sendLead = async (payload: LeadPayload): Promise<boolean> => {
  try {
    await insertContactLead(toContactLead(payload));
    return true;
  } catch (reason) {
    if (import.meta.env.DEV) console.warn("[ai-automation] lead insert failed:", reason);
    return false;
  }
};
