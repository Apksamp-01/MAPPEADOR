export type ObjectCategory =
  | "Construções"
  | "Muros e paredes"
  | "Portões"
  | "Casas"
  | "Prédios"
  | "Bases Staff"
  | "Bases policiais"
  | "Objetos policiais"
  | "Delegacias"
  | "Hospitais"
  | "Objetos de hospital"
  | "Casas modernas"
  | "Mansões"
  | "Garagens"
  | "Oficinas"
  | "Lojas"
  | "Shoppings"
  | "Favelas"
  | "Condomínios"
  | "Praças"
  | "Decorações"
  | "Mobiliários"
  | "Árvores e vegetação"
  | "Iluminação"
  | "Veículos e estruturas"
  | "Objetos industriais"
  | "Objetos de garagem"
  | "Roleplay"
  | "Exclusivos"
  | "Modelos personalizados";

export type Vec3 = { x: number; y: number; z: number };

export type MapObject = {
  uid: string;
  modelId: number;
  name: string;
  category: ObjectCategory;
  position: Vec3;
  rotation: Vec3;
  scale: number;
  color: string;
  groupId?: string;
  favorite?: boolean;
};

export type LibraryItem = Omit<MapObject, "uid" | "position" | "rotation" | "groupId" | "favorite"> & {
  description: string;
  footprint: { width: number; depth: number; height: number };
  previewUri?: string;
  previewStatus?: "available" | "unavailable";
  source?: "catalog" | "custom" | "gta3.img";
  assetName?: string;
  assetOffset?: number;
  assetSize?: number;
  hasPairedTexture?: boolean;
  rendererStatus?: "available" | "renderer-not-installed" | "unsupported";
  displayId?: string;
  canInsert?: boolean;
};

export type MapperProject = {
  id: string;
  name: string;
  objects: MapObject[];
  favoriteIds: number[];
  useDynamicObjects: boolean;
  worldOrigin?: Vec3;
  worldLocation?: string;
  updatedAt: string;
};

export const CATEGORY_COLORS: Record<ObjectCategory, string> = {
  "Construções": "#8fb7ff",
  "Muros e paredes": "#98a6b3",
  "Portões": "#62d7ff",
  "Casas": "#bf9cff",
  "Prédios": "#8298ff",
  "Bases Staff": "#c7ff3d",
  "Bases policiais": "#62d7ff",
  "Objetos policiais": "#62d7ff",
  Delegacias: "#7ca8ff",
  Hospitais: "#ff7a9b",
  "Objetos de hospital": "#ff7a9b",
  "Casas modernas": "#b891ff",
  Mansões: "#e9b65c",
  Garagens: "#7de3bb",
  Oficinas: "#ff9966",
  Lojas: "#ff7bd4",
  Shoppings: "#b879ff",
  Favelas: "#f5cf65",
  Condomínios: "#78c4ff",
  Praças: "#73e09d",
  Decorações: "#e9eeff",
  Mobiliários: "#d7b38b",
  "Árvores e vegetação": "#73e09d",
  "Iluminação": "#f5cf65",
  "Veículos e estruturas": "#ff9966",
  "Objetos industriais": "#ff9966",
  "Objetos de garagem": "#7de3bb",
  Roleplay: "#62e4d2",
  Exclusivos: "#f7f1a2",
  "Modelos personalizados": "#d68cff",
};

export const CATEGORIES: ObjectCategory[] = [
  "Construções",
  "Muros e paredes",
  "Portões",
  "Casas",
  "Prédios",
  "Bases Staff",
  "Bases policiais",
  "Objetos policiais",
  "Delegacias",
  "Hospitais",
  "Objetos de hospital",
  "Casas modernas",
  "Mansões",
  "Garagens",
  "Oficinas",
  "Lojas",
  "Shoppings",
  "Favelas",
  "Condomínios",
  "Praças",
  "Decorações",
  "Mobiliários",
  "Árvores e vegetação",
  "Iluminação",
  "Veículos e estruturas",
  "Objetos industriais",
  "Objetos de garagem",
  "Roleplay",
  "Exclusivos",
  "Modelos personalizados",
];

