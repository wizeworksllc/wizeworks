import type { Instrumentation } from "next";

/**
 * Next runs register() once, when the server starts.
 *
 * WizeLens traces each request to this server, with Next's own render, route
 * handler and fetch spans inside it. On in development (dashboard at
 * /_wizelens). In production only with WIZELENS_ENABLED=true (k8s/), and then
 * SEND-ONLY: traces go to WIZELENS_ENDPOINT with WIZELENS_TOKEN, and /_wizelens
 * serves nothing but the browser span intake.
 *
 * Node.js runtime only: the add-on needs node:http, and the NEXT_RUNTIME check
 * must wrap the import so the edge build leaves the package out. A failure to
 * start is logged and never stops the site: tracing is not worth an outage.
 */

const ENABLED =
  process.env.NODE_ENV === "development" ||
  process.env.WIZELENS_ENABLED === "true";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !ENABLED) return;
  try {
    const { registerWizeLens } = await import("@wizeworks/lens-node/next");
    registerWizeLens({ service: "wizeworks-site", enabled: true });
  } catch (err) {
    console.warn("[wizelens] tracing did not start", err);
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  ...args
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !ENABLED) return;
  try {
    const { onRequestError } = await import("@wizeworks/lens-node/next");
    onRequestError(...args);
  } catch {
    // Tracing is optional: the error itself is still Next's to report.
  }
};
