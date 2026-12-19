import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import { ownerPasswordChallenge, withVerifiedIdentity } from "../lib/access-auth";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    // Local dev keeps the Sites mock sign-in; deployed builds only trust
    // identities verified from a Cloudflare Access token.
    if (!import.meta.env.DEV) {
      const challenge = await ownerPasswordChallenge(request, env);
      if (challenge) return challenge;
    }
    const trusted = import.meta.env.DEV ? request : await withVerifiedIdentity(request, env);
    return runWithConnectorBinding(binding, () => handler.fetch(trusted, env, ctx));
  },
};

export default worker;
