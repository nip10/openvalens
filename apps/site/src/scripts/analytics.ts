/**
 * Page views and sign-up clicks on openvalens.com, without cookies or anything
 * else stored in the browser (docs/analytics.md). `BaseLayout.astro` loads this
 * on every page except the health export viewer, whose CSP refuses connections.
 *
 * Events go to `/relay` on this site, which nginx passes to PostHog's EU cloud
 * (`deploy/default.conf.template`), so the browser contacts no third party.
 */
import posthog from "posthog-js/dist/module.slim.no-external";

import { ANALYTICS_HOST, ANALYTICS_PROJECT_TOKEN, ANALYTICS_RELAY_PATH } from "../lib/site";
import { ctaOf, withoutQuery } from "../lib/siteAnalytics";

const objects =
  navigator.doNotTrack === "1" ||
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

// Previews, forks and local builds never send anything.
if (location.hostname === ANALYTICS_HOST && !objects) {
  posthog.init(ANALYTICS_PROJECT_TOKEN, {
    api_host: ANALYTICS_RELAY_PATH,
    ui_host: "https://eu.posthog.com",
    defaults: "2025-05-24",
    // No cookies or browser storage; PostHog counts visitors with a hash whose
    // salt it deletes daily, so nobody can be followed from day to day.
    cookieless_mode: "always",
    person_profiles: "never",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_performance: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    before_send: (event) => (event ? withoutQuery(event, location.pathname) : null),
  });

  document.addEventListener("click", (click) => {
    const link = (click.target as Element | null)?.closest?.("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const cta = ctaOf(link.href);
    if (cta) posthog.capture("cta_clicked", cta, { transport: "sendBeacon" });
  });
}
