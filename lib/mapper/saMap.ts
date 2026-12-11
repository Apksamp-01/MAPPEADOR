import type { Vec3 } from "./model";

export type SanAndreasLocation = {
  id: string;
  name: string;
  region: "Los Santos" | "San Fierro" | "Las Venturas" | "Countryside";
  origin: Vec3;
  note: string;
};

export const SAN_ANDREAS_LOCATIONS: SanAndreasLocation[] = [
  { id: "los-santos", name: "Los Santos", region: "Los Santos", origin: { x: 2490, y: -1680, z: 20 }, note: "Centro urbano e bairros do sul" },
  { id: "grove-street", name: "Grove Street", region: "Los Santos", origin: { x: 2495, y: -1665, z: 13 }, note: "Ganton · ponto de partida clássico" },
  { id: "san-fierro", name: "San Fierro", region: "San Fierro", origin: { x: -1980, y: 135, z: 20 }, note: "Cidade portuária e colinas" },
  { id: "doherty", name: "Doherty", region: "San Fierro", origin: { x: -2020, y: 178, z: 27 }, note: "Zona industrial de San Fierro" },
  { id: "las-venturas", name: "Las Venturas", region: "Las Venturas", origin: { x: 1680, y: 1440, z: 10 }, note: "Cassinos e deserto" },
  { id: "the-strip", name: "The Strip", region: "Las Venturas", origin: { x: 2020, y: 1008, z: 10 }, note: "Corredor dos cassinos" },
  { id: "mount-chiliad", name: "Mount Chiliad", region: "Countryside", origin: { x: -2320, y: -1620, z: 480 }, note: "Montanha e trilhas" },
  { id: "palomino-creek", name: "Palomino Creek", region: "Countryside", origin: { x: 2260, y: 45, z: 26 }, note: "Cidade costeira do leste" },
  { id: "angel-pine", name: "Angel Pine", region: "Countryside", origin: { x: -2160, y: -2260, z: 30 }, note: "Vila ao sul do interior" },
  { id: "fort-carson", name: "Fort Carson", region: "Countryside", origin: { x: -360, y: 2220, z: 42 }, note: "Base militar no deserto" },
];

export const DEFAULT_SAN_ANDREAS_LOCATION = SAN_ANDREAS_LOCATIONS[0];

export function worldToSanAndreasMap(origin: Vec3) {
  return {
    x: 32 + ((origin.x + 3000) / 6000) * 736,
    y: 24 + ((3000 - origin.y) / 6000) * 412,
  };
}
