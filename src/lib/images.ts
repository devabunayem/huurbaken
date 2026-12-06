import fs from "node:fs";
import path from "node:path";

/**
 * Returns the public URL path if the file exists under `public/`, otherwise undefined.
 * Prevents 404 network errors when placeholder assets are not yet supplied.
 */
export function resolvePublicAsset(publicPath: string): string | undefined {
  const relativePath = publicPath.replace(/^\/+/, "");
  const fullPath = path.join(process.cwd(), "public", relativePath);
  return fs.existsSync(fullPath) ? publicPath : undefined;
}
