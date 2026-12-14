export const config = {
  regions: ["sin1"], // Mengunci server fungsi di Singapura
};

export default async function handler(req, res) {
  const targetPath = req.url.replace(/^\/api\/proxy/, "");
  const targetUrl = `https://api-demo.bybit.com${targetPath}`;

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
