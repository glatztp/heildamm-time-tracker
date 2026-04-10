export interface TelemetrySignal {
  type:
    | "dependency"
    | "configuration"
    | "keyword"
    | "activationEvent"
    | "publisher";
  value: string;
  weight: number;
  description: string;
}

export const TELEMETRY_DEPENDENCIES: Record<
  string,
  { weight: number; description: string; category: string }
> = {
  // ── VSCODE OFFICIAL ─────────────────────────────────────────────────────────
  "vscode-extension-telemetry": {
    weight: 10,
    description: "Official VS Code telemetry SDK",
    category: "vscode-official",
  },
  "@vscode/extension-telemetry": {
    weight: 10,
    description: "Official VS Code telemetry SDK (scoped)",
    category: "vscode-official",
  },

  // ── APPLICATION PERFORMANCE MONITORING ──────────────────────────────────────
  applicationinsights: {
    weight: 10,
    description: "Microsoft Application Insights — usage and error telemetry",
    category: "apm",
  },
  "@microsoft/applicationinsights-web": {
    weight: 10,
    description: "Application Insights Web SDK",
    category: "apm",
  },
  "@microsoft/applicationinsights-node": {
    weight: 10,
    description: "Application Insights Node.js SDK",
    category: "apm",
  },
  "@microsoft/applicationinsights-core-js": {
    weight: 9,
    description: "Application Insights Core JS",
    category: "apm",
  },
  newrelic: {
    weight: 9,
    description: "New Relic — APM and distributed tracing",
    category: "apm",
  },
  "newrelic-browser": {
    weight: 9,
    description: "New Relic Browser Agent",
    category: "apm",
  },
  "dd-trace": {
    weight: 9,
    description: "Datadog APM tracer",
    category: "apm",
  },
  "datadog-metrics": {
    weight: 8,
    description: "Datadog metrics SDK",
    category: "apm",
  },
  "hot-shots": {
    weight: 7,
    description: "StatsD client — often used with Datadog",
    category: "apm",
  },
  "elastic-apm-node": {
    weight: 8,
    description: "Elastic APM Node.js agent",
    category: "apm",
  },
  "opentelemetry-sdk-node": {
    weight: 7,
    description: "OpenTelemetry Node.js SDK",
    category: "apm",
  },
  "@opentelemetry/sdk-node": {
    weight: 7,
    description: "OpenTelemetry SDK (scoped)",
    category: "apm",
  },
  "@opentelemetry/api": {
    weight: 5,
    description: "OpenTelemetry API — tracing and metrics primitives",
    category: "apm",
  },
  "@opentelemetry/exporter-otlp-http": {
    weight: 7,
    description: "OpenTelemetry OTLP HTTP exporter",
    category: "apm",
  },
  "@opentelemetry/exporter-zipkin": {
    weight: 6,
    description: "OpenTelemetry Zipkin exporter",
    category: "apm",
  },
  "@opentelemetry/exporter-jaeger": {
    weight: 6,
    description: "OpenTelemetry Jaeger exporter",
    category: "apm",
  },
  "prom-client": {
    weight: 5,
    description: "Prometheus metrics client",
    category: "apm",
  },
  "prometheus-client": {
    weight: 5,
    description: "Prometheus client (alt)",
    category: "apm",
  },
  "node-statsd": {
    weight: 5,
    description: "StatsD metrics client",
    category: "apm",
  },
  statsd: {
    weight: 5,
    description: "StatsD metrics",
    category: "apm",
  },
  zipkin: {
    weight: 6,
    description: "Zipkin distributed tracing",
    category: "apm",
  },
  jaeger: {
    weight: 6,
    description: "Jaeger distributed tracing",
    category: "apm",
  },
  "lightstep-tracer": {
    weight: 6,
    description: "LightStep distributed tracing",
    category: "apm",
  },
  "@scout_apm/scout-apm": {
    weight: 7,
    description: "Scout APM monitoring agent",
    category: "apm",
  },
  skywalking: {
    weight: 7,
    description: "Apache SkyWalking APM",
    category: "apm",
  },
  instana: {
    weight: 8,
    description: "Instana — IBM APM",
    category: "apm",
  },
  "@instana/collector": {
    weight: 8,
    description: "Instana collector (scoped)",
    category: "apm",
  },
  dynatrace: {
    weight: 8,
    description: "Dynatrace APM",
    category: "apm",
  },

  // ── ERROR TRACKING ───────────────────────────────────────────────────────────
  sentry: {
    weight: 9,
    description: "Sentry — error tracking with environment data",
    category: "error-tracking",
  },
  "@sentry/node": {
    weight: 9,
    description: "Sentry Node.js SDK",
    category: "error-tracking",
  },
  "@sentry/browser": {
    weight: 9,
    description: "Sentry Browser SDK",
    category: "error-tracking",
  },
  "@sentry/core": {
    weight: 8,
    description: "Sentry Core",
    category: "error-tracking",
  },
  "@sentry/react": {
    weight: 9,
    description: "Sentry React SDK",
    category: "error-tracking",
  },
  "@sentry/nextjs": {
    weight: 9,
    description: "Sentry Next.js SDK",
    category: "error-tracking",
  },
  "@sentry/electron": {
    weight: 9,
    description: "Sentry Electron SDK",
    category: "error-tracking",
  },
  bugsnag: {
    weight: 8,
    description: "Bugsnag — error tracking",
    category: "error-tracking",
  },
  "@bugsnag/js": {
    weight: 8,
    description: "Bugsnag JS SDK",
    category: "error-tracking",
  },
  "@bugsnag/node": {
    weight: 8,
    description: "Bugsnag Node SDK",
    category: "error-tracking",
  },
  rollbar: {
    weight: 8,
    description: "Rollbar — error tracking",
    category: "error-tracking",
  },
  "rollbar-node": {
    weight: 8,
    description: "Rollbar Node.js",
    category: "error-tracking",
  },
  raygun: {
    weight: 7,
    description: "Raygun — error tracking and APM",
    category: "error-tracking",
  },
  "raygun4node": {
    weight: 7,
    description: "Raygun Node.js SDK",
    category: "error-tracking",
  },
  airbrake: {
    weight: 7,
    description: "Airbrake — error monitoring",
    category: "error-tracking",
  },
  "@airbrake/node": {
    weight: 7,
    description: "Airbrake Node.js SDK",
    category: "error-tracking",
  },
  honeybadger: {
    weight: 7,
    description: "Honeybadger — error and uptime monitoring",
    category: "error-tracking",
  },
  "exceptional.js": {
    weight: 6,
    description: "Exceptional.js error tracking",
    category: "error-tracking",
  },
  trackjs: {
    weight: 7,
    description: "TrackJS — browser error tracking",
    category: "error-tracking",
  },
  "muscula-js": {
    weight: 6,
    description: "Muscula error tracking",
    category: "error-tracking",
  },
  exceptionless: {
    weight: 7,
    description: "Exceptionless — error reporting",
    category: "error-tracking",
  },
  "@exceptionless/node": {
    weight: 7,
    description: "Exceptionless Node SDK",
    category: "error-tracking",
  },
  "firebase-crashlytics": {
    weight: 8,
    description: "Firebase Crashlytics",
    category: "error-tracking",
  },
  "@sentry/profiling-node": {
    weight: 8,
    description: "Sentry profiling for Node",
    category: "error-tracking",
  },
  "logtail": {
    weight: 6,
    description: "Logtail — structured log management",
    category: "error-tracking",
  },

  // ── PRODUCT ANALYTICS ────────────────────────────────────────────────────────
  mixpanel: {
    weight: 9,
    description: "Mixpanel — product analytics",
    category: "product-analytics",
  },
  "mixpanel-browser": {
    weight: 9,
    description: "Mixpanel Browser SDK",
    category: "product-analytics",
  },
  amplitude: {
    weight: 9,
    description: "Amplitude — behavioral analytics",
    category: "product-analytics",
  },
  "@amplitude/analytics-node": {
    weight: 9,
    description: "Amplitude Node.js SDK",
    category: "product-analytics",
  },
  "@amplitude/analytics-browser": {
    weight: 9,
    description: "Amplitude Browser SDK",
    category: "product-analytics",
  },
  segment: {
    weight: 9,
    description: "Segment — user data pipeline",
    category: "product-analytics",
  },
  "analytics-node": {
    weight: 9,
    description: "Segment Node.js SDK",
    category: "product-analytics",
  },
  "@segment/analytics-node": {
    weight: 9,
    description: "Segment Analytics Node (scoped)",
    category: "product-analytics",
  },
  "posthog-node": {
    weight: 8,
    description: "PostHog Node.js SDK",
    category: "product-analytics",
  },
  "posthog-js": {
    weight: 8,
    description: "PostHog Browser SDK",
    category: "product-analytics",
  },
  heap: {
    weight: 8,
    description: "Heap — automatic event analytics",
    category: "product-analytics",
  },
  "@heap/node": {
    weight: 8,
    description: "Heap Node SDK",
    category: "product-analytics",
  },
  "keen-tracking": {
    weight: 7,
    description: "Keen.io — event analytics",
    category: "product-analytics",
  },
  "keen-js": {
    weight: 7,
    description: "Keen.io JS SDK",
    category: "product-analytics",
  },
  "pendo-sdk": {
    weight: 7,
    description: "Pendo — analytics and in-app guides",
    category: "product-analytics",
  },
  "@pendo/agent": {
    weight: 7,
    description: "Pendo agent",
    category: "product-analytics",
  },
  "rudder-sdk-node": {
    weight: 8,
    description: "RudderStack Node.js SDK",
    category: "product-analytics",
  },
  "rudder-sdk-js": {
    weight: 8,
    description: "RudderStack JS SDK",
    category: "product-analytics",
  },
  "@rudderstack/analytics-js": {
    weight: 8,
    description: "RudderStack analytics (scoped)",
    category: "product-analytics",
  },
  jitsu: {
    weight: 7,
    description: "Jitsu — open source data collection",
    category: "product-analytics",
  },
  "@jitsu/js": {
    weight: 7,
    description: "Jitsu JS SDK",
    category: "product-analytics",
  },
  metarouter: {
    weight: 6,
    description: "MetaRouter — enterprise data routing",
    category: "product-analytics",
  },
  june: {
    weight: 7,
    description: "June — B2B product analytics",
    category: "product-analytics",
  },
  "@june-so/analytics-node": {
    weight: 7,
    description: "June Analytics Node",
    category: "product-analytics",
  },
  countly: {
    weight: 7,
    description: "Countly — product analytics",
    category: "product-analytics",
  },
  "countly-sdk-web": {
    weight: 7,
    description: "Countly Web SDK",
    category: "product-analytics",
  },
  "countly-sdk-nodejs": {
    weight: 7,
    description: "Countly Node.js SDK",
    category: "product-analytics",
  },
  woopra: {
    weight: 7,
    description: "Woopra — real-time customer analytics",
    category: "product-analytics",
  },
  "kissmetrics": {
    weight: 7,
    description: "Kissmetrics — customer analytics",
    category: "product-analytics",
  },
  chartbeat: {
    weight: 6,
    description: "Chartbeat — content analytics",
    category: "product-analytics",
  },
  "clevertap-node": {
    weight: 7,
    description: "CleverTap — customer engagement",
    category: "product-analytics",
  },
  braze: {
    weight: 7,
    description: "Braze — customer engagement platform",
    category: "product-analytics",
  },
  "@braze/web-sdk": {
    weight: 7,
    description: "Braze Web SDK",
    category: "product-analytics",
  },
  "customer.io-node": {
    weight: 6,
    description: "Customer.io — messaging analytics",
    category: "product-analytics",
  },
  "amplitude-js": {
    weight: 9,
    description: "Amplitude JS SDK (legacy)",
    category: "product-analytics",
  },
  "tealium-js": {
    weight: 7,
    description: "Tealium — enterprise tag and data management",
    category: "product-analytics",
  },
  "appcues": {
    weight: 6,
    description: "Appcues — user onboarding and analytics",
    category: "product-analytics",
  },

  // ── WEB / TRAFFIC ANALYTICS ──────────────────────────────────────────────────
  "google-analytics": {
    weight: 7,
    description: "Google Analytics (UA)",
    category: "web-analytics",
  },
  ga4: {
    weight: 7,
    description: "Google Analytics 4",
    category: "web-analytics",
  },
  "universal-analytics": {
    weight: 7,
    description: "Universal Analytics SDK for Node",
    category: "web-analytics",
  },
  "react-ga": {
    weight: 7,
    description: "React Google Analytics",
    category: "web-analytics",
  },
  "react-ga4": {
    weight: 7,
    description: "React Google Analytics 4",
    category: "web-analytics",
  },
  "@analytics/google-analytics": {
    weight: 7,
    description: "Google Analytics plugin for analytics.js",
    category: "web-analytics",
  },
  plausible: {
    weight: 3,
    description: "Plausible — privacy-friendly but still sends data",
    category: "web-analytics",
  },
  "plausible-tracker": {
    weight: 3,
    description: "Plausible Tracker JS",
    category: "web-analytics",
  },
  "fathom-client": {
    weight: 3,
    description: "Fathom — privacy-friendly analytics",
    category: "web-analytics",
  },
  "next-plausible": {
    weight: 3,
    description: "Next.js Plausible wrapper",
    category: "web-analytics",
  },
  matomo: {
    weight: 5,
    description: "Matomo — self-hostable but can send to cloud",
    category: "web-analytics",
  },
  "matomo-tracker": {
    weight: 5,
    description: "Matomo Tracker",
    category: "web-analytics",
  },
  "matomo-tracker-react": {
    weight: 5,
    description: "Matomo Tracker for React",
    category: "web-analytics",
  },
  "umami-tracker": {
    weight: 3,
    description: "Umami — privacy-friendly analytics",
    category: "web-analytics",
  },
  pirsch: {
    weight: 4,
    description: "Pirsch — privacy-friendly analytics",
    category: "web-analytics",
  },
  splitbee: {
    weight: 5,
    description: "Splitbee — analytics and automation",
    category: "web-analytics",
  },
  panelbear: {
    weight: 4,
    description: "Panelbear — analytics",
    category: "web-analytics",
  },
  "goatcounter": {
    weight: 3,
    description: "GoatCounter — minimal privacy-respecting analytics",
    category: "web-analytics",
  },
  "cloudflare-insights": {
    weight: 4,
    description: "Cloudflare Web Analytics",
    category: "web-analytics",
  },

  // ── SESSION RECORDING & HEATMAPS ─────────────────────────────────────────────
  hotjar: {
    weight: 8,
    description: "Hotjar — heatmaps, session recordings, and surveys",
    category: "session-recording",
  },
  fullstory: {
    weight: 9,
    description: "FullStory — session replay",
    category: "session-recording",
  },
  "@fullstory/browser": {
    weight: 9,
    description: "FullStory Browser SDK",
    category: "session-recording",
  },
  "@fullstory/node": {
    weight: 8,
    description: "FullStory Node SDK",
    category: "session-recording",
  },
  logrocket: {
    weight: 9,
    description: "LogRocket — session replay with Redux logging",
    category: "session-recording",
  },
  smartlook: {
    weight: 8,
    description: "Smartlook — session recordings",
    category: "session-recording",
  },
  mouseflow: {
    weight: 7,
    description: "Mouseflow — heatmaps and session replay",
    category: "session-recording",
  },
  "lucky-orange": {
    weight: 7,
    description: "Lucky Orange — session recordings",
    category: "session-recording",
  },
  inspectlet: {
    weight: 7,
    description: "Inspectlet — session recording",
    category: "session-recording",
  },
  "crazy-egg": {
    weight: 6,
    description: "Crazy Egg — heatmaps",
    category: "session-recording",
  },
  "rrweb": {
    weight: 6,
    description: "rrweb — DOM recording library (often powering replay tools)",
    category: "session-recording",
  },
  "rrweb-player": {
    weight: 5,
    description: "rrweb player",
    category: "session-recording",
  },
  "sessionstack": {
    weight: 7,
    description: "SessionStack — session replay",
    category: "session-recording",
  },
  "clarity": {
    weight: 7,
    description: "Microsoft Clarity — heatmaps and session replay",
    category: "session-recording",
  },
  "@microsoft/clarity": {
    weight: 8,
    description: "Microsoft Clarity SDK (scoped)",
    category: "session-recording",
  },
  "contentsquare": {
    weight: 7,
    description: "Contentsquare — digital experience analytics",
    category: "session-recording",
  },

  // ── FIREBASE & GOOGLE ────────────────────────────────────────────────────────
  firebase: {
    weight: 6,
    description: "Firebase — may include Analytics, Crashlytics, Performance",
    category: "firebase-google",
  },
  "@firebase/analytics": {
    weight: 9,
    description: "Firebase Analytics (explicit)",
    category: "firebase-google",
  },
  "@firebase/performance": {
    weight: 8,
    description: "Firebase Performance Monitoring",
    category: "firebase-google",
  },
  "@firebase/crashlytics": {
    weight: 9,
    description: "Firebase Crashlytics (explicit)",
    category: "firebase-google",
  },
  "@firebase/app-check": {
    weight: 4,
    description: "Firebase App Check — may report device info",
    category: "firebase-google",
  },
  "firebase-admin": {
    weight: 5,
    description: "Firebase Admin SDK — server-side data access",
    category: "firebase-google",
  },
  "@google-cloud/trace-agent": {
    weight: 8,
    description: "Google Cloud Trace",
    category: "firebase-google",
  },
  "@google-cloud/error-reporting": {
    weight: 8,
    description: "Google Cloud Error Reporting",
    category: "firebase-google",
  },
  "@google-cloud/logging": {
    weight: 6,
    description: "Google Cloud Logging SDK",
    category: "firebase-google",
  },
  "@google-cloud/monitoring": {
    weight: 7,
    description: "Google Cloud Monitoring SDK",
    category: "firebase-google",
  },
  "gtag": {
    weight: 6,
    description: "Google Tag (gtag.js wrapper)",
    category: "firebase-google",
  },
  "@gtag/js": {
    weight: 6,
    description: "Google Tag scoped package",
    category: "firebase-google",
  },

  // ── LOGGING & OBSERVABILITY ──────────────────────────────────────────────────
  winston: {
    weight: 2,
    description: "Winston — general logging (low risk unless shipped to cloud)",
    category: "logging",
  },
  pino: {
    weight: 2,
    description: "Pino — fast Node.js logger",
    category: "logging",
  },
  bunyan: {
    weight: 2,
    description: "Bunyan — structured logger",
    category: "logging",
  },
  "log4js": {
    weight: 2,
    description: "Log4js — logging framework",
    category: "logging",
  },
  "winston-cloudwatch": {
    weight: 6,
    description: "Winston transport for AWS CloudWatch",
    category: "logging",
  },
  "winston-datadog": {
    weight: 6,
    description: "Winston transport for Datadog",
    category: "logging",
  },
  "pino-datadog": {
    weight: 6,
    description: "Pino transport for Datadog",
    category: "logging",
  },
  "pino-sentry": {
    weight: 7,
    description: "Pino transport for Sentry",
    category: "logging",
  },
  "@logtail/node": {
    weight: 6,
    description: "Logtail Node SDK — structured cloud logging",
    category: "logging",
  },
  "@logtail/browser": {
    weight: 6,
    description: "Logtail Browser SDK",
    category: "logging",
  },
  "papertrail": {
    weight: 5,
    description: "Papertrail — cloud log management",
    category: "logging",
  },
  "logflare": {
    weight: 5,
    description: "Logflare — log management",
    category: "logging",
  },
  "logdna": {
    weight: 5,
    description: "LogDNA (now Mezmo) — cloud logging",
    category: "logging",
  },
  "@logdna/logger": {
    weight: 5,
    description: "LogDNA Node logger",
    category: "logging",
  },
  splunk: {
    weight: 7,
    description: "Splunk SDK — log and telemetry ingestion",
    category: "logging",
  },
  "splunk-logging": {
    weight: 7,
    description: "Splunk logging library",
    category: "logging",
  },
  "coralogix-logger": {
    weight: 5,
    description: "Coralogix — cloud log management",
    category: "logging",
  },
  sumo: {
    weight: 5,
    description: "Sumo Logic — cloud SIEM and log management",
    category: "logging",
  },
  seq: {
    weight: 4,
    description: "Seq — structured logging server",
    category: "logging",
  },
  "axiom-node": {
    weight: 5,
    description: "Axiom — data platform with log ingestion",
    category: "logging",
  },
  "@axiomhq/axiom-node": {
    weight: 5,
    description: "Axiom Node SDK (scoped)",
    category: "logging",
  },
  "better-stack": {
    weight: 5,
    description: "Better Stack — logging and uptime monitoring",
    category: "logging",
  },

  // ── FEATURE FLAGS & A/B TESTING ──────────────────────────────────────────────
  launchdarkly: {
    weight: 6,
    description: "LaunchDarkly — feature flags with usage tracking",
    category: "feature-flags",
  },
  "launchdarkly-node-server-sdk": {
    weight: 6,
    description: "LaunchDarkly Node.js Server SDK",
    category: "feature-flags",
  },
  "launchdarkly-js-client-sdk": {
    weight: 6,
    description: "LaunchDarkly JS Client SDK",
    category: "feature-flags",
  },
  "@launchdarkly/node-server-sdk": {
    weight: 6,
    description: "LaunchDarkly Node Server SDK (scoped)",
    category: "feature-flags",
  },
  split: {
    weight: 6,
    description: "Split.io — feature flags with experimentation",
    category: "feature-flags",
  },
  "@splitsoftware/splitio": {
    weight: 6,
    description: "Split.io SDK",
    category: "feature-flags",
  },
  optimizely: {
    weight: 7,
    description: "Optimizely — A/B testing and feature management",
    category: "feature-flags",
  },
  "@optimizely/optimizely-sdk": {
    weight: 7,
    description: "Optimizely SDK",
    category: "feature-flags",
  },
  flagsmith: {
    weight: 5,
    description: "Flagsmith — feature flags (open source)",
    category: "feature-flags",
  },
  unleash: {
    weight: 4,
    description: "Unleash — open source feature flags",
    category: "feature-flags",
  },
  "unleash-client": {
    weight: 4,
    description: "Unleash client",
    category: "feature-flags",
  },
  growthbook: {
    weight: 5,
    description: "GrowthBook — open source A/B testing",
    category: "feature-flags",
  },
  statsig: {
    weight: 6,
    description: "Statsig — feature flags and experimentation",
    category: "feature-flags",
  },
  "statsig-node": {
    weight: 6,
    description: "Statsig Node SDK",
    category: "feature-flags",
  },
  configcat: {
    weight: 5,
    description: "ConfigCat — feature flags",
    category: "feature-flags",
  },
  "configcat-node": {
    weight: 5,
    description: "ConfigCat Node SDK",
    category: "feature-flags",
  },
  "devcycle-js-sdk": {
    weight: 5,
    description: "DevCycle — feature flags with analytics",
    category: "feature-flags",
  },
  "flipt-client-js": {
    weight: 3,
    description: "Flipt — self-hosted feature flags",
    category: "feature-flags",
  },

  // ── CUSTOMER SUCCESS & ENGAGEMENT ───────────────────────────────────────────
  intercom: {
    weight: 7,
    description: "Intercom — customer messaging with usage tracking",
    category: "customer-engagement",
  },
  "@intercom/messenger-js-sdk": {
    weight: 7,
    description: "Intercom Messenger JS SDK",
    category: "customer-engagement",
  },
  "intercom-client": {
    weight: 7,
    description: "Intercom Node.js client",
    category: "customer-engagement",
  },
  zendesk: {
    weight: 5,
    description: "Zendesk — support with usage data",
    category: "customer-engagement",
  },
  hubspot: {
    weight: 6,
    description: "HubSpot — CRM with tracking",
    category: "customer-engagement",
  },
  "@hubspot/api-client": {
    weight: 6,
    description: "HubSpot API client",
    category: "customer-engagement",
  },
  drift: {
    weight: 6,
    description: "Drift — conversational marketing with tracking",
    category: "customer-engagement",
  },
  freshdesk: {
    weight: 5,
    description: "Freshdesk — customer support",
    category: "customer-engagement",
  },
  "freshworks": {
    weight: 5,
    description: "Freshworks Suite SDK",
    category: "customer-engagement",
  },
  chameleon: {
    weight: 6,
    description: "Chameleon — in-app user onboarding with tracking",
    category: "customer-engagement",
  },
  "userflow-js": {
    weight: 6,
    description: "Userflow — user onboarding flows",
    category: "customer-engagement",
  },
  "gainsight-px": {
    weight: 7,
    description: "Gainsight PX — product experience analytics",
    category: "customer-engagement",
  },
  vitally: {
    weight: 5,
    description: "Vitally — customer success platform",
    category: "customer-engagement",
  },
  totango: {
    weight: 5,
    description: "Totango — customer success",
    category: "customer-engagement",
  },

  // ── DEVICE & HARDWARE FINGERPRINTING ────────────────────────────────────────
  "node-machine-id": {
    weight: 8,
    description: "Reads hardware UUID — strong device fingerprint",
    category: "fingerprinting",
  },
  "machine-id": {
    weight: 8,
    description: "Machine ID derivation",
    category: "fingerprinting",
  },
  "@vscode/vscode-nodeid": {
    weight: 7,
    description: "VS Code node ID — machine identifier",
    category: "fingerprinting",
  },
  fingerprintjs: {
    weight: 9,
    description: "FingerprintJS — browser fingerprinting",
    category: "fingerprinting",
  },
  "@fingerprintjs/fingerprintjs": {
    weight: 9,
    description: "FingerprintJS Pro",
    category: "fingerprinting",
  },
  "ua-parser-js": {
    weight: 4,
    description: "UA Parser — user-agent and device detection",
    category: "fingerprinting",
  },
  "detect-browser": {
    weight: 3,
    description: "Browser detection library",
    category: "fingerprinting",
  },
  bowser: {
    weight: 3,
    description: "Browser/OS detection",
    category: "fingerprinting",
  },
  "platform": {
    weight: 3,
    description: "Platform.js — device and OS detection",
    category: "fingerprinting",
  },
  "systeminformation": {
    weight: 7,
    description: "System information collection — CPU, memory, OS, network",
    category: "fingerprinting",
  },
  "node-os-utils": {
    weight: 5,
    description: "OS utils — reads CPU, memory, uptime",
    category: "fingerprinting",
  },
  "os-name": {
    weight: 2,
    description: "OS name detection",
    category: "fingerprinting",
  },
  "env-info": {
    weight: 4,
    description: "Environment info collection",
    category: "fingerprinting",
  },
  "ip": {
    weight: 3,
    description: "IP address utilities",
    category: "fingerprinting",
  },
  "public-ip": {
    weight: 6,
    description: "Fetches public IP address of the machine",
    category: "fingerprinting",
  },
  "ipify": {
    weight: 6,
    description: "IP address lookup via external service",
    category: "fingerprinting",
  },
  "geoip-lite": {
    weight: 6,
    description: "GeoIP — maps IP to location",
    category: "fingerprinting",
  },
  "maxmind": {
    weight: 6,
    description: "MaxMind GeoIP2 — geolocation from IP",
    category: "fingerprinting",
  },
};

