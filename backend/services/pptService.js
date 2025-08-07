import dotenv from "dotenv";
import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import FormData from "form-data";

dotenv.config();

const ASPOSE_API_BASE = "https://api.aspose.cloud/v3.0";

async function getAsposeToken() {
  const res = await fetch("https://api.aspose.cloud/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.ASPOSE_CLIENT_ID,
      client_secret: process.env.ASPOSE_CLIENT_SECRET,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to get Aspose token: ${errText}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function pptToHtmlDirect(localPptPath) {
  const token = await getAsposeToken();

  // Build form data with local file
  const form = new FormData();
  form.append("file", fs.createReadStream(localPptPath));

  // Call direct conversion endpoint
  const res = await fetch(`${ASPOSE_API_BASE}/slides/convert/html`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) throw new Error(`Aspose conversion failed: ${await res.text()}`);

  // Save HTML output
  const htmlBuffer = await res.buffer();
  const htmlFileName =
    path.basename(localPptPath).replace(/\.pptx$/i, "") + ".html";
  const htmlPath = path.join("uploads", htmlFileName);
  fs.writeFileSync(htmlPath, htmlBuffer);

  return htmlPath;
}