export const LIBRARY: LibraryItem[] = [
  { modelId: 19377, name: "Módulo Staff Alpha", category: "Bases Staff", description: "Bloco principal modular para base administrativa.", footprint: { width: 14, depth: 10, height: 7 }, scale: 1, color: CATEGORY_COLORS["Bases Staff"] },
  { modelId: 19378, name: "Muro Staff Neon", category: "Bases Staff", description: "Muro com leitura limpa para perímetros.", footprint: { width: 12, depth: 1, height: 3 }, scale: 1, color: CATEGORY_COLORS["Bases Staff"] },
  { modelId: 19425, name: "Portão Blindado RP", category: "Bases policiais", description: "Portão de entrada com presença institucional.", footprint: { width: 5, depth: 1, height: 5 }, scale: 1, color: CATEGORY_COLORS["Bases policiais"] },
  { modelId: 19379, name: "Delegacia Compacta", category: "Delegacias", description: "Fachada funcional para distritos urbanos.", footprint: { width: 15, depth: 12, height: 8 }, scale: 1, color: CATEGORY_COLORS.Delegacias },
  { modelId: 19380, name: "Recepção Hospitalar", category: "Hospitais", description: "Recepção modular para interiores.", footprint: { width: 10, depth: 6, height: 4 }, scale: 1, color: CATEGORY_COLORS.Hospitais },
  { modelId: 19510, name: "Casa Prisma", category: "Casas modernas", description: "Casa moderna com volumes limpos.", footprint: { width: 12, depth: 10, height: 7 }, scale: 1, color: CATEGORY_COLORS["Casas modernas"] },
  { modelId: 19511, name: "Mansão Vista", category: "Mansões", description: "Volume premium para projetos comerciais.", footprint: { width: 20, depth: 16, height: 10 }, scale: 1, color: CATEGORY_COLORS.Mansões },
  { modelId: 19820, name: "Garagem 06 Vagas", category: "Garagens", description: "Garagem com layout pronto para veículos.", footprint: { width: 16, depth: 11, height: 4 }, scale: 1, color: CATEGORY_COLORS.Garagens },
  { modelId: 19821, name: "Oficina Mecânica", category: "Oficinas", description: "Oficina de roleplay com área de serviço.", footprint: { width: 14, depth: 12, height: 6 }, scale: 1, color: CATEGORY_COLORS.Oficinas },
  { modelId: 19611, name: "Loja de Conveniência", category: "Lojas", description: "Ponto comercial compacto.", footprint: { width: 8, depth: 6, height: 4 }, scale: 1, color: CATEGORY_COLORS.Lojas },
  { modelId: 19612, name: "Galeria Central", category: "Shoppings", description: "Hall comercial para cenas de circulação.", footprint: { width: 22, depth: 18, height: 8 }, scale: 1, color: CATEGORY_COLORS.Shoppings },
  { modelId: 19540, name: "Barraco Modular", category: "Favelas", description: "Módulo urbano para composição de comunidade.", footprint: { width: 7, depth: 6, height: 5 }, scale: 1, color: CATEGORY_COLORS.Favelas },
  { modelId: 19541, name: "Condomínio Skyline", category: "Condomínios", description: "Bloco residencial para bairros planejados.", footprint: { width: 18, depth: 14, height: 12 }, scale: 1, color: CATEGORY_COLORS.Condomínios },
  { modelId: 19700, name: "Praça Neon", category: "Praças", description: "Composição aberta com ponto focal.", footprint: { width: 18, depth: 18, height: 2 }, scale: 1, color: CATEGORY_COLORS.Praças },
  { modelId: 19701, name: "Poste Vetor", category: "Decorações", description: "Iluminação decorativa de leitura forte.", footprint: { width: 2, depth: 2, height: 8 }, scale: 1, color: CATEGORY_COLORS.Decorações },
  { modelId: 17000, name: "Balcão Executivo", category: "Mobiliários", description: "Mobiliário para recepções e escritórios.", footprint: { width: 4, depth: 2, height: 2 }, scale: 1, color: CATEGORY_COLORS.Mobiliários },
  { modelId: 17001, name: "Terminal de Atendimento", category: "Roleplay", description: "Objeto de interação para cenas de serviço.", footprint: { width: 2, depth: 2, height: 2 }, scale: 1, color: CATEGORY_COLORS.Roleplay },
  { modelId: 19999, name: "Portal MX Exclusivo", category: "Exclusivos", description: "Peça de assinatura para mapas premium.", footprint: { width: 6, depth: 2, height: 8 }, scale: 1, color: CATEGORY_COLORS.Exclusivos },
];

