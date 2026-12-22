/* =========================================================
   CreatorFlow — configuration
   ---------------------------------------------------------
   1. GUMROAD_PRODUCT_URL
      Replace the placeholder below with your Gumroad product URL,
      for example: "https://yourname.gumroad.com/l/creatorflow"

      Every "Get CreatorFlow" button on the landing page and inside
      the app reads this value. CreatorFlow never creates a checkout
      or payment flow of its own. While the placeholder is still in
      place, the buttons show a friendly "coming soon" message.
      Only http:// and https:// links are accepted.

   2. SUPPORT_EMAIL
      Replace the placeholder with the email address buyers can use
      for support, for example: "support@yourdomain.com"

      The landing page footer shows this address as a mailto link.
      While the placeholder is still in place, the contact column
      stays hidden and no placeholder address is shown.

   Do not put passwords, payment details or API keys in this file.
   CreatorFlow does not need them. Both values are public: anyone
   who opens the page can read them.
   ========================================================= */

const GUMROAD_PRODUCT_URL = "ADD_YOUR_GUMROAD_PRODUCT_URL_HERE";
const SUPPORT_EMAIL = "ADD_YOUR_SUPPORT_EMAIL_HERE";

/* Returns the configured URL, or an empty string if it is missing, not a valid
   http(s) link, or still the placeholder. */
function getGumroadUrl() {
  var raw = typeof GUMROAD_PRODUCT_URL === "string" ? GUMROAD_PRODUCT_URL.trim() : "";
  if (!raw || raw === "ADD_YOUR_GUMROAD_PRODUCT_URL_HERE") return "";
  try {
    var url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.username || url.password) return "";
    if (!url.hostname || url.hostname.indexOf(".") === -1) return "";
    return url.href;
  } catch (e) {
    return "";
  }
}

/* Returns the configured support email, or an empty string if it is missing,
   still the placeholder, or not a plain email address. */
function getSupportEmail() {
  var email = typeof SUPPORT_EMAIL === "string" ? SUPPORT_EMAIL.trim() : "";
  if (!email || email === "ADD_YOUR_SUPPORT_EMAIL_HERE") return "";
  if (email.length > 254) return "";
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email)) return "";
  return email;
}
