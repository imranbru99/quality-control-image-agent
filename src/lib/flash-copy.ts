export const ERRORS: Record<string, string> = {
  credentials: "That email and password do not match an active account.",
  inactive: "This account is turned off. Ask an admin to activate it.",
  name: "Enter a name between 2 and 80 characters.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The two passwords do not match.",
  "current-password": "The current password is wrong.",
  taken: "That email is already on the lane.",
  fields: "The form is missing a required value.",
  holding: "Move this inspector's lots to someone else before deleting the account.",
  code: "Lot codes use 3 to 25 letters, numbers, and hyphens.",
  "code-taken": "That lot code is already on the board.",
  product: "Enter a product name between 2 and 120 characters.",
  sku: "SKU uses letters, numbers, dots, slashes, or hyphens.",
  station: "Name the station in 2 to 80 characters.",
  quantity: "Quantity is a whole number from 1 to 1,000,000.",
  notes: "Notes must stay within 2,000 characters.",
  inspector: "Choose an active inspector.",
  "check-name": "Each check name needs 2 to 80 characters.",
  "check-result": "Each check result is pass, fail, or n/a.",
  "check-duplicate": "Two checks on the same lot cannot share a name.",
  filename: "Filename uses letters, numbers, dots, hyphens, or underscores. No folders.",
  pixels: "Width and height are whole pixels from 1 to 30,000.",
  "photo-note": "The photo note must stay within 500 characters.",
  missing: "That record is no longer on the lane.",
  role: "Choose a role this account is allowed to assign.",
  self: "You cannot delete your own account or change your own role here.",
  "last-admin": "The plant needs at least one active admin.",
  "admin-locked": "Supervisors cannot change an admin account or grant the admin role.",
  "admin-role": "The admin role keeps every permission. Edit the supervisor or inspector role instead.",
  slug: "The slug uses lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  title: "Enter a title between 3 and 140 characters.",
  excerpt: "The excerpt needs 10 to 280 characters.",
  content: "The article needs at least a short paragraph.",
  subject: "The subject needs 3 to 120 characters.",
  message: "The message needs 10 to 4,000 characters.",
  plan: "Check the plan name, price, and feature list.",
  quote: "The quote needs a name, a role, and at least a sentence.",
  media: "Media path must look like /media/file-name.svg.",
  setting: "Check the plant name, company name, and support email.",
  job: "That lot cannot take a decision job.",
  phone: "Phone can include digits, spaces, and + ( ) . -",
};

export const NOTICES: Record<string, string> = {
  registered: "Account opened. You are on the lane.",
  "lot-created": "Lot opened with the three standard checks. Mark each one, then file the photo size.",
  "lot-saved": "Lot details saved.",
  "lot-deleted": "Lot removed from the lane.",
  "checks-saved": "Checklist saved. Run the decision again if a result was already on file.",
  "check-added": "Check added.",
  "check-deleted": "Check removed.",
  "photo-added": "Photo record filed.",
  "photo-saved": "Photo record updated.",
  "photo-deleted": "Photo record removed.",
  "decision-queued": "LOT_DECIDE is on the queue. Process jobs to write the result.",
  "user-created": "User account created.",
  "user-saved": "User account updated.",
  "user-deleted": "User account removed.",
  "role-saved": "Role permissions saved.",
  "settings-saved": "Plant settings saved.",
  "post-created": "Journal post created.",
  "post-saved": "Journal post saved.",
  "post-deleted": "Journal post removed.",
  "message-deleted": "Message removed.",
  "notice-read": "Notice marked read.",
  "notices-read": "Notices marked read.",
  "media-saved": "Media register updated.",
  "media-deleted": "Media row removed.",
  "quote-saved": "Testimonial saved.",
  "quote-deleted": "Testimonial removed.",
  "plan-saved": "Pricing plan saved.",
  "plan-deleted": "Pricing plan removed.",
  "profile-saved": "Profile saved.",
  "password-saved": "Password updated.",
  "preferences-saved": "Notice preference saved.",
  "contact-sent": "Message received. The desk will read it from the admin board.",
};

export function noticeText(code: string | undefined, counts?: { processed?: string; completed?: string; failed?: string }) {
  if (!code) return "";
  if (code === "jobs-ran") {
    const processed = Number(counts?.processed ?? "0");
    const completed = Number(counts?.completed ?? "0");
    const failed = Number(counts?.failed ?? "0");
    const safe = (value: number) => (Number.isInteger(value) && value >= 0 && value < 10000 ? value : 0);
    return `Queue run finished. ${safe(processed)} processed, ${safe(completed)} completed, ${safe(failed)} failed.`;
  }
  return NOTICES[code] ?? "Saved.";
}

export function errorText(code: string | undefined) {
  if (!code) return "";
  return ERRORS[code] ?? "The form could not be saved.";
}
