import { insertContactLead, type ContactLeadRow } from "@/lib/lead-webhook";
import { HC_CONFIG } from "./config";
import { captureAttribution, getFbCookies } from "./attribution";
import { findCountry, toE164 } from "./phone";
import {
  BUDGET_OPTIONS,
  BUILD_OPTIONS,
  ORG_TYPE_OPTIONS,
  TIMELINE_OPTIONS,
  isQualifiedBudget,
  labelFor,
  type FormValues,
  type StepOneValues,
} from "./form";

const LEAD_SOURCE = "lp-healthcare-platforms";

export const createEventId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const baseContext = () => {
  const attribution = captureAttribution();
  const { fbp, fbc } = getFbCookies(attribution.fbclid);
  return {
    utm_source: attribution.utm_source,
    utm_campaign: attribution.utm_campaign,
    utm_content: attribution.utm_content,
    fbclid: attribution.fbclid,
    fbp,
    fbc,
    landing_page: attribution.landing_page || window.location.href,
    referrer: attribution.referrer,
    page_url: window.location.href,
    user_agent: navigator.userAgent,
    submitted_at: new Date().toISOString(),
    source: LEAD_SOURCE,
  };
};

const contactFields = (v: StepOneValues) => {
  const country = findCountry(v.countryIso);
  return {
    full_name: v.fullName.trim(),
    whatsapp: toE164(v.phone, country),
    country_code: `+${country.dial}`,
    email: v.email.trim().toLowerCase(),
  };
};

const buildCompletePayload = (values: FormValues, eventId: string) => ({
  stage: "complete" as const,
  event_id: eventId,
  ...contactFields(values),
  org_type: values.orgType,
  org_type_label: labelFor(ORG_TYPE_OPTIONS, values.orgType),
  build: values.build,
  build_label: labelFor(BUILD_OPTIONS, values.build),
  budget: values.budget,
  budget_label: labelFor(BUDGET_OPTIONS, values.budget),
  timeline: values.timeline,
  timeline_label: labelFor(TIMELINE_OPTIONS, values.timeline),
  note: values.note.trim(),
  qualified: isQualifiedBudget(values.budget),
  ...baseContext(),
});

const buildPartialPayload = (values: StepOneValues, eventId: string) => ({
  stage: "partial" as const,
  event_id: eventId,
  ...contactFields(values),
  ...baseContext(),
});

const toContactLead = (
  payload: ReturnType<typeof buildCompletePayload> | ReturnType<typeof buildPartialPayload>,
): ContactLeadRow => {
  const partial = payload.stage === "partial";
  const message = partial
    ? [
        "[partial — step 1 of 2 completed]",
        `WhatsApp: ${payload.whatsapp}`,
        `Country: ${payload.country_code}`,
        "",
        `utm_source: ${payload.utm_source || "-"}`,
        `utm_campaign: ${payload.utm_campaign || "-"}`,
        `fbclid: ${payload.fbclid || "-"}`,
        `Event ID: ${payload.event_id}`,
      ].join("\n")
    : [
        `Looking to build: ${(payload as ReturnType<typeof buildCompletePayload>).build_label}`,
        `Organization type: ${(payload as ReturnType<typeof buildCompletePayload>).org_type_label}`,
        `Budget: ${(payload as ReturnType<typeof buildCompletePayload>).budget_label}`,
        `Timeline: ${(payload as ReturnType<typeof buildCompletePayload>).timeline_label}`,
        `Note: ${(payload as ReturnType<typeof buildCompletePayload>).note || "-"}`,
        `WhatsApp: ${payload.whatsapp}`,
        `Qualified (₹5L+): ${(payload as ReturnType<typeof buildCompletePayload>).qualified ? "yes" : "no"}`,
        "",
        `utm_source: ${payload.utm_source || "-"}`,
        `utm_campaign: ${payload.utm_campaign || "-"}`,
        `utm_content: ${payload.utm_content || "-"}`,
        `fbclid: ${payload.fbclid || "-"}`,
        `Event ID: ${payload.event_id}`,
      ].join("\n");

  return {
    name: payload.full_name,
    email: payload.email,
    phone: payload.whatsapp,
    company: partial
      ? null
      : (payload as ReturnType<typeof buildCompletePayload>).note.slice(0, 255) || null,
    subject: partial
      ? "[partial] Healthcare platform enquiry"
      : `Healthcare platform | ${(payload as ReturnType<typeof buildCompletePayload>).budget_label} | ${(payload as ReturnType<typeof buildCompletePayload>).org_type_label}`,
    message,
    source: LEAD_SOURCE,
  };
};

/** Fire-and-forget: a failed partial capture must never block the user from reaching step 2. */
export const sendPartialLead = (values: StepOneValues, eventId: string) => {
  if (!HC_CONFIG.sendPartialLeads) return;
  insertContactLead(toContactLead(buildPartialPayload(values, eventId))).catch(() => {});
};

export interface SubmitResult {
  ok: boolean;
  qualified: boolean;
}

/** Saves the lead to the admin panel; succeeds when it was accepted. */
export const submitLead = async (values: FormValues, eventId: string): Promise<SubmitResult> => {
  const payload = buildCompletePayload(values, eventId);
  try {
    await insertContactLead(toContactLead(payload));
    return { ok: true, qualified: payload.qualified };
  } catch (reason) {
    if (import.meta.env.DEV) console.warn("[healthcare] lead insert failed:", reason);
    return { ok: false, qualified: payload.qualified };
  }
};
