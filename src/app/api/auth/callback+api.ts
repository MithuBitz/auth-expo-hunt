import { BASE_URL } from "@/constants";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const state = url.searchParams.get("state") ?? "";
  const code = url.searchParams.get("code");

  const isWeb = state.startsWith("web|");
  const redirectUri = isWeb ? `${BASE_URL}/` : "authexpo://"; //authexpo is the scheme name from app.json

  const params = new URLSearchParams({
    state: isWeb ? state.slice("web|".length) : state,
    ...(code
      ? { code }
      : { error: url.searchParams.get("error") ?? "missing_code" }),
  });

  return Response.redirect(`${redirectUri}?${params.toString()}`);
}
