import {
  getGoogleOAuthConfig,
  getGoogleRedirectUri,
  readGoogleConnection,
} from "@/lib/google-oauth";

export async function GET(request: Request): Promise<Response> {
  const [gmail, calendar] = await Promise.all([
    readGoogleConnection(request, "gmail"),
    readGoogleConnection(request, "calendar"),
  ]);

  return Response.json(
    {
      configured: getGoogleOAuthConfig(request) !== null,
      redirectUri: getGoogleRedirectUri(request),
      gmail: summarize(gmail),
      calendar: summarize(calendar),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function summarize(
  connection: Awaited<ReturnType<typeof readGoogleConnection>>,
) {
  return connection
    ? {
        connected: true,
        email: connection.email,
        connectedAt: connection.connectedAt,
        hasOfflineAccess: connection.refreshToken !== null,
      }
    : {
        connected: false,
        email: null,
        connectedAt: null,
        hasOfflineAccess: false,
      };
}
