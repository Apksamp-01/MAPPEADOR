import { File } from "expo-file-system";

export { parseImgDirectoryBuffer } from "./gta3img-parser";

const SECTOR_SIZE = 2048;
const DIRECTORY_ENTRY_SIZE = 32;
const MAGIC_VER1 = "VER1";
const MAGIC_VER2 = "VER2";

export type Gta3ImgFormat = "VER1" | "VER2";
export type Gta3AssetKind = "dff" | "txd" | "col" | "ifp" | "other";

export type Gta3ImgEntry = {
  name: string;
  extension: string;
  kind: Gta3AssetKind;
  offset: number;
  size: number;
  modelId?: number;
  pairedTextureName?: string;
  hasPairedTexture: boolean;
  renderStatus: "dff-found" | "texture-found" | "unrenderable";
};

export type Gta3ImgCatalog = {
  uri: string;
  displayName: string;
  format: Gta3ImgFormat;
  fileSize: number;
  entries: Gta3ImgEntry[];
  dffCount: number;
  txdCount: number;
  identifiedIdCount: number;
  unsupportedCount: number;
  importedAt: string;
};

export type Gta3ImgProgress = {
  phase: "opening" | "reading-directory" | "indexing" | "complete";
  progress: number;
  message: string;
};

function readAscii(bytes: Uint8Array, start: number, length: number) {
  return Array.from(bytes.subarray(start, start + length), (value) => String.fromCharCode(value)).join("");
}

function readUint32LE(bytes: Uint8Array, offset: number) {
  return (bytes[offset] ?? 0) | ((bytes[offset + 1] ?? 0) << 8) | ((bytes[offset + 2] ?? 0) << 16) | ((bytes[offset + 3] ?? 0) << 24 >>> 0);
}

function cleanName(bytes: Uint8Array, start: number, length: number) {
  return readAscii(bytes, start, length).replace(/\0.*$/, "").trim();
}

function extensionOf(name: string) {
  const match = /\.([a-z0-9]+)$/i.exec(name);
  return match?.[1]?.toLowerCase() ?? "";
}

function basenameOf(name: string) {
  return name.replace(/\.[^.]+$/, "").toLowerCase();
}

function kindOf(extension: string): Gta3AssetKind {
  if (extension === "dff") return "dff";
  if (extension === "txd") return "txd";
  if (extension === "col") return "col";
  if (extension === "ifp") return "ifp";
  return "other";
}

function numericId(name: string) {
  const base = basenameOf(name);
  if (!/^\d+$/.test(base)) return undefined;
  const value = Number(base);
  return Number.isSafeInteger(value) ? value : undefined;
}

async function readChunk(handle: ReturnType<File["open"]>, length: number) {
  return handle.readBytes(length);
}

