import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import {
  activeCase,
  company,
  evidence,
  links,
  suspects,
} from "../../frontend/src/features/cases/case-001/game.ts";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Supabase backend credentials are not configured.");

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const assetsRoot = fileURLToPath(
  new URL("../../frontend/public/assets/pixel/", import.meta.url),
);
const bucket = "case-assets";
const caseId = activeCase.id;
const caseSlug = "case-001";

async function collectImages(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectImages(fullPath);
      return entry.isFile() && /\.(png|jpe?g|webp|gif|svg)$/i.test(entry.name)
        ? [fullPath]
        : [];
    }),
  );
  return nested.flat();
}

const { error: bucketError } = await supabase.storage.createBucket(bucket, {
  public: true,
  fileSizeLimit: "10MB",
});
if (bucketError && !/already exists/i.test(bucketError.message)) throw bucketError;

const files = await collectImages(assetsRoot);
const assetRows: Array<{
  case_id: string;
  storage_path: string;
  public_url: string;
  content_type: string;
  byte_size: number;
}> = [];
const assetUrls: Record<string, string> = {};

for (let offset = 0; offset < files.length; offset += 4) {
  const batch = files.slice(offset, offset + 4);
  await Promise.all(
    batch.map(async (filePath) => {
      const relativePath = path.relative(assetsRoot, filePath).split(path.sep).join("/");
      const storagePath = `${caseSlug}/${relativePath}`;
      const bytes = await readFile(filePath);
      const contentType = path.extname(filePath).toLowerCase() === ".svg"
        ? "image/svg+xml"
        : path.extname(filePath).toLowerCase() === ".webp"
          ? "image/webp"
          : path.extname(filePath).toLowerCase() === ".jpg" || path.extname(filePath).toLowerCase() === ".jpeg"
            ? "image/jpeg"
            : "image/png";
      const { error } = await supabase.storage.from(bucket).upload(storagePath, bytes, {
        contentType,
        cacheControl: "31536000",
        upsert: true,
      });
      if (error) throw error;
      const publicUrl = supabase.storage.from(bucket).getPublicUrl(storagePath).data.publicUrl;
      const localPath = `/assets/pixel/${relativePath}`;
      assetUrls[localPath] = publicUrl;
      assetRows.push({
        case_id: caseId,
        storage_path: storagePath,
        public_url: publicUrl,
        content_type: contentType,
        byte_size: bytes.byteLength,
      });
    }),
  );
  console.log(`Uploaded ${Math.min(offset + batch.length, files.length)}/${files.length} game images.`);
}

const content = {
  company,
  listing: activeCase,
  evidence,
  suspects,
  links,
  assets: assetUrls,
};

const { error: caseError } = await supabase
  .from("cases")
  .update({ content, updated_at: new Date().toISOString() })
  .eq("id", caseId);
if (caseError) throw caseError;

for (let offset = 0; offset < assetRows.length; offset += 200) {
  const { error } = await supabase
    .from("case_assets")
    .upsert(assetRows.slice(offset, offset + 200), { onConflict: "storage_path" });
  if (error) throw error;
}

console.log(`Published case ${caseSlug}: ${files.length} images and ${evidence.length} evidence records.`);