export const makeUid = (prefix = "obj") => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function createObject(item: LibraryItem, index = 0): MapObject {
  const offset = index * 3;
  return {
    uid: makeUid(),
    modelId: item.modelId,
    name: item.name,
    category: item.category,
    position: { x: offset, y: offset * 0.4, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: item.scale,
    color: item.color,
  };
}

export function createDefaultProject(): MapperProject {
  const sample = [
    createObject(LIBRARY[0], 0),
    createObject(LIBRARY[1], 1),
    createObject(LIBRARY[13], 2),
  ];
  sample[0].position = { x: -8, y: -4, z: 0 };
  sample[1].position = { x: 10, y: -4, z: 0 };
  sample[2].position = { x: 2, y: 8, z: 0 };
  return {
    id: `project-${Date.now()}`,
    name: "Base Staff — primeiro layout",
    objects: sample,
    favoriteIds: [19377, 19999],
    useDynamicObjects: true,
    worldOrigin: { x: 0, y: 0, z: 0 },
    worldLocation: "Origem local",
    updatedAt: new Date().toISOString(),
  };
}

export function projectPoint(position: Vec3) {
  return {
    x: 400 + (position.x - position.y) * 3.5,
    y: 255 + (position.x + position.y) * 1.25 - position.z * 3.2,
  };
}

export function formatPawnNumber(value: number) {
  const normalized = Number.isFinite(value) ? value : 0;
  return normalized.toFixed(4).replace(/0+$/, "").replace(/\.$/, ".0");
}

export function pawnFunction(useDynamicObjects: boolean) {
  return useDynamicObjects ? "CreateDynamicObject" : "CreateObject";
}

function pawnComment(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "Sem categoria";
}

export function exportPawn(project: MapperProject) {
  const fn = pawnFunction(project.useDynamicObjects);
  const origin = project.worldOrigin ?? { x: 0, y: 0, z: 0 };
  const header = [
    "// MAPPER X PRO — exportação SA-MP",
    `// Projeto: ${project.name}`,
    `// Local: ${project.worldLocation ?? "Origem local"}`,
    `// Objetos: ${project.objects.length}`,
    `// Gerado em: ${new Date().toISOString()}`,
    "",
  ];
  const sections: string[] = [];
  const categories = CATEGORIES.filter((category) => project.objects.some((object) => object.category === category));
  for (const category of categories) {
    sections.push(`// ===== ${pawnComment(category).toUpperCase()} =====`);
    project.objects
      .filter((object) => object.category === category)
      .forEach((object) => {
        const { x, y, z } = object.position;
        const { x: rx, y: ry, z: rz } = object.rotation;
        sections.push(
          `${fn}(${object.modelId}, ${formatPawnNumber(x + origin.x)}, ${formatPawnNumber(y + origin.y)}, ${formatPawnNumber(z + origin.z)}, ${formatPawnNumber(rx)}, ${formatPawnNumber(ry)}, ${formatPawnNumber(rz)}); // ${pawnComment(object.name)}`,
        );
      });
    sections.push("");
  }
  return [...header, ...sections].join("\n").trimEnd() + "\n";
}

export function objectsFromKit(items: Array<{ item: LibraryItem; position: Vec3; rotation?: Vec3 }>) {
  return items.map(({ item, position, rotation }) => ({
    ...createObject(item),
    position,
    rotation: rotation ?? { x: 0, y: 0, z: 0 },
  }));
}
