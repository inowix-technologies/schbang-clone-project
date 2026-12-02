import { supabase } from "@/integrations/supabase/client";

const SUPABASE_TIMEOUT_MS = 10_000;

export interface ContactLeadRow {
  name: string;
  email: string;
  message: string;
  source: string;
  phone?: string | null;
  company?: string | null;
  subject?: string | null;
}

const withTimeout = <T>(promise: PromiseLike<T>, ms: number) =>
  Promise.race([
    Promise.resolve(promise),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Timed out")), ms)),
  ]);

/** Saves the lead to the admin panel's Leads tab (Supabase `contact_leads`). */
export const insertContactLead = async (row: ContactLeadRow): Promise<void> => {
  const { error } = await withTimeout(
    supabase.from("contact_leads").insert([{ ...row, status: "new" }]),
    SUPABASE_TIMEOUT_MS,
  );
  if (error) throw error;
};

/** Saves a lead and resolves true on success, false on failure — never throws. */
export const saveContactLead = async (row: ContactLeadRow): Promise<boolean> => {
  try {
    await insertContactLead(row);
    return true;
  } catch (reason) {
    if (import.meta.env.DEV) console.warn("[leads] contact_leads insert failed:", reason);
    return false;
  }
};
