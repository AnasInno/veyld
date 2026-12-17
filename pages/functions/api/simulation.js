export async function onRequestGet({env}) {
  const response = await env.SIMULATION.fetch("https://internal/api/simulation");
  if (!response.ok) return new Response("Snapshot unavailable", {status:503});
  return response;
}
