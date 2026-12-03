// Builds the profile images in assets/: header, project cards and language card.
import { mkdirSync, writeFileSync } from "node:fs";

// Colours match GitHub's dark theme so the images blend into the profile page.
const C = {
  bg: "#0D1117",
  card: "#161B22",
  border: "#30363D",
  blue: "#1F6FEB",
  light: "#58A6FF",
  text: "#E6EDF3",
  muted: "#8B949E",
};
const FONT = "'Segoe UI', Ubuntu, 'Helvetica Neue', Arial, sans-serif";
const user = process.env.USERNAME;
const headers = { Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const wrap = (text, max) => {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > max) { lines.push(line); line = word; }
    else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines;
};
mkdirSync("assets", { recursive: true });

// ---------- Header ----------
writeFileSync("assets/header.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="200" viewBox="0 0 860 200" role="img" aria-label="Hi, I'm Rohan">
  <rect width="860" height="200" rx="16" fill="${C.bg}"/>
  <rect x="40" y="44" width="6" height="112" rx="3" fill="${C.blue}"/>
  <text x="68" y="88" font-family="${FONT}" font-size="40" font-weight="700" fill="${C.text}">Hi, I'm Rohan</text>
  <text x="68" y="122" font-family="${FONT}" font-size="18" fill="${C.light}">Computer Engineering student @ KTH Royal Institute of Technology</text>
  <text x="68" y="150" font-family="${FONT}" font-size="16" fill="${C.muted}">IT Manager at THS International Reception · Web apps · Backends · Games</text>
</svg>
`);

// ---------- Project cards ----------
const projects = [
  {
    file: "project-chatapp.svg",
    title: "Chat App",
    desc: "Real-time chat rooms: create a room, share the link and talk live with everyone in it.",
    tags: ["Node.js", "Express", "Socket.IO", "EJS"],
  },
  {
    file: "project-maze.svg",
    title: "3D Maze Game",
    desc: "A Unity game where you roll a ball through levels, fight enemies and try to reach the final level.",
    tags: ["C#", "Unity"],
  },
];
for (const p of projects) {
  const lines = wrap(p.desc, 46);
  let x = 28;
  const tags = p.tags.map((t) => {
    const w = t.length * 8 + 22;
    const out = `<rect x="${x}" y="150" width="${w}" height="26" rx="13" fill="${C.blue}" fill-opacity="0.12" stroke="${C.blue}" stroke-opacity="0.35"/>
  <text x="${x + w / 2}" y="168" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="600" fill="${C.light}">${esc(t)}</text>`;
    x += w + 8;
    return out;
  }).join("\n  ");
  writeFileSync(`assets/${p.file}`, `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="200" viewBox="0 0 420 200" role="img" aria-label="${esc(p.title)}">
  <rect x="0.5" y="0.5" width="419" height="199" rx="14" fill="${C.card}" stroke="${C.border}"/>
  <text x="28" y="50" font-family="${FONT}" font-size="22" font-weight="700" fill="${C.text}">${esc(p.title)}</text>
  <text x="392" y="50" text-anchor="end" font-family="${FONT}" font-size="20" fill="${C.light}">↗</text>
  ${lines.map((l, i) => `<text x="28" y="${86 + i * 22}" font-family="${FONT}" font-size="15" fill="${C.muted}">${esc(l)}</text>`).join("\n  ")}
  ${tags}
</svg>
`);
}

// ---------- Languages ----------
const repos = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&type=owner`, { headers }).then((r) => r.json());
const totals = {};
for (const repo of repos) {
  if (repo.fork || repo.name === user) continue;
  const langs = await fetch(repo.languages_url, { headers }).then((r) => r.json());
  for (const [lang, bytes] of Object.entries(langs)) totals[lang] = (totals[lang] || 0) + bytes;
}
const shades = [C.blue, C.light, "#388BFD", "#79C0FF", "#1158C7", "#A5D6FF"];
const sum = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
const top = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 6)
  .map(([name, bytes], i) => ({ name, pct: (bytes / sum) * 100, color: shades[i] }));

const rowH = 36;
const H = 100 + top.length * rowH + 10;
const barX = 280;
const barW = 540;
const rows = top.map((l, i) => {
  const y = 100 + i * rowH;
  const fill = Math.max(8, (l.pct / 100) * barW);
  return `
  <circle cx="48" cy="${y}" r="6" fill="${l.color}"/>
  <text x="66" y="${y + 5}" font-family="${FONT}" font-size="15" font-weight="600" fill="${C.text}">${esc(l.name)}</text>
  <text x="${barX - 20}" y="${y + 5}" text-anchor="end" font-family="${FONT}" font-size="14" font-weight="600" fill="${C.muted}">${l.pct.toFixed(1)}%</text>
  <rect x="${barX}" y="${y - 5}" width="${barW}" height="10" rx="5" fill="${C.card}"/>
  <rect x="${barX}" y="${y - 5}" width="${fill.toFixed(1)}" height="10" rx="5" fill="${l.color}"/>`;
}).join("");

writeFileSync("assets/languages.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="${H}" viewBox="0 0 860 ${H}" role="img" aria-label="Most used languages">
  <rect width="860" height="${H}" rx="16" fill="${C.bg}"/>
  <text x="40" y="50" font-family="${FONT}" font-size="24" font-weight="700" fill="${C.text}">Most Used Languages</text>
  <text x="40" y="74" font-family="${FONT}" font-size="14" fill="${C.muted}">Measured across my public repositories</text>${rows}
</svg>
`);
console.log("Built cards:", top.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(", "));
