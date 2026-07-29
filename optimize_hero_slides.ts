import * as fs from "fs";
import * as path from "path";
import sharp from "sharp";

const dbPath = path.join(process.cwd(), "database_store.json");

async function optimizeBase64Image(base64Str: string): Promise<string> {
  if (!base64Str.startsWith("data:image/")) {
    return base64Str;
  }

  const match = base64Str.match(/^data:image\/([a-zA-Z+]+);base64,(.+)$/);
  if (!match) {
    return base64Str;
  }

  const mimeType = match[1];
  const base64Data = match[2];
  const imgBuffer = Buffer.from(base64Data, "base64");

  try {
    console.log(`[Sharp] Compressing image of size ${imgBuffer.length} bytes...`);
    // Resize to max width of 1200px and compress to JPEG quality 70
    const compressedBuffer = await sharp(imgBuffer)
      .resize({ width: 1200, withoutEnlargement: true })
      .jpeg({ quality: 70 })
      .toBuffer();

    console.log(`[Sharp] Optimized size: ${compressedBuffer.length} bytes`);
    return `data:image/jpeg;base64,${compressedBuffer.toString("base64")}`;
  } catch (err) {
    console.error("[Sharp] Error compressing image:", err);
    return base64Str;
  }
}

async function main() {
  if (!fs.existsSync(dbPath)) {
    console.error("database_store.json not found!");
    process.exit(1);
  }

  const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  if (!db.landingData || !db.landingData.hero || !db.landingData.hero.slides) {
    console.log("No hero slides found in database.");
    process.exit(0);
  }

  console.log("Starting optimization of hero slides...");
  const slides = db.landingData.hero.slides;
  
  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    if (slide.image && slide.image.startsWith("data:image/")) {
      console.log(`Optimizing slide ${i}...`);
      const originalLength = slide.image.length;
      slide.image = await optimizeBase64Image(slide.image);
      console.log(`Slide ${i} size changed from ${originalLength} to ${slide.image.length} chars.`);
    }
  }

  // Also check "about" and "aboutUs" sections for base64 images!
  const sections = ["about", "aboutUs", "studentLife", "governance", "admissions", "staff"];
  for (const section of sections) {
    if (db.landingData[section]) {
      const sec = db.landingData[section];
      if (sec.image && sec.image.startsWith("data:image/")) {
        console.log(`Optimizing section '${section}' image...`);
        const originalLength = sec.image.length;
        sec.image = await optimizeBase64Image(sec.image);
        console.log(`Section '${section}' image size changed from ${originalLength} to ${sec.image.length} chars.`);
      }
    }
  }

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
  console.log("Optimization complete! Saved back to database_store.json.");
}

main().catch(console.error);
