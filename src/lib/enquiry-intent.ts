/**
 * Lets a "Request a Consultation" button anywhere on the page tell the contact form
 * (Phase 7) which package / project type the visitor chose. Client-only, no personal data.
 */
export type EnquiryIntent = { packageName?: string; projectType?: string };

const KEY = "nivasa:enquiry-intent";
export const ENQUIRY_INTENT_EVENT = "nivasa:enquiry-intent";

export function setEnquiryIntent(intent: EnquiryIntent) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(intent));
  } catch {
    // Storage can be unavailable (private mode); the event below still reaches a mounted form.
  }
  window.dispatchEvent(new CustomEvent<EnquiryIntent>(ENQUIRY_INTENT_EVENT, { detail: intent }));
}

export function readEnquiryIntent(): EnquiryIntent | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as EnquiryIntent) : null;
  } catch {
    return null;
  }
}
