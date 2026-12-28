import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "https://fateandfound.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  return new Response(JSON.stringify({
    error: "Dashboard PIN verification has been retired. Sign in using your Fate & Found admin account.",
  }), {
    status: 410,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
});
