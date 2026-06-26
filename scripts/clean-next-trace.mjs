import { rmSync } from "node:fs";
import { join } from "node:path";

try {
  rmSync(join(process.cwd(), ".next", "trace"), { force: true });
} catch {
  // Arquivo bloqueado por outro processo — ignore e deixe o next dev tentar.
}
