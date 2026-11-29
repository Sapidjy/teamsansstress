import sharp from "sharp";

const SRC = "public/logo_tss.png";
const BG = { r: 255, g: 255, b: 255, alpha: 1 };

// scale = ki pati nan ikòn nan logo a okipe (rès la se maj blan)
async function make(size: number, out: string, scale: number) {
  const inner = Math.round(size * scale);
  const logo = await sharp(SRC)
    .resize(inner, inner, { fit: "contain", background: BG })
    .png()
    .toBuffer();

  await sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toFile(out);

  console.log("OK", out);
}

async function main() {
  await make(512, "app/icon.png", 0.92);                  // favicon onglè a
  await make(180, "app/apple-icon.png", 0.92);            // iPhone
  await make(192, "public/icon-192.png", 0.92);           // Android
  await make(512, "public/icon-512.png", 0.92);           // Android
  await make(512, "public/icon-maskable-512.png", 0.7);   // Android (fòm won)
}

main();