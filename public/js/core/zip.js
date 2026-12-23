// A small uncompressed ZIP writer, so exports need no third-party code.
const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k += 1) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (data) => (data.reduce((c, b) => table[(c ^ b) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;

export function zip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const header = (size, fields) => {
    const view = new DataView(new ArrayBuffer(size));
    for (const [at, value, width] of fields) width === 4 ? view.setUint32(at, value, true) : view.setUint16(at, value, true);
    return new Uint8Array(view.buffer);
  };
  for (const [name, content] of Object.entries(files)) {
    const n = enc.encode(name);
    const d = content instanceof Uint8Array ? content : enc.encode(content);
    const sum = crc(d);
    const local = header(30, [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [12, 0x21, 2], [14, sum, 4], [18, d.length, 4], [22, d.length, 4], [26, n.length, 2]]);
    central.push(header(46, [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [14, 0x21, 2], [16, sum, 4], [20, d.length, 4], [24, d.length, 4], [28, n.length, 2], [42, offset, 4]]), n);
    parts.push(local, n, d);
    offset += local.length + n.length + d.length;
  }
  const size = central.reduce((s, p) => s + p.length, 0);
  const count = Object.keys(files).length;
  return new Blob([...parts, ...central, header(22, [[0, 0x06054b50, 4], [8, count, 2], [10, count, 2], [12, size, 4], [16, offset, 4]])], { type: "application/zip" });
}
