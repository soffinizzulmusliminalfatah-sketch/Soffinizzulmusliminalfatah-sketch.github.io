// Vercel Serverless Function: securely uploads allowlisted portfolio images to GitHub.
const OWNER = process.env.GITHUB_OWNER || "Soffinizulmusliminalfatah-sketch";
const REPO = process.env.GITHUB_REPO || "Soffinizulmusliminalfatah-sketch.github.io";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const UPLOAD_DIR = (process.env.GITHUB_UPLOAD_DIR || "assets/images").replace(/^\/+|\/+$/g, "");
const MAX_FILE_BYTES = 2.8 * 1024 * 1024;

const ALLOWED_FILES = new Set([
  "selamet1.jpg","selamet2.jpg","selamet3.jpg","selamet4.jpg",
  "sumbing1.jpg","sumbing2.jpg","sumbing3.jpg","sumbing4.jpg",
  "sindoro1.jpg","sindoro2.jpg","sindoro3.jpg","sindoro4.jpg",
  "trailrun1.jpg","trailrun2.jpg","trailrun3.jpg","trailrun4.jpg",
  "run1.jpg","run2.jpg","run3.jpg","run4.jpg",
  "silat1.jpg","silat2.jpg","silat3.jpg","silat4.jpg",
  "futsal1.jpg","futsal2.jpg","futsal3.jpg","futsal4.jpg",
  "tenismeja1.jpg","tenismeja2.jpg","tenismeja3.jpg","tenismeja4.jpg",
  "catur1.jpg","catur2.jpg","catur3.jpg","catur4.jpg",
  "project-handeffects.jpg","project-website-portofolio.jpg","project-customerdata.jpg","project-liriknegoroangin.jpg",
  "desain-pdh-ipm-laweyan.jpg","desain-poster-hari-besar.jpg","desain-poster-iklan-konser.jpg",
  "video-recap-musyawarah-cabang.jpg","video-recap-tirakatan-gg-kurma-4.jpg","video-tugas-pancasila.jpg",
  "foto_soffin.jpg","tt1.jpeg","tt2.jpeg","tt3.jpeg","ig1.jpeg","Foto_Latar.jpeg"
]);

function send(res, status, body) {
  res.status(status).json(body);
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Upload-Password");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return send(res, 405, { error: "Gunakan metode POST." });

  const token = process.env.GITHUB_TOKEN;
  const uploadPassword = process.env.UPLOAD_PASSWORD;
  if (!token || !uploadPassword) {
    return send(res, 500, { error: "Konfigurasi GITHUB_TOKEN atau UPLOAD_PASSWORD belum diatur di Vercel." });
  }

  const suppliedPassword = req.headers["x-upload-password"];
  if (!suppliedPassword || suppliedPassword !== uploadPassword) {
    return send(res, 401, { error: "Password upload salah." });
  }

  const body = req.body && typeof req.body === "object"
    ? req.body
    : (typeof req.body === "string" ? JSON.parse(req.body) : {});

  const filename = body.filename;
  const contentBase64 = body.contentBase64;

  if (typeof filename !== "string" || !ALLOWED_FILES.has(filename)) {
    return send(res, 400, { error: "Nama file tidak termasuk daftar foto portofolio." });
  }
  if (typeof contentBase64 !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(contentBase64)) {
    return send(res, 400, { error: "Data foto tidak valid." });
  }

  const fileBuffer = Buffer.from(contentBase64, "base64");
  if (!fileBuffer.length || fileBuffer.length > MAX_FILE_BYTES) {
    return send(res, 413, { error: "Ukuran foto setelah kompresi harus maksimal 2,8 MB." });
  }

  // The browser converts all selected images to JPEG before sending.
  if (fileBuffer[0] !== 0xff || fileBuffer[1] !== 0xd8 || fileBuffer[fileBuffer.length - 2] !== 0xff || fileBuffer[fileBuffer.length - 1] !== 0xd9) {
    return send(res, 400, { error: "File yang dikirim bukan JPEG yang valid." });
  }

  const path = [UPLOAD_DIR, filename].filter(Boolean).join("/");
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(REPO)}/contents/${encodedPath}`;
  const headers = {
    "Accept": "application/vnd.github+json",
    "Authorization": `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-photo-uploader"
  };

  try {
    // Get existing SHA when replacing an existing image.
    let sha;
    const current = await fetch(`${apiUrl}?ref=${encodeURIComponent(BRANCH)}`, { headers });
    if (current.ok) {
      const currentData = await current.json();
      sha = currentData.sha;
    } else if (current.status !== 404) {
      const detail = await current.text();
      return send(res, current.status, { error: `GitHub gagal memeriksa file: ${detail.slice(0, 300)}` });
    }

    const payload = {
      message: `Upload foto portofolio: ${filename}`,
      content: fileBuffer.toString("base64"),
      branch: BRANCH
    };
    if (sha) payload.sha = sha;

    const saved = await fetch(apiUrl, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await saved.json().catch(() => ({}));
    if (!saved.ok) {
      return send(res, saved.status, {
        error: result.message || "GitHub menolak penyimpanan file. Periksa token, branch, dan izin Contents: Read and write."
      });
    }

    return send(res, 200, {
      success: true,
      filename,
      path,
      url: result.content && result.content.html_url
    });
  } catch (error) {
    return send(res, 500, { error: "Tidak dapat menghubungi GitHub: " + error.message });
  }
};
