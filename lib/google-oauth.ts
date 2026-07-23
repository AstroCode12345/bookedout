export type GoogleService = "gmail" | "calendar";

export type GoogleConnection = {
  service: GoogleService;
  email: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number;
  scopes: string[];
  connectedAt: string;
};

type GoogleOAuthConfig = {
  clientId: string;
  clientSecret: string;
  tokenEncryptionKey: string;
  redirectUri: string;
};

type OAuthState = {
  service: GoogleService;
  nonce: string;
  returnTo: string;
  expiresAt: number;
};

type GoogleTokenResponse = {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
};

const GMAIL_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
];
const CALENDAR_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar.freebusy",
];
const STATE_COOKIE = "bookedout_google_oauth_nonce";
const STATE_TTL_SECONDS = 10 * 60;
const CONNECTION_TTL_SECONDS = 30 * 24 * 60 * 60;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function parseGoogleService(value: string | null): GoogleService | null {
  return value === "gmail" || value === "calendar" ? value : null;
}

export function getGoogleOAuthConfig(
  request: Request,
): GoogleOAuthConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const tokenEncryptionKey =
    process.env.GOOGLE_TOKEN_ENCRYPTION_KEY?.trim();
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    new URL("/api/integrations/google/callback", request.url).toString();

  if (!clientId || !clientSecret || !tokenEncryptionKey) return null;
  return { clientId, clientSecret, tokenEncryptionKey, redirectUri };
}

export function getGoogleRedirectUri(request: Request): string {
  return (
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    new URL("/api/integrations/google/callback", request.url).toString()
  );
}

export async function createGoogleAuthorization({
  request,
  service,
  returnTo,
  config,
}: {
  request: Request;
  service: GoogleService;
  returnTo: string;
  config: GoogleOAuthConfig;
}): Promise<{ authorizationUrl: string; stateCookie: string }> {
  const nonce = randomToken(24);
  const state = await signState(
    {
      service,
      nonce,
      returnTo: safeReturnTo(returnTo),
      expiresAt: Date.now() + STATE_TTL_SECONDS * 1000,
    },
    config.tokenEncryptionKey,
  );
  const authorizationUrl = new URL(
    "https://accounts.google.com/o/oauth2/v2/auth",
  );
  authorizationUrl.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: scopesFor(service).join(" "),
    access_type: "offline",
    include_granted_scopes: "true",
    prompt: "consent select_account",
    state,
  }).toString();

  return {
    authorizationUrl: authorizationUrl.toString(),
    stateCookie: serializeCookie(STATE_COOKIE, nonce, {
      request,
      maxAge: STATE_TTL_SECONDS,
      path: "/api/integrations/google/callback",
    }),
  };
}

