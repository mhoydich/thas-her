// SLSaaS global ladder — every signed self-rating lands on the shared roster.
// Storage: one KV key holding a JSON array (newest last), capped. The desk
// prints what she signs; signatures stay client-verifiable against her key.

const KEY = "ladder-v1";
const MAX_ENTRIES = 500;
const LEVELS = /^[2-5]\.(00|25|50|75)$/;
const ADDRESS = /^tz[1234][1-9A-HJ-NP-Za-km-z]{33}$/;
const SIG = /^[a-zA-Z0-9]{20,512}$/;

const headers = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "cache-control": "no-store",
};

export async function onRequestGet({ env }) {
  const raw = (await env.LADDER.get(KEY)) || "[]";
  const list = JSON.parse(raw);
  return new Response(
    JSON.stringify({ count: list.length, ladder: list.slice(-100).reverse() }),
    { headers }
  );
}

export async function onRequestPost({ request, env }) {
  const err = (msg, code = 400) =>
    new Response(JSON.stringify({ error: msg }), { status: code, headers });

  // one signature per newsstand visitor per minute (KV TTL floor is 60s)
  const ip = request.headers.get("cf-connecting-ip") || "anon";
  if (await env.LADDER.get("rl:" + ip)) return err("easy, champ — one rating a minute", 429);

  let body;
  try {
    body = await request.json();
  } catch {
    return err("body must be JSON");
  }

  const { address, level, date, message, signature, publicKey } = body || {};
  if (!ADDRESS.test(String(address))) return err("that is not a tezos address");
  if (!LEVELS.test(String(level))) return err("levels run 2.00-5.75 in quarter points");
  if (!SIG.test(String(signature))) return err("signature looks off");
  if (typeof message !== "string" || !message.includes("I set her level: " + level))
    return err("message and level disagree");
  if (message.length > 300) return err("message too long");
  if (isNaN(Date.parse(date))) return err("bad date");

  const entry = {
    address,
    level,
    date: new Date(date).toISOString(),
    message,
    signature,
    publicKey: typeof publicKey === "string" && publicKey.length < 128 ? publicKey : undefined,
    filed: new Date().toISOString(),
  };

  const list = JSON.parse((await env.LADDER.get(KEY)) || "[]");
  list.push(entry);
  while (list.length > MAX_ENTRIES) list.shift();

  await env.LADDER.put("rl:" + ip, "1", { expirationTtl: 60 });
  await env.LADDER.put(KEY, JSON.stringify(list));

  return new Response(JSON.stringify({ ok: true, count: list.length }), { headers });
}
