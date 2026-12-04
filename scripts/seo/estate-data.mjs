// estate.data v1 envelope helpers (mirrors KP/kp_ecom scripts/lib/estate-data.mjs).
// Every persisted history file uses the envelope — loaders validate kind + ver.
import fs from 'node:fs';

export function atomicWrite(path, data) {
  const tmp = path + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(tmp, path);
}

export function loadEither(primaryPath, fallbackPath, kind) {
  for (const p of [primaryPath, fallbackPath]) {
    try {
      const d = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (d.fmt === 'estate.data' && d.kind === kind) return d;
    } catch { /* missing/corrupt: start empty (loud log by caller) */ }
  }
  return null;
}
