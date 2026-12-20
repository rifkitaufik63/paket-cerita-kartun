// Paket Cerita Kartun — verifikasi kode akses + prompt terkunci, hanya di server.
// Kode akses TIDAK ada di file ini: atur environment variable ACCESS_CODE di Vercel
// (Settings -> Environment Variables), lalu redeploy. Pakai kode BARU, jangan kode lama
// yang pernah tampil di halaman statis.
const crypto = require("crypto");

const LABEL = {
  "size:dewasa": "dewasa",
  "size:remaja": "remaja",
  "size:anak": "anak",
  "head:kotak": "kotak",
  "head:bulat": "bulat",
  "head:lonjong": "lonjong",
  "posture:kurus": "kurus",
  "posture:sedang": "sedang",
  "posture:gemuk": "gemuk",
  "height:pendek": "pendek",
  "height:sedang": "sedang",
  "height:jangkung": "jangkung",
  "hair:pendek": "pendek rapi",
  "hair:poni": "poni anak",
  "hair:belah": "belah samping",
  "hair:cepol": "cepol",
  "hair:ikat": "ikat panjang",
  "hair:ikal": "ikal panjang",
  "hair:kepang": "kepang",
  "hair:mohawk": "mohawk",
  "hair:lansia": "lansia",
  "hair:botak": "botak",
  "hair:hijab": "hijab",
  "hair:peci": "peci",
  "hair:petugas": "topi petugas",
  "hijabModel:biasa": "biasa",
  "hijabModel:pashmina": "pashmina",
  "hijabModel:instan": "instan",
  "hat:tanpa": "tanpa",
  "hat:caping": "caping",
  "hat:topi": "topi",
  "hat:kupluk": "kupluk",
  "hat:blangkon": "blangkon",
  "hat:helm": "helm",
  "hat:bando": "bando",
  "eyes:biasa": "biasa",
  "eyes:bulat": "bulat",
  "eyes:sipit": "sipit",
  "eyes:besar": "besar",
  "eyes:titik": "titik",
  "nose:tanpa": "tanpa",
  "nose:kecil": "kecil",
  "nose:bulat": "bulat",
  "nose:mancung": "mancung",
  "shirt:polos": "polos",
  "shirt:kaus": "kaus",
  "shirt:kemeja": "kemeja",
  "shirt:kancing": "kancing",
  "shirt:garis": "kaus garis",
  "shirt:hoodie": "hoodie",
  "shirt:jaket": "jaket",
  "shirt:berdasi": "kemeja berdasi",
  "shirt:jas": "jas",
  "shirt:rompi": "rompi",
  "shirt:batik": "batik",
  "shirt:koko": "baju koko",
  "shirt:kebaya": "kebaya",
  "shirt:celemek": "celemek",
  "shirt:seragamSD": "seragam sd",
  "shirt:seragamPetugas": "seragam petugas",
  "shirt:daster": "daster motif",
  "shirt:lurik": "lurik",
  "bottom:panjang": "celana panjang",
  "bottom:pendek": "celana pendek",
  "bottom:rok": "rok",
  "shoes:sepatu": "sepatu",
  "shoes:sandal": "sandal",
  "shoes:boots": "boots",
  "expression:netral": "netral",
  "expression:senyum": "senyum",
  "expression:gembira": "gembira",
  "expression:sedih": "sedih",
  "expression:kaget": "kaget",
  "expression:curiga": "curiga",
  "expression:mikir": "mikir",
  "expression:cemas": "cemas",
  "expression:serius": "serius",
  "expression:tenang": "tenang",
  "expression:ngantuk": "ngantuk",
  "expression:lelah": "lelah",
  "expression:menangis": "menangis",
  "pose:berdiri": "berdiri",
  "pose:melambai": "melambai",
  "pose:meraih": "meraih",
  "pose:hp": "pegang hp",
  "pose:telepon": "menelepon",
  "pose:jam": "lihat jam",
  "pose:tas": "bawa tas",
  "pose:mendorong": "mendorong",
  "pose:duduk": "duduk",
  "pose:makan": "makan",
  "pose:berjalan": "berjalan",
  "pose:buka": "buka tangan",
  "pose:belakang": "tampak belakang"
};

