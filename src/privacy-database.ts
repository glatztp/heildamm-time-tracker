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
  { weight: number; description: string }
> = {
  applicationinsights: {
    weight: 10,
    description: "Microsoft Application Insights — telemetria de uso e erros",
  },
  "@microsoft/applicationinsights-web": {
    weight: 10,
    description: "Application Insights SDK web",
  },
  "vscode-extension-telemetry": {
    weight: 10,
    description: "SDK oficial de telemetria do VS Code",
  },
  "@vscode/extension-telemetry": {
    weight: 10,
    description: "SDK oficial de telemetria do VS Code (novo)",
  },
  sentry: {
    weight: 9,
    description: "Sentry — rastreamento de erros com dados do ambiente",
  },
  "@sentry/node": { weight: 9, description: "Sentry Node.js SDK" },
  "@sentry/browser": { weight: 9, description: "Sentry Browser SDK" },
  mixpanel: { weight: 9, description: "Mixpanel — analytics de produto" },
  amplitude: { weight: 9, description: "Amplitude — analytics comportamental" },
  segment: { weight: 9, description: "Segment — pipeline de dados de usuário" },
  "analytics-node": { weight: 9, description: "Segment Node.js SDK" },
  "posthog-node": {
    weight: 8,
    description:
      "PostHog — analytics open source mas envia dados para servidor",
  },
  "posthog-js": { weight: 8, description: "PostHog JS SDK" },
  "rudder-sdk-node": {
    weight: 8,
    description: "RudderStack — pipeline de dados",
  },
  heap: { weight: 8, description: "Heap — analytics automático de sessão" },
  fullstory: { weight: 8, description: "FullStory — gravação de sessão" },
  logrocket: { weight: 8, description: "LogRocket — replay de sessão" },
  "datadog-metrics": {
    weight: 7,
    description: "Datadog — métricas e monitoramento",
  },
  "dd-trace": { weight: 7, description: "Datadog tracing" },
  newrelic: { weight: 7, description: "New Relic — APM e telemetria" },
  bugsnag: { weight: 7, description: "Bugsnag — rastreamento de erros" },
  rollbar: { weight: 7, description: "Rollbar — rastreamento de erros" },
  raygun: { weight: 7, description: "Raygun — rastreamento de erros e APM" },
  "keen-tracking": { weight: 7, description: "Keen.io — analytics de eventos" },
  "pendo-sdk": { weight: 7, description: "Pendo — analytics e onboarding" },
  intercom: {
    weight: 6,
    description: "Intercom SDK — pode coletar dados de uso",
  },
  hotjar: { weight: 6, description: "Hotjar — heatmaps e gravações" },
  ga4: { weight: 6, description: "Google Analytics 4" },
  "google-analytics": { weight: 6, description: "Google Analytics" },
  firebase: { weight: 5, description: "Firebase — pode incluir Analytics" },
  "@firebase/analytics": {
    weight: 8,
    description: "Firebase Analytics explícito",
  },
  plausible: {
    weight: 3,
    description: "Plausible — analytics privacy-friendly mas ainda envia dados",
  },
  "fathom-client": {
    weight: 3,
    description: "Fathom — analytics privacy-friendly",
  },
};

export const TELEMETRY_KEYWORDS: Array<{
  pattern: RegExp;
  weight: number;
  description: string;
}> = [
  {
    pattern: /telemetry/i,
    weight: 5,
    description: 'Palavra-chave "telemetry" encontrada',
  },
  {
    pattern: /analytics/i,
    weight: 4,
    description: 'Palavra-chave "analytics" encontrada',
  },
  {
    pattern: /tracking/i,
    weight: 3,
    description: 'Palavra-chave "tracking" encontrada',
  },
  {
    pattern: /sentry\.io/i,
    weight: 8,
    description: "URL do Sentry encontrada",
  },
  {
    pattern: /mixpanel\.com/i,
    weight: 8,
    description: "URL do Mixpanel encontrada",
  },
  {
    pattern: /segment\.io/i,
    weight: 8,
    description: "URL do Segment encontrada",
  },
  {
    pattern: /amplitude\.com/i,
    weight: 8,
    description: "URL do Amplitude encontrada",
  },
  {
    pattern: /posthog\.com/i,
    weight: 7,
    description: "URL do PostHog encontrada",
  },
  {
    pattern: /datadog/i,
    weight: 7,
    description: "Referência ao Datadog encontrada",
  },
  {
    pattern: /newrelic/i,
    weight: 7,
    description: "Referência ao New Relic encontrada",
  },
  {
    pattern: /applicationinsights/i,
    weight: 8,
    description: "Referência ao Application Insights encontrada",
  },
  {
    pattern: /sendEvent|trackEvent|logEvent/i,
    weight: 4,
    description: "Função de tracking de evento encontrada",
  },
  {
    pattern: /crashReport|crashlytics/i,
    weight: 5,
    description: "Referência a crash reporting encontrada",
  },
  {
    pattern: /userId|deviceId|machineId/i,
    weight: 4,
    description: "Coleta de identificador de usuário/dispositivo",
  },
];

export const TRUSTED_PUBLISHERS = [
  "dbaeumer",
  "esbenp",
  "editorconfig",
  "streetsidesoftware",
  "gruntfuggly",
  "usernamehw",
  "mechatroner",
];

export const HIGH_RISK_PUBLISHERS = [
  "ms-",
  "microsoft",
  "github",
  "amazonwebservices",
  "google",
  "visualstudioexptteam",
];
