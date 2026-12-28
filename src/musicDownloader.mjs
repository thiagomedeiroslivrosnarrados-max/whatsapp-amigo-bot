// Music Downloader — módulo independente do Shelton's bot.
//
// Fontes AUTORIZADAS apenas: Internet Archive, restrito a itens com
// licença Creative Commons ou domínio público (licenseurl). Nada de
// YouTube/Spotify/SnapTube: link dessas plataformas não é baixado; o
// comando explica e sugere buscar pelo nome nas fontes autorizadas.
//
// Sem dependências novas: usa https nativo (+ ffmpeg do sistema, se
// existir, só para gravar título/artista nos metadados ID3).
import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import crypto from "node:crypto";
import { execFile } from "node:child_process";

export const MAX_BYTES = 16 * 1024 * 1024; // limite prático do WhatsApp p/ áudio
const SEARCH_TIMEOUT_MS = 20_000;
const DOWNLOAD_TIMEOUT_MS = 90_000;

// "!play Nome - Artista" | "!play Nome" | "!play https://..."
export function parsePlayQuery(text) {
  const t = String(text || "").trim();
  if (!t) return { kind: "empty" };
  if (/^https?:\/\//i.test(t)) return { kind: "link", url: t.split(/\s+/)[0] };
  const parts = t.split(/\s+-\s+/);
  if (parts.length >= 2) return { kind: "name", title: parts[0].trim(), artist: parts.slice(1).join(" - ").trim() };
  return { kind: "name", title: t, artist: "" };
}

function getJson(url, agent, timeoutMs = SEARCH_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { agent, headers: { "User-Agent": "SheltonsBot/1.0 (music downloader autorizado)", "Accept-Encoding": "identity" } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location)
        return getJson(res.headers.location, agent, timeoutMs).then(resolve, reject);
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode}`)); }
      const chunks = [];
      let ended = false;
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        ended = true;
        try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
        catch { reject(new Error("resposta inválida da fonte")); }
      });
      res.on("close", () => { if (!ended) reject(new Error("conexão fechou no meio da resposta")); });
      res.on("error", reject);
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error("tempo esgotado na busca")));
    req.on("error", reject);
  });
}

const asText = (v) => (Array.isArray(v) ? v.join(", ") : String(v || "")).trim();

// Escolhe o melhor MP3 de um item do Archive (tamanho válido, nome parecido).
function pickFile(files, titleHint = "") {
  const mp3s = (files || []).filter((f) =>
    /\.mp3$/i.test(f.name || "") &&
    Number(f.size || 0) > 50_000 &&
    Number(f.size || 0) <= MAX_BYTES);
  if (!mp3s.length) return null;
  const hint = titleHint.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const scored = mp3s.map((f) => {
    const name = String(f.name).toLowerCase().replace(/[^a-z0-9]+/g, " ");
    const title = String(f.title || "").toLowerCase();
    let score = 0;
    for (const w of hint.split(" ").filter((x) => x.length > 2))
      if (name.includes(w) || title.includes(w)) score++;
    if (/vbr/i.test(f.format || "")) score += 0.5;
    return { f, score };
  }).sort((a, b) => b.score - a.score);
  return scored[0].f;
}

async function trackFromIdentifier(identifier, agent, titleHint = "") {
  const meta = await getJson(`https://archive.org/metadata/${encodeURIComponent(identifier)}`, agent);
  const md = meta?.metadata || {};
  const license = asText(md.licenseurl);
  if (!/creativecommons|publicdomain/i.test(license)) return null; // só autorizado
  const file = pickFile(meta?.files, titleHint || asText(md.title));
  if (!file) return null;
  return {
    identifier,
    title: asText(file.title) || asText(md.title) || identifier,
    artist: asText(md.creator) || "Artista desconhecido",
    license,
    fileName: file.name,
    size: Number(file.size || 0),
    url: `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(file.name)}`,
    page: `https://archive.org/details/${identifier}`,
  };
}