function L(key, val) { return LABEL[key + ":" + val] || val; }

function describe(c){
  var parts=[];
  parts.push("ukuran "+L("size",c.size)+", kepala "+L("head",c.head)+", postur "+L("posture",c.posture)+", tinggi "+L("height",c.height));
  parts.push("kulit "+c.skin);
  if(c.hair==="botak")parts.push("botak");
  else if(c.hair==="hijab")parts.push("hijab model "+L("hijabModel",c.hijabModel)+" warna "+c.hairColor);
  else parts.push("rambut "+L("hair",c.hair)+" warna "+c.hairColor);
  if(c.hat!=="tanpa")parts.push("memakai "+L("hat",c.hat)+" warna "+c.hatColor);
  parts.push("mata "+L("eyes",c.eyes));
  if(c.nose!=="tanpa")parts.push("hidung "+L("nose",c.nose));
  if(c.lip)parts.push("bibir "+c.lip);
  if(c.mustache)parts.push("kumis "+c.mustache);
  if(c.beard)parts.push("jenggot "+c.beard);
  [["glasses","kacamata"],["lashes","bulu mata lentik"],["thickBrows","alis tebal"],["mole","tahi lalat di pipi"],["freckles","bintik pipi"],["wrinkles","kerut halus"],["blush","rona pipi"],["headset","headset"]].forEach(function(t){
    if(c[t[0]])parts.push(t[1]);
  });
  parts.push("baju "+L("shirt",c.shirt)+" warna "+c.shirtColor+" dengan aksen "+c.shirtColor2);
  parts.push(L("bottom",c.bottom)+" warna "+c.pantsColor);
  if(c.sarong)parts.push("sarung warna "+c.sarong);
  parts.push(L("shoes",c.shoes)+" warna "+c.shoesColor);
  [["necklace","kalung"],["earrings","anting"],["scarf","syal"],["bag","tas selempang"],["mask","masker"]].forEach(function(t){
    if(c[t[0]])parts.push(t[1]+" warna "+c[t[0]]);
  });
  return parts.join(", ");
}

function charPrompt(characters) {
  const lines = characters.map(function (c, i) {
    return (i + 1) + ". " + c.name + " — " + describe(c) + ".";
  }).join("\n");
  return "TOKOH (jangan diubah antar adegan, sama persis di tiap episode):\n" + lines
    + "\nGaya gambar: kartun 3D low-poly kampung Indonesia — tokoh chibi kepala besar badan kecil dengan garis tepi tebal cokelat tua, rumah atap genting merah, pohon faceted, tanah lapang hangat warna senja, bayangan lembut di bawah tokoh. "
    + "Ekspresi yang dipakai bergantian: netral, senyum, gembira, sedih, kaget, curiga, mikir, cemas, serius, tenang, ngantuk, lelah, menangis. "
    + "Pose: berdiri, melambai, meraih, pegang HP, menelepon, lihat jam, bawa tas, mendorong, duduk, makan, berjalan, buka tangan, tampak belakang.";
}

function fullPrompt(body, characters) {
  return "Buatkan video cerita kartun bersuara dari ide ini:\n\"" + body.idea + "\"\n\n"
    + charPrompt(characters) + "\n\n"
    + "POLA CERITA: " + body.pattern + ".\n"
    + "FORMAT: " + body.format + ".\n"
    + "LATAR UTAMA: " + body.place + " (versi siang, senja, dan malam bila perlu; beri label nama barang bila lucu).\n"
    + "SUARA: " + body.voice + ".\n\n"
    + "ATURAN ADEGAN & ANIMASI:\n"
    + "- Detik pertama langsung konflik atau pertanyaan yang bikin penasaran, jangan pembuka lambat.\n"
    + "- Satu adegan satu aksi jelas; tokoh benar-benar bergerak (berjalan, melambai, meraih), bukan foto diam digeser.\n"
    + "- Satu tokoh besar di tengah layar per adegan; ganti adegan dengan potongan tegas (cut) ke tokoh lain, ke benda penting (mangkuk, pintu, foto), lalu adegan lebar di penutup. Kamera kebanyakan diam dengan dorong masuk pelan; zoom kilat hanya di momen kaget atau twist.\n"
    + "- Judul pertanyaan kecil di kiri atas sepanjang video, kata kuncinya kuning. Beri label PETUNJUK 1, 2, 3 di kanan atas saat petunjuk muncul; adegan kenangan dibuat sepia.\n"
    + "- Subtitel cuma 2-3 kata sekali tampil di bawah tengah, huruf putih tebal bertepi hitam, kata yang sedang diucapkan menyala kuning mengikuti suara.\n"
    + "- Musik latar pelan dan mengecil otomatis saat narator bicara.\n"
    + "- Efek suara per detik: langkah kaki, pintu, suasana pasar/kampung, momen kaget dan haru.\n"
    + "- Akhiri dengan twist atau kalimat penutup yang mengundang komentar, lalu ajakan halus untuk episode berikutnya.\n\n"
    + "Kirim hasilnya sebagai: (1) naskah per adegan dengan timing detik, (2) prompt gambar/animasi tiap adegan, (3) daftar efek suara dan musik per detik, (4) caption + 5 hashtag untuk unggahan.";
}

