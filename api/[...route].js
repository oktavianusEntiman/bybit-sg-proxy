export const config = {
  regions: ["sin1"],
};

export default async function handler(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  // Ambil path setelah domain, contoh: /v5/market/time
  const targetPath = urlObj.pathname;
  const queryString = urlObj.search;

  if (targetPath === "/" || targetPath === "") {
    return res
      .status(200)
      .json({ status: "ok", region: "sin1", target: "api-demo.bybit.com" });
  }

  const targetUrl = `https://api-demo.bybit.com${targetPath}${queryString}`;

  const headers = { ...req.headers };
  delete headers.host;
  delete headers["x-forwarded-for"];
  delete headers["x-real-ip"];
  delete headers["x-vercel-id"];
  delete headers["x-vercel-forwarded-for"];

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const bodyData = hasBody
    ? typeof req.body === "string"
      ? req.body
      : JSON.stringify(req.body)
    : undefined;

  const response = await fetch(targetUrl, {
    method: req.method,
    headers,
    body: bodyData,
  });

  const text = await response.text();
  res.status(response.status).send(text);
}
