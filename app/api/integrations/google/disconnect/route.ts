import {
  clearGoogleConnectionCookie,
  parseGoogleService,
} from "@/lib/google-oauth";

export async function POST(request: Request): Promise<Response> {
  const payload = (await request.json().catch(() => null)) as {
    service?: string;
  } | null;
  const service = parseGoogleService(payload?.service ?? null);
  if (!service) {
    return Response.json(
      { error: "service must be gmail or calendar" },
      { status: 400 },
    );
  }

  const response = Response.json({ disconnected: service });
  response.headers.append(
    "Set-Cookie",
    clearGoogleConnectionCookie(request, service),
  );
  response.headers.set("Cache-Control", "no-store");
  return response;
}
