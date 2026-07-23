import {
  createGoogleAuthorization,
  getGoogleOAuthConfig,
  parseGoogleService,
} from "@/lib/google-oauth";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const service = parseGoogleService(url.searchParams.get("service"));
  if (!service) {
    return Response.json(
      { error: "service must be gmail or calendar" },
      { status: 400 },
    );
  }

  const config = getGoogleOAuthConfig(request);
  if (!config) {
    return Response.json(
      {
        error: "Google OAuth is not configured",
        requiredEnvironmentVariables: [
          "GOOGLE_CLIENT_ID",
          "GOOGLE_CLIENT_SECRET",
          "GOOGLE_TOKEN_ENCRYPTION_KEY",
        ],
      },
      { status: 503 },
    );
  }

  const authorization = await createGoogleAuthorization({
    request,
    service,
    returnTo: url.searchParams.get("returnTo") ?? "/workflow",
    config,
  });
  const response = Response.redirect(authorization.authorizationUrl, 302);
  response.headers.append("Set-Cookie", authorization.stateCookie);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