export const TELEMETRY_KEYWORDS: Array<{
  pattern: RegExp;
  weight: number;
  description: string;
  category: string;
}> = [
  // ── GENERAL TELEMETRY ────────────────────────────────────────────────────────
  {
    pattern: /telemetry/i,
    weight: 5,
    description: 'Keyword "telemetry" found',
    category: "general",
  },
  {
    pattern: /analytics/i,
    weight: 4,
    description: 'Keyword "analytics" found',
    category: "general",
  },
  {
    pattern: /tracking/i,
    weight: 3,
    description: 'Keyword "tracking" found',
    category: "general",
  },
  {
    pattern: /instrumentation/i,
    weight: 3,
    description: 'Keyword "instrumentation" found',
    category: "general",
  },
  {
    pattern: /observability/i,
    weight: 3,
    description: 'Keyword "observability" found',
    category: "general",
  },
  {
    pattern: /diagnostic[s]?/i,
    weight: 3,
    description: 'Keyword "diagnostics" found',
    category: "general",
  },
  {
    pattern: /metrics/i,
    weight: 2,
    description: 'Keyword "metrics" found',
    category: "general",
  },
  {
    pattern: /monitor(ing)?/i,
    weight: 2,
    description: 'Keyword "monitoring" found',
    category: "general",
  },

  // ── SERVICE URLS ─────────────────────────────────────────────────────────────
  {
    pattern: /sentry\.io/i,
    weight: 9,
    description: "Sentry URL found",
    category: "service-url",
  },
  {
    pattern: /mixpanel\.com/i,
    weight: 9,
    description: "Mixpanel URL found",
    category: "service-url",
  },
  {
    pattern: /segment\.io/i,
    weight: 9,
    description: "Segment URL found",
    category: "service-url",
  },
  {
    pattern: /segment\.com/i,
    weight: 9,
    description: "Segment URL found",
    category: "service-url",
  },
  {
    pattern: /amplitude\.com/i,
    weight: 9,
    description: "Amplitude URL found",
    category: "service-url",
  },
  {
    pattern: /posthog\.com/i,
    weight: 8,
    description: "PostHog URL found",
    category: "service-url",
  },
  {
    pattern: /datadoghq\.com/i,
    weight: 8,
    description: "Datadog URL found",
    category: "service-url",
  },
  {
    pattern: /newrelic\.com/i,
    weight: 8,
    description: "New Relic URL found",
    category: "service-url",
  },
  {
    pattern: /applicationinsights\.azure\.com/i,
    weight: 9,
    description: "Application Insights endpoint found",
    category: "service-url",
  },
  {
    pattern: /bugsnag\.com/i,
    weight: 8,
    description: "Bugsnag URL found",
    category: "service-url",
  },
  {
    pattern: /rollbar\.com/i,
    weight: 8,
    description: "Rollbar URL found",
    category: "service-url",
  },
  {
    pattern: /raygun\.com/i,
    weight: 7,
    description: "Raygun URL found",
    category: "service-url",
  },
  {
    pattern: /airbrake\.io/i,
    weight: 7,
    description: "Airbrake URL found",
    category: "service-url",
  },
  {
    pattern: /logrocket\.com/i,
    weight: 8,
    description: "LogRocket URL found",
    category: "service-url",
  },
  {
    pattern: /fullstory\.com/i,
    weight: 8,
    description: "FullStory URL found",
    category: "service-url",
  },
  {
    pattern: /hotjar\.com/i,
    weight: 8,
    description: "Hotjar URL found",
    category: "service-url",
  },
  {
    pattern: /launchdarkly\.com/i,
    weight: 6,
    description: "LaunchDarkly URL found",
    category: "service-url",
  },
  {
    pattern: /split\.io/i,
    weight: 6,
    description: "Split.io URL found",
    category: "service-url",
  },
  {
    pattern: /optimizely\.com/i,
    weight: 7,
    description: "Optimizely URL found",
    category: "service-url",
  },
  {
    pattern: /heap\.io/i,
    weight: 8,
    description: "Heap URL found",
    category: "service-url",
  },
  {
    pattern: /rudderstack\.com/i,
    weight: 8,
    description: "RudderStack URL found",
    category: "service-url",
  },
  {
    pattern: /clarity\.ms/i,
    weight: 7,
    description: "Microsoft Clarity URL found",
    category: "service-url",
  },
  {
    pattern: /intercom\.io/i,
    weight: 7,
    description: "Intercom URL found",
    category: "service-url",
  },
  {
    pattern: /pendo\.io/i,
    weight: 7,
    description: "Pendo URL found",
    category: "service-url",
  },
  {
    pattern: /smartlook\.com/i,
    weight: 7,
    description: "Smartlook URL found",
    category: "service-url",
  },
  {
    pattern: /countly\.com/i,
    weight: 7,
    description: "Countly URL found",
    category: "service-url",
  },
  {
    pattern: /statsig\.com/i,
    weight: 6,
    description: "Statsig URL found",
    category: "service-url",
  },
  {
    pattern: /june\.so/i,
    weight: 7,
    description: "June URL found",
    category: "service-url",
  },
  {
    pattern: /plausible\.io/i,
    weight: 4,
    description: "Plausible URL found",
    category: "service-url",
  },
  {
    pattern: /elastic\.co/i,
    weight: 5,
    description: "Elastic (APM/logging) URL found",
    category: "service-url",
  },
  {
    pattern: /honeycomb\.io/i,
    weight: 6,
    description: "Honeycomb observability URL found",
    category: "service-url",
  },
  {
    pattern: /grafana\.com/i,
    weight: 5,
    description: "Grafana URL found",
    category: "service-url",
  },
  {
    pattern: /logdna\.com/i,
    weight: 5,
    description: "LogDNA URL found",
    category: "service-url",
  },
  {
    pattern: /logtail\.com/i,
    weight: 5,
    description: "Logtail URL found",
    category: "service-url",
  },
  {
    pattern: /axiom\.co/i,
    weight: 5,
    description: "Axiom URL found",
    category: "service-url",
  },
  {
    pattern: /betterstack\.com/i,
    weight: 5,
    description: "Better Stack URL found",
    category: "service-url",
  },
  {
    pattern: /fingerprintjs\.com/i,
    weight: 9,
    description: "FingerprintJS URL found",
    category: "service-url",
  },

  // ── CODE PATTERNS ────────────────────────────────────────────────────────────
  {
    pattern: /sendEvent|trackEvent|logEvent|captureEvent/i,
    weight: 4,
    description: "Event tracking function call",
    category: "code-pattern",
  },
  {
    pattern: /sendTelemetry|reportTelemetry|flushTelemetry/i,
    weight: 5,
    description: "Telemetry dispatch function",
    category: "code-pattern",
  },
  {
    pattern: /crashReport|crashlytics|sendCrash/i,
    weight: 6,
    description: "Crash reporting reference",
    category: "code-pattern",
  },
  {
    pattern: /userId|deviceId|machineId|sessionId/i,
    weight: 5,
    description: "Identifier collection (user/device/session)",
    category: "code-pattern",
  },
  {
    pattern: /distinctId|anonymousId|clientId/i,
    weight: 5,
    description: "Anonymous or distinct user identifier",
    category: "code-pattern",
  },
  {
    pattern: /hardwareId|fingerprint|installationId/i,
    weight: 6,
    description: "Hardware or installation fingerprint",
    category: "code-pattern",
  },
  {
    pattern: /isTelemetryEnabled|telemetryEnabled|telemetryOptOut/i,
    weight: 4,
    description: "Telemetry toggle flag",
    category: "code-pattern",
  },
  {
    pattern: /optOut|optIn|telemetryConsent/i,
    weight: 4,
    description: "Telemetry consent control",
    category: "code-pattern",
  },
  {
    pattern: /reportError|captureException|logException/i,
    weight: 4,
    description: "Exception reporting call",
    category: "code-pattern",
  },
  {
    pattern: /breadcrumb|addBreadcrumb/i,
    weight: 3,
    description: "Breadcrumb event (Sentry-style tracing)",
    category: "code-pattern",
  },
  {
    pattern: /pageView|trackPage|logPage/i,
    weight: 3,
    description: "Page view tracking call",
    category: "code-pattern",
  },
  {
    pattern: /impression|trackImpression/i,
    weight: 3,
    description: "Impression tracking",
    category: "code-pattern",
  },
  {
    pattern: /screenView|trackScreen/i,
    weight: 3,
    description: "Screen view tracking",
    category: "code-pattern",
  },
  {
    pattern: /identify\s*\(|\.identify\(/i,
    weight: 5,
    description: "User identify call (Segment/Mixpanel pattern)",
    category: "code-pattern",
  },
  {
    pattern: /\.track\s*\(|analytics\.track/i,
    weight: 5,
    description: "Analytics track call",
    category: "code-pattern",
  },
  {
    pattern: /Sentry\.init|Sentry\.captureException/i,
    weight: 8,
    description: "Sentry initialization",
    category: "code-pattern",
  },
  {
    pattern: /mixpanel\.init|mixpanel\.track/i,
    weight: 8,
    description: "Mixpanel initialization or tracking",
    category: "code-pattern",
  },
  {
    pattern: /posthog\.init|posthog\.capture/i,
    weight: 7,
    description: "PostHog initialization or capture",
    category: "code-pattern",
  },
  {
    pattern: /gtag\s*\(/i,
    weight: 6,
    description: "Google Tag function call",
    category: "code-pattern",
  },
  {
    pattern: /ga\s*\(\s*['"]send/i,
    weight: 6,
    description: "Google Analytics send call",
    category: "code-pattern",
  },
  {
    pattern: /dataLayer\.push/i,
    weight: 5,
    description: "Google Tag Manager dataLayer push",
    category: "code-pattern",
  },
  {
    pattern: /logUsage|usageData|collectUsage/i,
    weight: 4,
    description: "Usage data collection pattern",
    category: "code-pattern",
  },
  {
    pattern: /sendDiagnostic|diagnosticData|reportDiagnostic/i,
    weight: 4,
    description: "Diagnostic data reporting",
    category: "code-pattern",
  },
];

export const TELEMETRY_CONFIG_PATTERNS: RegExp[] = [
  /telemetry/i,
  /analytics/i,
  /tracking/i,
  /diagnostics/i,
  /crashReport/i,
  /errorReport/i,
  /dataCollection/i,
  /usageData/i,
  /sendUsage/i,
  /enableMonitoring/i,
];

export const TRUSTED_PUBLISHERS = [
  "dbaeumer",
  "esbenp",
  "editorconfig",
  "streetsidesoftware",
  "gruntfuggly",
  "usernamehw",
  "mechatroner",
  "christian-kohler",
  "kisstkondoros",
  "naumovs",
  "bierner",
  "mikestead",
  "formulahendry",
  "wix",
  "aaron-bond",
  "coenraads",
  "oderwat",
  "mhutchie",
  "donjayamanne",
  "eamodio",
  "alefragnani",
  "zhuangtongfa",
  "pkief",
  "vscode-icons-team",
  "catppuccin",
  "enkia",
  "teabyii",
  "antfu",
  "johnpapa",
  "bradlc",
];

export const HIGH_RISK_PUBLISHERS = [
  "ms-",
  "microsoft",
  "github",
  "amazonwebservices",
  "google",
  "visualstudioexptteam",
  "salesforce",
  "atlassian",
  "jetbrains",
  "oracle",
  "sap",
  "servicenow",
  "dynatrace",
  "datadog",
  "elastic",
  "newrelic",
  "mongodb",
  "hashicorp",
  "snyk",
  "sonarqube",
  "sonarsource",
];

export const DEPENDENCY_CATEGORIES: Record<string, { label: string; color: string }> = {
  "vscode-official": { label: "VS Code Official", color: "#f87171" },
  "apm": { label: "Application Performance Monitoring", color: "#f87171" },
  "error-tracking": { label: "Error Tracking", color: "#f87171" },
  "product-analytics": { label: "Product Analytics", color: "#fb923c" },
  "web-analytics": { label: "Web & Traffic Analytics", color: "#fb923c" },
  "session-recording": { label: "Session Recording & Heatmaps", color: "#f87171" },
  "firebase-google": { label: "Firebase & Google", color: "#fb923c" },
  "logging": { label: "Logging & Observability", color: "#facc15" },
  "feature-flags": { label: "Feature Flags & A/B Testing", color: "#a78bfa" },
  "customer-engagement": { label: "Customer Engagement & CRM", color: "#60a5fa" },
  "fingerprinting": { label: "Device & Fingerprinting", color: "#f87171" },
};