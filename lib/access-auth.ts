// Verifies Cloudflare Access sign-ins for the owner area.
//
// The rest of the app reads the signed-in owner from the
// `oai-authenticated-user-*` headers. Those headers are only trusted because
// the worker strips any copies a visitor sends and then sets them itself,
// and only after checking the Cloudflare Access token's signature.

const IDENTITY_PREFIX = "oai-authenticated-user-";

type AccessEnv = { ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string };
type Jwk = JsonWebKey & { kid?: string };
type Claims = {
  aud?: string | string[];
  email?: string;
  exp?: number;
  nbf?: number;
  iss?: string;
  sub?: string;
};

let cachedKeys: { team: string; keys: Jwk[]; expires: number } | undefined;

function decodeBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}

function decodeJson<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value))) as T;
}

async function signingKeys(team: string, refresh = false): Promise<Jwk[]> {
  if (!refresh && cachedKeys?.team === team && cachedKeys.expires > Date.now())
    return cachedKeys.keys;
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error("Could not load Cloudflare Access keys.");
  const { keys } = (await res.json()) as { keys: Jwk[] };
  cachedKeys = { team, keys, expires: Date.now() + 10 * 60_000 };
  return keys;
}

function normaliseTeam(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");
}

export async function verifyAccessToken(
  token: string,
  env: AccessEnv,
): Promise<{ id: string; email: string } | null> {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const team = normaliseTeam(env.ACCESS_TEAM_DOMAIN);
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const header = decodeJson<{ alg?: string; kid?: string }>(parts[0]);
    if (header.alg !== "RS256" || !header.kid) return null;
    let jwk = (await signingKeys(team)).find((k) => k.kid === header.kid);
    if (!jwk) jwk = (await signingKeys(team, true)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      decodeBase64Url(parts[2]),
      new TextEncoder().encode(parts[0] + "." + parts[1]),
    );
    if (!valid) return null;
    const claims = decodeJson<Claims>(parts[1]);
    const now = Date.now() / 1000;
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (
      !audiences.includes(env.ACCESS_AUD.trim()) ||
      claims.iss !== `https://${team}` ||
      !claims.exp ||
      claims.exp < now ||
      (claims.nbf && claims.nbf > now + 60) ||
      !claims.email
    )
      return null;
    return { id: claims.sub || claims.email, email: claims.email };
  } catch {
    return null;
  }
}

// Returns the request with visitor-supplied identity headers removed and,
// when a valid Cloudflare Access token is present, the verified identity added.
export async function withVerifiedIdentity(
  request: Request,
  env: AccessEnv,
): Promise<Request> {
  const headers = new Headers(request.headers);
  for (const name of [...headers.keys()]) {
    if (name.toLowerCase().startsWith(IDENTITY_PREFIX)) headers.delete(name);
  }
  const token = headers.get("cf-access-jwt-assertion");
  const user = token ? await verifyAccessToken(token, env) : null;
  if (user) {
    headers.set(IDENTITY_PREFIX + "id", user.id);
    headers.set(IDENTITY_PREFIX + "email", user.email);
  }
  return new Request(request, { headers });
}