function normalizeCode(v) {
  return String(v == null ? "" : v).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function codeMatches(input, expected) {
  const a = crypto.createHash("sha256").update(normalizeCode(input)).digest();
  const b = crypto.createHash("sha256").update(normalizeCode(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

// Batas percobaan sederhana per IP (memori instance serverless; bukan pengganti
// rate-limit platform, tapi memperlambat tebak-tebakan kode).
const attempts = new Map();
function tooManyAttempts(ip) {
  const now = Date.now();
  const rec = attempts.get(ip) || { count: 0, resetAt: now + 10 * 60 * 1000 };
  if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + 10 * 60 * 1000; }
  rec.count += 1;
  attempts.set(ip, rec);
  return rec.count > 30;
}

const CHAR_FIELDS = ["name","size","head","posture","height","skin","hair","hijabModel","hairColor",
  "hat","hatColor","eyes","nose","lip","mustache","beard","shirt","shirtColor","shirtColor2",
  "bottom","pantsColor","sarong","shoes","shoesColor","necklace","earrings","scarf","bag","mask"];
const CHAR_FLAGS = ["glasses","lashes","thickBrows","mole","freckles","wrinkles","blush","headset"];

function sanitizeCharacters(input) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 5) return null;
  return input.map(function (raw) {
    const c = {};
    const src = raw && typeof raw === "object" ? raw : {};
    CHAR_FIELDS.forEach(function (f) {
      c[f] = typeof src[f] === "string" ? src[f].slice(0, 60) : "";
    });
    if (!c.name) c.name = "Tokoh";
    CHAR_FLAGS.forEach(function (f) { c[f] = !!src[f]; });
    return c;
  });
}

function cleanText(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Metode tidak didukung" });
  }
  const expected = process.env.ACCESS_CODE;
  if (!expected || !normalizeCode(expected)) {
    return res.status(500).json({ ok: false, error: "Kode akses belum diatur di server" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== "object") {
    return res.status(400).json({ ok: false, error: "Permintaan tidak valid" });
  }
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  if (tooManyAttempts(ip)) {
    return res.status(429).json({ ok: false, error: "Terlalu banyak percobaan, tunggu sebentar ya" });
  }
  if (!codeMatches(body.code, expected)) {
    return res.status(401).json({ ok: false, error: "Kode aksesnya belum cocok, cek lagi ya" });
  }
  if (body.action === "verify") {
    return res.status(200).json({ ok: true });
  }
  const characters = sanitizeCharacters(body.characters);
  const clean = {
    idea: cleanText(body.idea, 500),
    pattern: cleanText(body.pattern, 200),
    format: cleanText(body.format, 200),
    place: cleanText(body.place, 200),
    voice: cleanText(body.voice, 300)
  };
  if (!characters || !clean.idea || !clean.pattern || !clean.format || !clean.place || !clean.voice) {
    return res.status(400).json({ ok: false, error: "Isi ide cerita dan tokohnya dulu ya" });
  }
  return res.status(200).json({
    ok: true,
    charPrompt: charPrompt(characters),
    prompt: fullPrompt(clean, characters)
  });
};