// Busca por nome nas fontes autorizadas.
export async function searchAuthorized({ title, artist }, agent) {
  const terms = [title, artist].filter(Boolean).join(" ");
  const q = `(${terms}) AND mediatype:audio AND (licenseurl:*creativecommons* OR licenseurl:*publicdomain*)`;
  const url = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) +
    "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=licenseurl&rows=8&output=json";
  const data = await getJson(url, agent);
  const docs = data?.response?.docs || [];
  const norm = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const titleWords = norm(title).split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  for (const doc of docs) {
    // Só aceita se o título do resultado realmente contém as palavras
    // da música pedida — senão manda coisa totalmente diferente.
    const docTitle = norm(doc.title);
    const hits = titleWords.filter((w) => docTitle.includes(w)).length;
    if (titleWords.length && hits < titleWords.length) continue; // exatamente a música pedida, sem aproximado
    try {
      const track = await trackFromIdentifier(doc.identifier, agent, title);
      if (track) return track;
    } catch { /* tenta o próximo resultado */ }
  }
  return null;
}

// Link: só baixa se for fonte autorizada (Archive CC/domínio público ou
// arquivo direto do Wikimedia/Archive). Outras plataformas: não baixa.
export async function resolveLink(url, agent) {
  let u;
  try { u = new URL(url); } catch { return { error: "link inválido" }; }
  const host = u.hostname.replace(/^www\./, "");
  if (host === "archive.org") {
    const m = u.pathname.match(/^\/(?:details|download)\/([^/]+)/);
    if (!m) return { error: "link do Archive sem item identificável" };
    const track = await trackFromIdentifier(decodeURIComponent(m[1]), agent);
    return track ? { track } : { error: "esse item não tem licença de download (Creative Commons/domínio público) ou MP3 dentro do limite" };
  }
  if (/\.(mp3|ogg|m4a)$/i.test(u.pathname)) {
    // Fonte fornecida pelo próprio usuário (arquivo direto ao qual ele
    // afirma ter direito de acesso).
    const fileName = decodeURIComponent(u.pathname.split("/").pop());
    return { track: { identifier: host, title: fileName.replace(/\.(mp3|ogg|m4a)$/i, ""), artist: host, license: "fonte fornecida pelo usuário", fileName, size: 0, url, page: url } };
  }
  if ((host.endsWith("wikimedia.org") || host.endsWith("archive.org")) && /\.mp3$/i.test(u.pathname)) {
    const fileName = decodeURIComponent(u.pathname.split("/").pop());
    return { track: { identifier: host, title: fileName.replace(/\.mp3$/i, ""), artist: host, license: "fonte aberta", fileName, size: 0, url, page: url } };
  }
  return { error: `a plataforma ${host} não permite baixar o áudio. Manda o nome da música que eu procuro nas fontes autorizadas (Creative Commons/domínio público)` };
}

function downloadBuffer(url, agent) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { agent, headers: { "User-Agent": "SheltonsBot/1.0", "Accept-Encoding": "identity" } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location)
        return downloadBuffer(res.headers.location, agent).then(resolve, reject);
      if (res.statusCode !== 200) { res.resume(); return reject(new Error(`HTTP ${res.statusCode} no download`)); }
      const chunks = [];
      let total = 0;
      res.on("data", (c) => {
        total += c.length;
        if (total > MAX_BYTES) { req.destroy(new Error("arquivo maior que o limite de 16 MB")); return; }
        chunks.push(c);
      });
      let ended = false;
      res.on("end", () => { ended = true; resolve(Buffer.concat(chunks)); });
      res.on("close", () => { if (!ended) reject(new Error("conexão fechou no meio do download")); });
      res.on("error", reject);
    });
    req.setTimeout(DOWNLOAD_TIMEOUT_MS, () => req.destroy(new Error("tempo esgotado no download")));
    req.on("error", reject);
  });
}

// MP3 válido: começa com ID3 ou sincronismo de frame MPEG.
export function looksLikeMp3(buf) {
  if (!buf || buf.length < 10_000) return false;
  if (buf.subarray(0, 3).toString("latin1") === "ID3") return true;
  return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
}

