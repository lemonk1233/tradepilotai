export function onRequestGet() {
  return Response.json({ now: Date.now() }, {
    headers: { "Cache-Control": "no-store, max-age=0" }
  });
}
