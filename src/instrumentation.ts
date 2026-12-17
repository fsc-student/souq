// Error tracking (video 196): GlitchTip speaks the Sentry protocol, so we use the official Sentry SDK.
// Without SENTRY_DSN (for example in development) nothing is sent.
import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.SENTRY_DSN) {
    const Sentry = await import("@sentry/node");
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.SENTRY_ENVIRONMENT ?? "production",
      tracesSampleRate: 0,
    });
  }
}

// Every error thrown while rendering a page, a Route Handler or a Server Action comes here.
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.SENTRY_DSN) return;
  const Sentry = await import("@sentry/node");
  Sentry.withScope((scope) => {
    scope.setTag("route", context.routePath);
    scope.setTag("kind", context.routeType);
    scope.setContext("request", { path: request.path, method: request.method });
    Sentry.captureException(error);
  });
  await Sentry.flush(2000);
};
