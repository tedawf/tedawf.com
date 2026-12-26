import homeContent from "@/data/home.json";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL, WHATSAPP_NUMBER } from "@/lib/site";

// Made once at build time: nothing in it depends on the visitor.
export const dynamic = "force-static";

// Commas, semicolons and backslashes have a meaning in a vCard.
const escapeText = (value: string) => value.replace(/[\\,;]/g, "\\$&");

// The contact file behind the "Save contact" button on the QR card page. The
// phone offers to add it to its contacts. Version 3.0 is the one both iPhones
// and Android read, and its lines have to end in CRLF.
const VCARD = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Rezouali;Raouf;;;",
  `FN:${escapeText(SITE_NAME)}`,
  `TITLE:${escapeText(homeContent.introduction.currentRole.position)}`,
  `TEL;TYPE=CELL:+${WHATSAPP_NUMBER}`,
  `EMAIL;TYPE=INTERNET:${CONTACT_EMAIL}`,
  `URL:${SITE_URL}`,
  "END:VCARD",
  "",
].join("\r\n");

export function GET() {
  return new Response(VCARD, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      // "inline" lets iPhones open the contact straight away. As an attachment
      // it would only land in the Files app.
      "Content-Disposition": 'inline; filename="raouf-rezouali.vcf"',
      "X-Robots-Tag": "noindex",
    },
  });
}
