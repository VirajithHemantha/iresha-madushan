/**
 * Single source of truth for the Iresha & Madushan wedding invitation.
 * Every detail here comes from the printed invitation card.
 */

export const WEDDING = {
  // Names in the order printed on the card ("IRESHA JAYASOORIYA and MADUSHAN SANJIWA")
  brideName: "Iresha",
  brideSurname: "Jayasooriya",
  groomName: "Madushan",
  groomSurname: "Sanjiwa",
  monogram: "I&M",

  families: {
    bride: "Daughter of Mr. Shelton & Mrs. Ayanthi",
    groom: "Son of Mr. Pathmasiri & Mrs. Sumithra",
  },

  // Thursday, 31 December 2026 – 12:00 PM to 4:00 PM (Sri Lanka time)
  ceremonyDateTimeISO: "2026-12-31T12:00:00+05:30",
  dayName: "Thursday",
  dayNumber: "31",
  monthNumber: "12",
  monthName: "December",
  year: "2026",

  ceremony: {
    title: "Wedding Celebration",
    time: "12:00 PM - 4:00 PM",
    venue: "418/1 Bodhiya Road",
    city: "Thalahena, Malabe",
    mapQuery: "418/1 Bodhiya Road, Thalahena, Malabe, Sri Lanka",
  },

  rsvp: {
    note: "Kindly let us know if you are able to join us",
  },
} as const;

export const COUPLE = `${WEDDING.brideName} & ${WEDDING.groomName}`;

// Google Apps Script Web App URL (deployment of /code.ts)
export const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwHUygVQWgcCVnGw4e--RVHt6-3vCwIrMiCLkKr4wNQMFUI18V6ZM7sV_Hs743qBy5M1A/exec";

export const mapsLink = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const mapsEmbed = (query: string) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;

/* ------------------------------------------------------------------ */
/* Guest personalisation                                               */
/* ------------------------------------------------------------------ */

export const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
export type Prefix = (typeof PREFIXES)[number];

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * Combines prefix + name into the name shown to the guest.
 * "Dear" is a greeting style, never part of the display name.
 */
export function buildDisplayName(prefix: Prefix, rawName: string): string {
  let name = clean(rawName);
  // Guard against the user typing the prefix into the name box too
  name = name.replace(/^dear\s+/i, "");
  if (!name) return "";

  switch (prefix) {
    case "Family":
      return /\band family$/i.test(name) ? name : `${name} and Family`;
    case "Dear":
      return name;
    default: {
      const lower = name.toLowerCase();
      return lower.startsWith(prefix.toLowerCase() + " ") ? name : `${prefix} ${name}`;
    }
  }
}

/** Greeting always starts with exactly one "Dear". */
export const buildGreeting = (displayName: string) => `Dear ${displayName} ❤️`;

/** `{baseURL}/{guestName}` – safely URL-encoded. */
export function buildInviteLink(baseUrl: string, displayName: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  // encodeURIComponent leaves "." untouched; encode it so the path never looks like a file
  const slug = encodeURIComponent(displayName).replace(/\./g, "%2E");
  return `${base}/${slug}`;
}

/** Reads the guest display name back from the URL path segment. */
export function parseGuestSlug(slug: string | undefined): string {
  if (!slug) return "";
  try {
    return clean(decodeURIComponent(slug));
  } catch {
    return "";
  }
}

export function buildInviteMessage(displayName: string, link: string): string {
  return `${buildGreeting(displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${COUPLE}`;
}