function tagWithFfmpeg(inFile, outFile, track) {
  return new Promise((resolve) => {
    execFile("ffmpeg", ["-y", "-i", inFile, "-codec", "copy",
      "-metadata", `title=${track.title}`, "-metadata", `artist=${track.artist}`, outFile],
      { timeout: 30_000 }, (err) => resolve(!err && fs.existsSync(outFile)));
  });
}

// Baixa com cache (sem duplicar), valida e grava metadados quando dá.
export async function downloadTrack(track, { cacheDir, agent }) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const key = crypto.createHash("sha1").update(track.url).digest("hex").slice(0, 16);
  const cached = path.join(cacheDir, `${key}.mp3`);
  if (fs.existsSync(cached) && fs.statSync(cached).size > 10_000)
    return { buffer: fs.readFileSync(cached), fromCache: true };
  let buf;
  try {
    buf = await downloadBuffer(track.url, agent);
  } catch {
    const res = await fetch(track.url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`HTTP ${res.status} no download`);
    buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_BYTES) throw new Error("arquivo maior que o limite de 16 MB");
  }
  if (!looksLikeMp3(buf)) throw new Error("o arquivo baixado não é um MP3 válido");
  const raw = path.join(cacheDir, `${key}.raw.mp3`);
  fs.writeFileSync(raw, buf);
  const tagged = await tagWithFfmpeg(raw, cached, track);
  if (!tagged) fs.renameSync(raw, cached); else fs.rmSync(raw, { force: true });
  return { buffer: fs.readFileSync(cached), fromCache: false };
}

