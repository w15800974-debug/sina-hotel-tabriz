import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const IMAGES = [
  "hero-hotel.jpg",
  "lobby.jpg",
  "restaurant.jpg",
  "room-single.jpg",
  "room-double.jpg",
  "room-twin.jpg",
  "room-triple.jpg",
  "tabriz-city.jpg",
];

const RAW_BASE =
  process.env.HOTEL_IMAGES_BASE_URL ||
  "https://raw.githubusercontent.com/w15800974-debug/sina-hotel-tabriz/main/public/images";

const targetDir = path.join(process.cwd(), "public", "images");
mkdirSync(targetDir, { recursive: true });

for (const name of IMAGES) {
  const dest = path.join(targetDir, name);
  if (existsSync(dest)) continue;
  const url = `${RAW_BASE}/${name}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(dest, buf);
  console.log(`Fetched ${name} (${buf.length} bytes)`);
}
