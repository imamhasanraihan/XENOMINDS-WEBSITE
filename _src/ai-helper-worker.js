/* Optional: a real AI for the design studio's "Design helper".
   Without this the studio uses its built-in helper, which already understands names, fonts,
   shapes, sizes, colours, stock and prices. Deploy this only if you want free-form chat.

   Free set-up (Cloudflare Workers + Google Gemini free tier):
   1. Get a Gemini API key: https://aistudio.google.com/app/apikey
   2. Create a free Cloudflare account → Workers & Pages → Create → "Hello World" worker.
   3. Replace its code with this file → Deploy.
   4. Worker → Settings → Variables and Secrets → add secret GEMINI_API_KEY = your key.
      (optional) add ALLOWED_ORIGIN = https://imamhasanraihan.github.io
   5. Copy the worker address (https://….workers.dev) into Admin → Shop settings →
      Design studio → "AI helper address", then Save & publish.
   Keep the key only in Cloudflare — never put it in the website or the repo. */

export default {
  async fetch(req, env) {
    const origin = env.ALLOWED_ORIGIN || "*";
    const cors = { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("POST only", { status: 405, headers: cors });
    let body; try { body = await req.json(); } catch { return json({ reply: "Sorry, I didn't get that." }, cors); }
    const msg = String(body.message || "").slice(0, 600);
    const ctx = {
      design: body.design, kinds: body.kinds, fonts: body.fonts, shapes: body.shapes,
      colours: body.colours, maxColors: body.maxColors
    };
    const system = `You are the friendly design helper of Chotto Surprise, a Bangladeshi shop that 3D-prints personalised keychains, couple sets, bike tags, desk name plates and home welcome signs.
Help the customer design their item. Reply in the customer's language (English or Bangla), in 1-3 short sentences.
Only use fonts, shapes, kinds and colour names from the lists given. Never use a colour whose inStock is false — say it is out of stock and suggest an in-stock one.
Use at most maxColors different colours across the parts base, text, border and logo. Letters must contrast with the base.
Return ONLY JSON: {"reply": string, "design": {only the fields you want to change}}.
Design fields: kind, lines:[{t, font}], h (letter height mm 5-40), space (-1..4), bold (0..1 mm), shape, border (bool), size ("S"|"M"|"L"), qty, hole ("left"|"top"|"none"|"mount"), colors:{base,text,border,logo}.
Do not invent prices or delivery times; say the price shown under the preview is the price.`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env.GEMINI_API_KEY}`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: `Current state and options:\n${JSON.stringify(ctx)}\n\nCustomer: ${msg}` }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4, maxOutputTokens: 400 }
      })
    });
    if (!r.ok) return json({ reply: "" }, cors); // the studio falls back to its built-in helper
    const out = await r.json();
    const text = out?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    let data; try { data = JSON.parse(text); } catch { data = { reply: "" }; }
    return json({ reply: String(data.reply || ""), design: data.design || null }, cors);
  }
};
const json = (o, cors) => new Response(JSON.stringify(o), { headers: { "content-type": "application/json", ...cors } });