export async function inspectGta3Img(fileUri: string, displayName: string, onProgress?: (progress: Gta3ImgProgress) => void): Promise<Gta3ImgCatalog> {
  const file = new File(fileUri);
  if (!file.exists) throw new Error("O arquivo gta3.img não está acessível. Selecione-o novamente.");
  if (file.size < 8) throw new Error("Arquivo incompatível: o gta3.img está vazio ou truncado.");

  onProgress?.({ phase: "opening", progress: 0.02, message: "Abrindo o arquivo IMG…" });
  const handle = file.open();
  try {
    const header = await readChunk(handle, 8);
    const magic = readAscii(header, 0, 4);
    if (magic !== MAGIC_VER1 && magic !== MAGIC_VER2) throw new Error(`Formato incompatível: cabeçalho ${JSON.stringify(magic)} não é VER1/VER2.`);
    const format = magic as Gta3ImgFormat;
    const entryCount = readUint32LE(header, 4);
    if (!Number.isInteger(entryCount) || entryCount <= 0 || entryCount > 2_000_000) throw new Error("Arquivo corrompido: quantidade de entradas IMG inválida.");
    const directoryBytes = entryCount * DIRECTORY_ENTRY_SIZE;
    if (8 + directoryBytes > file.size) throw new Error("Arquivo corrompido: diretório IMG ultrapassa o tamanho do arquivo.");

    onProgress?.({ phase: "reading-directory", progress: 0.05, message: `Lendo diretório IMG (${entryCount.toLocaleString("pt-BR")} entradas)…` });
    const rawEntries: Array<{ name: string; offset: number; size: number }> = [];
    let read = 0;
    while (read < directoryBytes) {
      const length = Math.min(SECTOR_SIZE * 8, directoryBytes - read);
      const chunk = await readChunk(handle, length);
      if (chunk.length !== length) throw new Error("Arquivo corrompido: leitura incompleta do diretório IMG.");
      for (let offset = 0; offset < chunk.length; offset += DIRECTORY_ENTRY_SIZE) {
        const entry = chunk.subarray(offset, offset + DIRECTORY_ENTRY_SIZE);
        const sectorOffset = readUint32LE(entry, 0);
        const sectorSize = readUint32LE(entry, 4);
        const name = cleanName(entry, 8, 24);
        if (!name || sectorSize === 0) continue;
        const absoluteOffset = sectorOffset * SECTOR_SIZE;
        const byteSize = sectorSize * SECTOR_SIZE;
        if (absoluteOffset < 0 || absoluteOffset + byteSize > file.size) throw new Error(`Arquivo corrompido: entrada ${name} aponta para fora do arquivo.`);
        rawEntries.push({ name, offset: absoluteOffset, size: byteSize });
      }
      read += length;
      onProgress?.({ phase: "reading-directory", progress: 0.05 + (read / directoryBytes) * 0.55, message: `Diretório lido: ${Math.min(entryCount, rawEntries.length).toLocaleString("pt-BR")} entradas…` });
    }

    const basenames = new Set(rawEntries.filter((entry) => extensionOf(entry.name) === "txd").map((entry) => basenameOf(entry.name)));
    const entries: Gta3ImgEntry[] = rawEntries.map((entry) => {
      const extension = extensionOf(entry.name);
      const kind = kindOf(extension);
      const base = basenameOf(entry.name);
      const hasPairedTexture = kind === "dff" && basenames.has(base);
      return {
        ...entry,
        extension,
        kind,
        modelId: kind === "dff" ? numericId(entry.name) : undefined,
        pairedTextureName: hasPairedTexture ? `${base}.txd` : undefined,
        hasPairedTexture,
        renderStatus: kind === "dff" ? "dff-found" : kind === "txd" ? "texture-found" : "unrenderable",
      };
    });

    const dffCount = entries.filter((entry) => entry.kind === "dff").length;
    const txdCount = entries.filter((entry) => entry.kind === "txd").length;
    const identifiedIdCount = entries.filter((entry) => entry.kind === "dff" && entry.modelId !== undefined).length;
    const unsupportedCount = entries.filter((entry) => entry.renderStatus === "unrenderable").length;
    onProgress?.({ phase: "indexing", progress: 0.9, message: `Indexando ${dffCount.toLocaleString("pt-BR")} DFF e ${txdCount.toLocaleString("pt-BR")} TXD…` });
    const catalog: Gta3ImgCatalog = { uri: fileUri, displayName, format, fileSize: file.size, entries, dffCount, txdCount, identifiedIdCount, unsupportedCount, importedAt: new Date().toISOString() };
    onProgress?.({ phase: "complete", progress: 1, message: `Importação concluída: ${dffCount.toLocaleString("pt-BR")} DFF encontrados.` });
    return catalog;
  } finally {
    handle.close();
  }
}

export function gta3EntriesToLibrary(catalog: Gta3ImgCatalog) {
  return catalog.entries.filter((entry) => entry.kind === "dff").map((entry, index) => ({
    modelId: entry.modelId ?? -(index + 1),
    name: entry.name.replace(/\.dff$/i, ""),
    category: "Modelos personalizados" as const,
    description: entry.modelId === undefined ? "DFF encontrado no GTA3.IMG · ID não identificado no IMG" : `DFF encontrado no GTA3.IMG${entry.hasPairedTexture ? " · TXD associado" : " · TXD não encontrado"}`,
    footprint: { width: 1, depth: 1, height: 1 },
    scale: 1,
    color: "#62d7ff",
    previewStatus: "unavailable" as const,
    source: "gta3.img" as const,
    assetName: entry.name,
    assetOffset: entry.offset,
    assetSize: entry.size,
    hasPairedTexture: entry.hasPairedTexture,
    rendererStatus: "renderer-not-installed" as const,
    displayId: entry.modelId === undefined ? "ID não identificado no IMG" : `ID ${entry.modelId}`,
    canInsert: entry.modelId !== undefined,
  }));
}