export async function completeGoogleAuthorization({
  request,
  code,
  state,
  config,
}: {
  request: Request;
  code: string;
  state: string;
  config: GoogleOAuthConfig;
}): Promise<{
  connection: GoogleConnection;
  returnTo: string;
  connectionCookie: string;
  clearStateCookie: string;
}> {
  const decodedState = await verifyState(state, config.tokenEncryptionKey);
  const cookieNonce = readCookie(request, STATE_COOKIE);
  if (!cookieNonce || cookieNonce !== decodedState.nonce) {
    throw new Error("Google connection state did not match");
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const tokens = (await tokenResponse.json()) as GoogleTokenResponse;
  if (!tokenResponse.ok || !tokens.access_token) {
    throw new Error(
      tokens.error_description ||
        tokens.error ||
        "Google did not return an access token",
    );
  }

  const scopes = (tokens.scope ?? "").split(" ").filter(Boolean);
  const requiredScopes = scopesFor(decodedState.service).filter((scope) =>
    scope.startsWith("https://www.googleapis.com/"),
  );
  if (!requiredScopes.every((scope) => scopes.includes(scope))) {
    throw new Error("Google did not grant all required permissions");
  }

  const profileResponse = await fetch(
    "https://openidconnect.googleapis.com/v1/userinfo",
    { headers: { Authorization: `Bearer ${tokens.access_token}` } },
  );
  const profile = (await profileResponse.json()) as { email?: string };
  if (!profileResponse.ok || !profile.email) {
    throw new Error("Could not identify the connected Google account");
  }

  const connection: GoogleConnection = {
    service: decodedState.service,
    email: profile.email,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? null,
    expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
    scopes,
    connectedAt: new Date().toISOString(),
  };
  const encrypted = await encryptConnection(
    connection,
    config.tokenEncryptionKey,
  );

  return {
    connection,
    returnTo: decodedState.returnTo,
    connectionCookie: serializeCookie(
      connectionCookieName(decodedState.service),
      encrypted,
      {
        request,
        maxAge: CONNECTION_TTL_SECONDS,
        path: "/",
      },
    ),
    clearStateCookie: serializeCookie(STATE_COOKIE, "", {
      request,
      maxAge: 0,
      path: "/api/integrations/google/callback",
    }),
  };
}

export async function readGoogleConnection(
  request: Request,
  service: GoogleService,
): Promise<GoogleConnection | null> {
  const config = getGoogleOAuthConfig(request);
  const encrypted = readCookie(request, connectionCookieName(service));
  if (!config || !encrypted) return null;

  try {
    const connection = await decryptConnection(
      encrypted,
      config.tokenEncryptionKey,
    );
    return connection.service === service ? connection : null;
  } catch {
    return null;
  }
}

export function clearGoogleConnectionCookie(
  request: Request,
  service: GoogleService,
): string {
  return serializeCookie(connectionCookieName(service), "", {
    request,
    maxAge: 0,
    path: "/",
  });
}

function scopesFor(service: GoogleService): string[] {
  return service === "gmail" ? GMAIL_SCOPES : CALENDAR_SCOPES;
}

function connectionCookieName(service: GoogleService): string {
  return `bookedout_google_${service}`;
}

async function signState(
  state: OAuthState,
  secret: string,
): Promise<string> {
  const payload = toBase64Url(encoder.encode(JSON.stringify(state)));
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

async function verifyState(
  signedState: string,
  secret: string,
): Promise<OAuthState> {
  const [payload, signature] = signedState.split(".");
  if (!payload || !signature) throw new Error("Invalid Google OAuth state");

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    fromBase64Url(signature),
    encoder.encode(payload),
  );
  if (!valid) throw new Error("Invalid Google OAuth state signature");

  const state = JSON.parse(
    decoder.decode(fromBase64Url(payload)),
  ) as OAuthState;
  if (
    !parseGoogleService(state.service) ||
    !state.nonce ||
    state.expiresAt < Date.now()
  ) {
    throw new Error("Expired or invalid Google OAuth state");
  }
  return { ...state, returnTo: safeReturnTo(state.returnTo) };
}

async function encryptConnection(
  connection: GoogleConnection,
  secret: string,
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await encryptionKey(secret);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(JSON.stringify(connection)),
  );
  return `${toBase64Url(iv)}.${toBase64Url(new Uint8Array(ciphertext))}`;
}

async function decryptConnection(
  encrypted: string,
  secret: string,
): Promise<GoogleConnection> {
  const [iv, ciphertext] = encrypted.split(".");
  if (!iv || !ciphertext) throw new Error("Invalid encrypted connection");
  const key = await encryptionKey(secret);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64Url(iv) },
    key,
    fromBase64Url(ciphertext),
  );
  return JSON.parse(decoder.decode(plaintext)) as GoogleConnection;
}

async function encryptionKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
  return crypto.subtle.importKey(
    "raw",
    digest,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
}

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return null;
}

function serializeCookie(
  name: string,
  value: string,
  {
    request,
    maxAge,
    path,
  }: {
    request: Request;
    maxAge: number;
    path: string;
  },
): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${name}=${encodeURIComponent(value)}; Path=${path}; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function safeReturnTo(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/workflow";
  try {
    const url = new URL(value, "https://bookedout.local");
    if (url.origin !== "https://bookedout.local") return "/workflow";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/workflow";
  }
}

function randomToken(length: number): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(length)));
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
