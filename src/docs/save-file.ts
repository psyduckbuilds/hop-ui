// Saving files from the docs page. Inside a Claude artifact the page must go
// through the `downloads` capability; anywhere else a plain link works.

type Saver = { save: (r: { filename: string; data: Blob }) => Promise<unknown> };
type ClaudeWindow = Window & { claude?: { use?: (name: string) => Promise<unknown> } };

let saver: Promise<Saver | null> | null = null;

function getSaver(): Promise<Saver | null> {
  if (!saver) {
    const use = (window as ClaudeWindow).claude?.use;
    saver = use ? (use("downloads") as Promise<Saver | null>).catch(() => null) : Promise.resolve(null);
  }
  return saver;
}

/** True when this page can offer files: a normal browser tab, or an artifact with downloads granted. */
export async function canSave() {
  const inArtifact = !!(window as ClaudeWindow).claude?.use;
  return inArtifact ? !!(await getSaver()) : true;
}

export async function saveFile(filename: string, data: Blob) {
  const s = await getSaver();
  if (s) {
    try {
      await s.save({ filename, data });
    } catch {
      /* declined or unavailable: nothing to do */
    }
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data);
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- a tiny zip writer (stored, no compression: MP3s don't shrink) ----------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(d: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = CRC_TABLE[(c ^ d[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export async function zip(files: { name: string; data: Blob }[]) {
  const enc = new TextEncoder();
  const parts: BlobPart[] = [];
  const central: BlobPart[] = [];
  let offset = 0;
  let size = 0;
  for (const f of files) {
    const data = new Uint8Array(await f.data.arrayBuffer());
    const name = enc.encode(f.name);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(local.buffer, name as BlobPart, data as BlobPart);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true);
    c.setUint32(24, data.length, true);
    c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true);
    central.push(c.buffer, name as BlobPart);
    size += 46 + name.length;
    offset += 30 + name.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: "application/zip" });
}
