/**
 * Third-party review widgets (Trustindex, Featurable, Elfsight and so on).
 *
 * These services hold the Google API registration and absorb its cost, which
 * is why a WordPress plugin can offer "connect in two minutes" with no API
 * key. We take the same route: the practice signs up with whichever service
 * they prefer, pastes the snippet it gives them, and the site renders it.
 *
 * The snippet is parsed rather than injected as raw HTML. An admin pasting
 * arbitrary <script> into a page that every visitor loads is an obvious way
 * to get a site compromised — by a bad copy-paste as much as by malice — so
 * only a script URL from a known review service is accepted, along with the
 * container element those services ask for.
 */

/** Hosts permitted to serve a review widget script. */
const ALLOWED_HOSTS = [
  "cdn.trustindex.io",
  "trustindex.io",
  "featurable.com",
  "cdn.featurable.com",
  "elfsightcdn.com",
  "static.elfsight.com",
  "apps.elfsight.com",
  "embedsocial.com",
  "cdn.embedsocial.com",
  "widgets.sociablekit.com",
  "cdn.shapo.io",
  "reviewsonmywebsite.com",
  "cdn.reviewsonmywebsite.com",
];

export type ParsedWidget = {
  scriptSrc: string;
  /** The container the service's script looks for, when it needs one. */
  containerTag: "div" | null;
  containerId: string | null;
  containerClass: string | null;
};

export type WidgetParseResult =
  | { ok: true; widget: ParsedWidget }
  | { ok: false; error: string };

function hostAllowed(src: string) {
  try {
    const url = new URL(src);
    if (url.protocol !== "https:") return false;
    return ALLOWED_HOSTS.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

/**
 * Pulls the script URL and container out of a pasted embed snippet.
 * Accepts a bare URL too, since some services hand out just that.
 */
export function parseWidgetEmbed(raw: string): WidgetParseResult {
  const input = raw.trim();
  if (!input) return { ok: false, error: "Paste the embed code from your review service." };

  // A bare script URL.
  if (/^https:\/\/\S+$/.test(input) && !input.includes("<")) {
    if (!hostAllowed(input)) {
      return { ok: false, error: unknownHostMessage(input) };
    }
    return {
      ok: true,
      widget: { scriptSrc: input, containerTag: null, containerId: null, containerClass: null },
    };
  }

  const scriptMatch = input.match(/<script[^>]*\ssrc=["']([^"']+)["'][^>]*>/i);
  if (!scriptMatch) {
    return {
      ok: false,
      error: "Couldn't find a script tag in that. Paste the whole embed code the service gave you.",
    };
  }

  const scriptSrc = scriptMatch[1].startsWith("//")
    ? `https:${scriptMatch[1]}`
    : scriptMatch[1];

  if (!hostAllowed(scriptSrc)) {
    return { ok: false, error: unknownHostMessage(scriptSrc) };
  }

  // Elfsight and friends need their container div present.
  const divMatch = input.match(/<div[^>]*>/i);
  let containerId: string | null = null;
  let containerClass: string | null = null;
  if (divMatch) {
    containerId = divMatch[0].match(/\sid=["']([^"']+)["']/i)?.[1] ?? null;
    containerClass = divMatch[0].match(/\sclass=["']([^"']+)["']/i)?.[1] ?? null;
  }

  return {
    ok: true,
    widget: {
      scriptSrc,
      containerTag: divMatch ? "div" : null,
      containerId,
      containerClass,
    },
  };
}

function unknownHostMessage(src: string) {
  let host = src;
  try {
    host = new URL(src).hostname;
  } catch {
    /* keep the raw value in the message */
  }
  return (
    `Scripts from ${host} aren't allowed. Supported services: Trustindex, ` +
    `Featurable, Elfsight, EmbedSocial, SociableKit, Shapo. ` +
    `Tell your developer if you need another one added.`
  );
}

/** The services we know about, for the dashboard's guidance. */
export const WIDGET_SERVICES = [
  { name: "Trustindex", url: "https://www.trustindex.io", note: "Free plan shows up to 10 reviews" },
  { name: "Featurable", url: "https://featurable.com", note: "Free plan, unlimited page views" },
  { name: "Elfsight", url: "https://elfsight.com", note: "Free plan is view-limited" },
];
