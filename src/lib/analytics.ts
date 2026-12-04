import posthog from "posthog-js";

const projectToken = import.meta.env.VITE_LOVABLE_CONNECTOR_POSTHOG_API_KEY;
const region = import.meta.env.VITE_LOVABLE_CONNECTOR_POSTHOG_REGION || "eu";
const apiHost = region === "us" ? "https://us.i.posthog.com" : "https://eu.i.posthog.com";

let initialized = false;

const ALLOWED_HOSTNAMES = new Set(["corteza.app", "www.corteza.app"]);

function stripQueryString(url: unknown): unknown {
  if (typeof url !== "string") return url;
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url;
  }
}

/**
 * Automated browsers (crawlers, uptime checks, headless scrapers) aren't visitors: without this,
 * a headless bot with an 800×600 screen and a fake "Edge/12" user agent was most of our page views.
 * They don't load PostHog at all.
 */
function isAutomatedBrowser(): boolean {
  if (typeof navigator === "undefined") return true;
  if (navigator.webdriver) return true;
  const ua = navigator.userAgent || "";
  if (/HeadlessChrome|PhantomJS|Puppeteer|Playwright|\b(bot|crawler|spider)\b|bot\/|Edge\/12\./i.test(ua)) return true;
  return typeof screen !== "undefined" && screen.width === 800 && screen.height === 600;
}

export function initAnalytics() {
  if (!projectToken || initialized || isAutomatedBrowser()) return;
  posthog.init(projectToken, {
    api_host: apiHost,
    autocapture: true,
    // "history_change": also count pages opened inside the site (a click from the home or a blog post to
    // /early-access); `true` counted only the first page loaded, so the funnel missed most form views
    capture_pageview: "history_change",
    capture_pageleave: true,
    debug: import.meta.env.DEV,
    before_send: (event) => {
      if (!event) return event;
      const props = (event.properties ?? {}) as Record<string, unknown>;

      let hostname = "";
      try {
        hostname = new URL(String(props.$current_url ?? "")).hostname;
      } catch {
        hostname = "";
      }
      if (!ALLOWED_HOSTNAMES.has(hostname)) return null;

      props.$current_url = stripQueryString(props.$current_url);
      props.$referrer = stripQueryString(props.$referrer);
      props.$initial_current_url = stripQueryString(props.$initial_current_url);
      return event;
    },
  });
  (window as unknown as { posthog?: typeof posthog }).posthog = posthog;
  initialized = true;
}

/**
 * Names the visitor once they request early access: their email (lowercased) is the id the app
 * uses for beta_approved and joins with their Corteza user at first sign-in (same PostHog project),
 * so one funnel runs from this site to an active team. Their earlier page views join them too.
 */
export function identifyEarlyAccess(email: string) {
  if (!initialized) return;
  const id = email.trim().toLowerCase();
  if (id) posthog.identify(id);
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (!initialized) return;
  posthog.capture(event, properties);
}