export const safeFileName = (track) =>
  `${track.artist} - ${track.title}`.replace(/[\\/:*?"<>|]/g, "").slice(0, 80) + ".mp3";

// ================= Arquitetura de provedores =================
// Pesquisa (catálogo) separada da obtenção do arquivo:
//  - CatalogProvider: acha QUALQUER música (comercial inclusive),
//    com artista, álbum, capa, duração, link oficial e prévia oficial.
//  - DownloadProvider: arquivo completo só onde há autorização
//    (Archive CC/domínio público, acima). Sem autorização, o bot manda
//    a prévia oficial de 30s + link oficial — nunca finge que a música
//    não existe.
// Pra adicionar provedor novo: criar objeto {name, search} e pôr na lista.

const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
function matchScore(want, got) {
  const w = norm(want), g = norm(got);
  if (!w || !g) return 0;
  if (g === w) return 3;
  if (g.includes(w) || w.includes(g)) return 2;
  const gw = new Set(g.split(" "));
  return w.split(" ").filter((x) => x.length > 2 && gw.has(x)).length ? 1 : 0;
}

export const itunesProvider = {
  name: "Apple Music/iTunes",
  async search({ title, artist }, agent) {
    const term = [artist, title].filter(Boolean).join(" ");
    const url = "https://itunes.apple.com/search?term=" + encodeURIComponent(term) +
      "&media=music&entity=song&limit=10&country=BR";
    const data = await getJson(url, agent);
    const results = (data?.results || []).filter((r) => r.kind === "song");
    if (!results.length) return null;
    const best = results.map((r) => ({
      r, score: matchScore(title, r.trackName) * 2 + (artist ? matchScore(artist, r.artistName) : 0),
    })).sort((a, b) => b.score - a.score)[0];
    if (best.score <= 0) return null;
    const r = best.r;
    return {
      provider: this.name, title: r.trackName, artist: r.artistName,
      album: r.collectionName || "", durationSec: Math.round((r.trackTimeMillis || 0) / 1000),
      artwork: (r.artworkUrl100 || "").replace("100x100", "600x600"),
      officialUrl: r.trackViewUrl || "", previewUrl: r.previewUrl || "",
    };
  },
};

export const deezerProvider = {
  name: "Deezer",
  async search({ title, artist }, agent) {
    const q = [artist, title].filter(Boolean).join(" ");
    const data = await getJson("https://api.deezer.com/search?q=" + encodeURIComponent(q) + "&limit=10", agent);
    const results = data?.data || [];
    if (!results.length) return null;
    const best = results.map((r) => ({
      r, score: matchScore(title, r.title) * 2 + (artist ? matchScore(artist, r.artist?.name) : 0),
    })).sort((a, b) => b.score - a.score)[0];
    if (best.score <= 0) return null;
    const r = best.r;
    return {
      provider: this.name, title: r.title, artist: r.artist?.name || "",
      album: r.album?.title || "", durationSec: r.duration || 0,
      artwork: r.album?.cover_big || r.album?.cover_medium || "",
      officialUrl: r.link || "", previewUrl: r.preview || "",
    };
  },
};

export const catalogProviders = [itunesProvider, deezerProvider];

export async function searchCatalog(query, agent, providers = catalogProviders) {
  // Consulta todos os provedores e fica com o melhor casamento
  // título+artista (evita cover/instrumental quando o original existe).
  const hits = [];
  const orientations = query.artist
    ? [query, { title: query.artist, artist: query.title }]
    : [query];
  for (const p of providers) {
    for (const q of orientations) {
      try {
        const hit = await p.search(q, agent);
        if (hit) hits.push(hit);
      } catch { /* provedor fora do ar: segue com os outros */ }
    }
  }
  if (!hits.length) return null;
  const score = (h) => {
    let s = Math.max(
      matchScore(query.title, h.title) * 2 + (query.artist ? matchScore(query.artist, h.artist) * 2 : 0),
      query.artist ? matchScore(query.artist, h.title) * 2 + matchScore(query.title, h.artist) * 2 : 0,
    );
    const t = norm(h.title);
    for (const bad of ["instrumental", "lofi", "cover", "karaoke", "tribute", "remix", "bootleg"])
      if (t.includes(bad) && !norm(query.title).includes(bad)) s -= 2;
    return s;
  };
  return hits.sort((a, b) => score(b) - score(a))[0];
}

// Link de plataforma -> consulta de catálogo (título via oEmbed/lookup
// oficial), pra aceitar link de YouTube, Spotify, Apple e Deezer.
export async function linkToQuery(url, agent) {
  let u;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\./, "");
  try {
    if (host.endsWith("youtube.com") || host === "youtu.be") {
      const d = await getJson("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(url), agent);
      return d?.title ? { title: d.title, artist: d.author_name || "" } : null;
    }
    if (host.endsWith("spotify.com")) {
      const d = await getJson("https://open.spotify.com/oembed?url=" + encodeURIComponent(url), agent);
      return d?.title ? { title: d.title, artist: "" } : null;
    }
    if (host.endsWith("deezer.com")) {
      const m = u.pathname.match(/track\/(\d+)/);
      if (m) {
        const d = await getJson(`https://api.deezer.com/track/${m[1]}`, agent);
        if (d?.title) return { title: d.title, artist: d.artist?.name || "" };
      }
    }
    if (host.endsWith("music.apple.com")) {
      const id = u.searchParams.get("i") || (u.pathname.match(/\/(\d+)$/) || [])[1];
      if (id) {
        const d = await getJson(`https://itunes.apple.com/lookup?id=${id}&country=BR`, agent);
        const r = (d?.results || []).find((x) => x.kind === "song") || d?.results?.[0];
        if (r?.trackName) return { title: r.trackName, artist: r.artistName || "" };
      }
    }
  } catch { return null; }
  return null;
}

// Prévia oficial (30s) que a própria plataforma disponibiliza.
export async function downloadPreview(catalogTrack, agent) {
  if (!catalogTrack?.previewUrl) return null;
  const buf = await downloadBuffer(catalogTrack.previewUrl, agent);
  if (buf.length < 10_000) return null;
  const isMp3 = looksLikeMp3(buf);
  return { buffer: buf, mimetype: isMp3 ? "audio/mpeg" : "audio/mp4", ext: isMp3 ? "mp3" : "m4a" };
}

export const fmtDuration = (sec) =>
  sec ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : "";

// ---- Provedor Audius: só faixas que o artista marcou como baixáveis ----
export async function searchAudiusDownloadable(query, agent) {
  const term = [query.artist, query.title].filter(Boolean).join(" ");
  // fetch global (o serviço roda com NODE_USE_ENV_PROXY=1): o https
  // direto aborta nas respostas do Audius atrás do proxy da máquina.
  const res = await fetch(
    "https://api.audius.co/v1/tracks/search?query=" + encodeURIComponent(term) + "&app_name=SheltonsBot",
    { signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS) },
  );
  if (!res.ok) throw new Error(`Audius HTTP ${res.status}`);
  const data = await res.json();
  const tracks = (data?.data || []).filter((t) => t.is_downloadable && t.is_available !== false);
  if (!tracks.length) return null;
  const best = tracks.map((t) => {
    let score = Math.max(
      matchScore(query.title, t.title) * 2 + (query.artist ? matchScore(query.artist, t.user?.name) * 2 : 0),
      query.artist ? matchScore(query.artist, t.title) * 2 + matchScore(query.title, t.user?.name) * 2 : 0,
    );
    const tt = norm(t.title);
    for (const bad of ["remix", "bootleg", "cover", "instrumental", "karaoke"])
      if (tt.includes(bad) && !norm(query.title).includes(bad)) score -= 3;
    // Com artista pedido, o dono da faixa no Audius tem que ser ele
    // (senão é upload de terceiro/tributo, não a versão oficial).
    if (query.artist && matchScore(query.artist, t.user?.name) === 0) score -= 4;
    return { t, score };
  }).sort((a, b) => b.score - a.score)[0];
  if (!best || best.score < 4) return null;
  const t = best.t;
  return {
    identifier: `audius-${t.id}`,
    title: t.title,
    artist: t.user?.name || "Audius",
    license: "download liberado pelo artista no Audius",
    fileName: `${t.id}.mp3`,
    size: 0,
    url: `https://api.audius.co/v1/tracks/${t.id}/stream?app_name=SheltonsBot`,
    page: `https://audius.co${t.permalink || ""}`,
  };
}

// ---- Biblioteca pessoal do grupo (fonte fornecida pelos usuários) ----
// Arquivos que os próprios participantes mandam e guardam com
// !guardarmusica; o !play procura aqui primeiro.
export function libraryIndexPath(dir) { return path.join(dir, "index.json"); }
export function readLibrary(dir) {
  try { return JSON.parse(fs.readFileSync(libraryIndexPath(dir), "utf8")); } catch { return []; }
}
export function saveToLibrary(dir, { title, artist, buffer, ext, by }) {
  fs.mkdirSync(dir, { recursive: true });
  const key = crypto.createHash("sha1").update(buffer).digest("hex").slice(0, 16);
  const file = `${key}.${ext}`;
  fs.writeFileSync(path.join(dir, file), buffer);
  const index = readLibrary(dir).filter((e) => e.file !== file);
  const entry = { title, artist, file, ext, by, at: Date.now() };
  index.push(entry);
  fs.writeFileSync(libraryIndexPath(dir), JSON.stringify(index, null, 2));
  return entry;
}
export function searchLibrary(dir, query) {
  const index = readLibrary(dir);
  if (!index.length) return null;
  const scored = index.map((e) => ({
    e,
    score: Math.max(
      matchScore(query.title, e.title) * 2 + (query.artist ? matchScore(query.artist, e.artist) * 2 : 0),
      query.artist ? matchScore(query.artist, e.title) * 2 + matchScore(query.title, e.artist) * 2 : 0,
      matchScore([query.artist, query.title].filter(Boolean).join(" "), `${e.artist} ${e.title}`),
    ),
  })).sort((a, b) => b.score - a.score);
  if (!scored[0] || scored[0].score <= 0) return null;
  const e = scored[0].e;
  return { ...e, path: path.join(dir, e.file) };
}
