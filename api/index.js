export const config = {
  regions: ["sin1"], // Mengunci server di Singapura
};

export default async function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const targetPath = urlObj.pathname;
  const queryString = urlObj.search;

  // Healthcheck saat membuka root URL (/)
  if (targetPath === "/" || targetPath === "") {
    return res.status(200).json({
      status: "ok",
      region: "sin1",
      target: "api-demo.bybit.com",
    });
  }

  const targetUrl = `https://api-demo.bybit.com${targetPath}${queryString}`;

  // Teruskan header autentikasi Bybit (X-BAPI-*) dan bersihkan header internal Vercel/US
  const headers = {};
  for (const [key, value] of Object.entries(req.headers)) {
    const k = key.toLowerCase();
    if (
      k === "host" ||
      k.startsWith("x-forwarded") ||
      k.startsWith("x-real-ip") ||
      k.startsWith("x-vercel")
    ) {
      continue;
    }
    headers[key] = value;
  }
  headers["host"] = "api-demo.bybit.com";

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const bodyData = hasBody
    ? typeof req.body === "string"
      ? req.body
      : JSON.stringify(req.body)
    : undefined;

  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: bodyData,
    });

    const text = await response.text();
    res.setHeader(
      "Content-Type",
      response.headers.get("content-type") || "application/json",
    );
    return res.status(response.status).send(text);
  } catch (err) {
    return res.status(502).json({
      retCode: -1,
      retMsg: `Proxy fetch error: ${err.message}`,
    });
  }
}
