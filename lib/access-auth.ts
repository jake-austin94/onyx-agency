// Verifies owner sign-ins for the owner area: either a password
// (MANAGE_PASSWORD, asked for by the browser) or a Cloudflare Access token.
//
// The rest of the app reads the signed-in owner from the
// `oai-authenticated-user-*` headers. Those headers are only trusted because
// the worker strips any copies a visitor sends and then sets them itself,
// and only after checking the Cloudflare Access token's signature.

const IDENTITY_PREFIX = "oai-authenticated-user-";

type AccessEnv = {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  MANAGE_PASSWORD?: string;
  SITE_MANAGER?: string;
};

const OWNER_PATHS = /^\/(manage|api\/manage)(\/|$)/;

async function sameSecret(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const xa = new Uint8Array(x),
    ya = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < xa.length; i++) diff |= xa[i] ^ ya[i];
  return diff === 0;
}

async function hasOwnerPassword(request: Request, env: AccessEnv) {
  const password = env.MANAGE_PASSWORD;
  const header = request.headers.get("authorization") || "";
  if (!password || !header.toLowerCase().startsWith("basic ")) return false;
  let decoded = "";
  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return false;
  }
  // Any username is accepted; only the password is checked.
  return sameSecret(decoded.slice(decoded.indexOf(":") + 1), password);
}

// When MANAGE_PASSWORD is set, the owner area asks the browser for a password.
export async function ownerPasswordChallenge(
  request: Request,
  env: AccessEnv,
): Promise<Response | null> {
  if (!env.MANAGE_PASSWORD) return null;
  if (!OWNER_PATHS.test(new URL(request.url).pathname)) return null;
  if (await hasOwnerPassword(request, env)) return null;
  return new Response("Owner password required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Site management", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}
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
// when the owner password or a valid Cloudflare Access token is present, the
// verified identity added.
export async function withVerifiedIdentity(
  request: Request,
  env: AccessEnv,
): Promise<Request> {
  const headers = new Headers(request.headers);
  for (const name of [...headers.keys()]) {
    if (name.toLowerCase().startsWith(IDENTITY_PREFIX)) headers.delete(name);
  }
  const token = headers.get("cf-access-jwt-assertion");
  let user = token ? await verifyAccessToken(token, env) : null;
  if (
    !user &&
    env.SITE_MANAGER &&
    OWNER_PATHS.test(new URL(request.url).pathname) &&
    (await hasOwnerPassword(request, env))
  )
    user = { id: "owner", email: env.SITE_MANAGER.trim() };
  if (user) {
    headers.set(IDENTITY_PREFIX + "id", user.id);
    headers.set(IDENTITY_PREFIX + "email", user.email);
  }
  return new Request(request, { headers });
}
