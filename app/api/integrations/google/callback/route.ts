import {
  completeGoogleAuthorization,
  getGoogleOAuthConfig,
} from "@/lib/google-oauth";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const config = getGoogleOAuthConfig(request);
  if (!config) return redirectWithError(request, "setup_required");

  const error = url.searchParams.get("error");
  if (error) return redirectWithError(request, error);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) return redirectWithError(request, "missing_response");

  try {
    const result = await completeGoogleAuthorization({
      request,
      code,
      state,
      config,
    });
    const destination = new URL(result.returnTo, request.url);
    destination.searchParams.set("connected", result.connection.service);
    const response = Response.redirect(destination, 302);
    response.headers.append("Set-Cookie", result.connectionCookie);
    response.headers.append("Set-Cookie", result.clearStateCookie);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : "connection_failed";
    return redirectWithError(request, message);
  }
}

function redirectWithError(request: Request, message: string): Response {
  const destination = new URL("/workflow", request.url);
  destination.searchParams.set("google_error", message.slice(0, 160));
  return Response.redirect(destination, 302);
}
