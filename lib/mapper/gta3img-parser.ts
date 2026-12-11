const SECTOR_SIZE = 2048;
const DIRECTORY_ENTRY_SIZE = 32;

function readAscii(bytes: Uint8Array, start: number, length: number) {
  return Array.from(bytes.subarray(start, start + length), (value) => String.fromCharCode(value)).join("");
}

function readUint32LE(bytes: Uint8Array, offset: number) {
  return (bytes[offset] ?? 0) | ((bytes[offset + 1] ?? 0) << 8) | ((bytes[offset + 2] ?? 0) << 16) | ((bytes[offset + 3] ?? 0) << 24 >>> 0);
}

function cleanName(bytes: Uint8Array, start: number, length: number) {
  return readAscii(bytes, start, length).replace(/\0.*$/, "").trim();
}

export function parseImgDirectoryBuffer(bytes: Uint8Array, fileSize: number) {
  if (bytes.length % DIRECTORY_ENTRY_SIZE !== 0) throw new Error("Arquivo corrompido: diretório IMG incompleto.");
  const entries: Array<{ name: string; offset: number; size: number }> = [];
  for (let offset = 0; offset < bytes.length; offset += DIRECTORY_ENTRY_SIZE) {
    const entry = bytes.subarray(offset, offset + DIRECTORY_ENTRY_SIZE);
    const sectorOffset = readUint32LE(entry, 0);
    const sectorSize = readUint32LE(entry, 4);
    const name = cleanName(entry, 8, 24);
    if (!name || sectorSize === 0) continue;
    const absoluteOffset = sectorOffset * SECTOR_SIZE;
    const byteSize = sectorSize * SECTOR_SIZE;
    if (absoluteOffset + byteSize > fileSize) throw new Error(`Arquivo corrompido: entrada ${name} aponta para fora do arquivo.`);
    entries.push({ name, offset: absoluteOffset, size: byteSize });
  }
  return entries;
}
