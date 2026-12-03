/**
 * Central site configuration.
 *
 * Formspree setup (once):
 * 1. Create a free form at https://formspree.io
 * 2. Set the recipient email to the contactEmail below
 * 3. Open the form → Integration tab → copy the endpoint
 * 4. Paste it into formspreeEndpoint (https://formspree.io/f/xxxxxxxx)
 *
 * The Formspree form ID is a public frontend endpoint (not an SMTP secret).
 * Never put private API keys or SMTP passwords in this file.
 */
window.BRO_CONFIG = Object.freeze({
  formspreeEndpoint: "https://formspree.io/f/YOUR_FORM_ID",
  contactEmail: "bromotion.mission@gmail.com",
});
