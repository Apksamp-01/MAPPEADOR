import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G, Line, Polygon, Rect, Text as SvgText } from "react-native-svg";

import { SAN_ANDREAS_LOCATIONS, worldToSanAndreasMap, type SanAndreasLocation } from "@/lib/mapper/saMap";

const LAND = "#17364a";
const LAND_LIGHT = "#204c54";

type Props = { currentLocation?: string; onConfirm: (location: SanAndreasLocation) => void; onCancel: () => void };

export function SanAndreasMapPanel({ currentLocation, onConfirm, onCancel }: Props) {
  const initial = useMemo(() => SAN_ANDREAS_LOCATIONS.find((location) => location.name === currentLocation) ?? SAN_ANDREAS_LOCATIONS[0], [currentLocation]);
  const [selected, setSelected] = useState(initial);
  const selectedPoint = worldToSanAndreasMap(selected.origin);

  return <View style={styles.panel}><View style={styles.header}><View><Text style={styles.eyebrow}>WORLD SELECTOR / SAN ANDREAS</Text><Text style={styles.title}>Escolha onde mapear</Text><Text style={styles.subtitle}>Toque em uma região do mundo para definir a origem dos objetos e da exportação Pawn.</Text></View><Pressable onPress={onCancel} style={styles.close}><Ionicons name="arrow-back" size={16} color="#a9bdc9" /><Text style={styles.closeText}>VOLTAR AO EDITOR</Text></Pressable></View><View style={styles.mapStage}><Svg width="100%" height="100%" viewBox="0 0 800 460" preserveAspectRatio="xMidYMid meet"><Rect x="0" y="0" width="800" height="460" fill="#08141f" /><G opacity={0.32}>{Array.from({ length: 10 }, (_, index) => <Line key={`lat-${index}`} x1="0" y1={index * 50} x2="800" y2={index * 50} stroke="#294456" strokeWidth="1" />)}{Array.from({ length: 17 }, (_, index) => <Line key={`lon-${index}`} x1={index * 50} y1="0" x2={index * 50} y2="460" stroke="#294456" strokeWidth="1" />)}</G><Polygon points="116,322 145,270 159,199 207,152 277,128 336,143 382,188 427,199 472,251 464,321 414,367 325,391 230,384 156,359" fill={LAND} stroke="#62d7ff" strokeWidth="2" /><Polygon points="137,196 155,142 197,106 252,111 279,144 246,180 193,199" fill={LAND_LIGHT} stroke="#62d7ff" strokeWidth="2" /><Polygon points="469,205 517,167 595,155 665,187 704,243 682,308 618,335 542,312 501,269" fill={LAND_LIGHT} stroke="#c7ff3d" strokeWidth="2" /><Polygon points="292,126 335,94 429,94 475,134 451,181 384,188 331,164" fill="#1b4051" stroke="#b891ff" strokeWidth="2" /><SvgText x="215" y="280" fill="#9bc5cf" fontSize="17" fontWeight="700">LOS SANTOS</SvgText><SvgText x="163" y="150" fill="#9bc5cf" fontSize="15" fontWeight="700">SAN FIERRO</SvgText><SvgText x="566" y="242" fill="#d1ec92" fontSize="15" fontWeight="700">LAS VENTURAS</SvgText><SvgText x="350" y="133" fill="#cbbaff" fontSize="12" fontWeight="700">BONE COUNTY</SvgText><SvgText x="20" y="34" fill="#607987" fontSize="10" fontWeight="700">NORTH ↑</SvgText><SvgText x="630" y="438" fill="#466a79" fontSize="9">WORLD MAP · COORDENADAS SA-MP</SvgText><Circle cx={selectedPoint.x} cy={selectedPoint.y} r="15" fill="#c7ff3d" opacity="0.18" /><Circle cx={selectedPoint.x} cy={selectedPoint.y} r="6" fill="#c7ff3d" stroke="#08100d" strokeWidth="2" /></Svg>{SAN_ANDREAS_LOCATIONS.map((location) => { const point = worldToSanAndreasMap(location.origin); const active = location.id === selected.id; return <Pressable key={location.id} onPress={() => setSelected(location)} style={[styles.marker, { left: `${(point.x / 800) * 100}%`, top: `${(point.y / 460) * 100}%` }]}><View style={[styles.markerDot, active && styles.markerDotActive]}><View style={styles.markerCore} /></View><Text numberOfLines={1} style={[styles.markerLabel, active && styles.markerLabelActive]}>{location.name}</Text></Pressable>; })}</View><View style={styles.bottom}><View style={styles.selectedCard}><View style={styles.selectedIcon}><Ionicons name="location" size={19} color="#c7ff3d" /></View><View style={{ flex: 1 }}><Text style={styles.selectedEyebrow}>LOCAL DE MAPEAMENTO</Text><Text style={styles.selectedTitle}>{selected.name}</Text><Text style={styles.selectedNote}>{selected.note} · {selected.region}</Text><Text style={styles.coords}>X {selected.origin.x.toFixed(1)} · Y {selected.origin.y.toFixed(1)} · Z {selected.origin.z.toFixed(1)}</Text></View></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.locationList}>{SAN_ANDREAS_LOCATIONS.map((location) => <Pressable key={location.id} onPress={() => setSelected(location)} style={[styles.locationChip, selected.id === location.id && styles.locationChipActive]}><Text style={[styles.locationChipText, selected.id === location.id && styles.locationChipTextActive]}>{location.name}</Text></Pressable>)}</ScrollView><Pressable onPress={() => onConfirm(selected)} style={styles.confirm}><Ionicons name="checkmark-circle-outline" size={17} color="#08100d" /><Text style={styles.confirmText}>USAR {selected.name.toUpperCase()} COMO ORIGEM</Text></Pressable></View></View>;
}

const styles = StyleSheet.create({
  panel: { flex: 1, minHeight: 0, borderRadius: 18, backgroundColor: "#101923", borderWidth: 1, borderColor: "#1c2b39", overflow: "hidden" },
  header: { padding: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  eyebrow: { color: "#6d8495", fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: "#eef5fa", fontSize: 21, fontWeight: "900", marginTop: 4 },
  subtitle: { color: "#7e97a5", fontSize: 10, marginTop: 5 },
  close: { height: 32, paddingHorizontal: 10, borderRadius: 8, backgroundColor: "#172630", borderWidth: 1, borderColor: "#2b4654", flexDirection: "row", alignItems: "center", gap: 5 },
  closeText: { color: "#a9bdc9", fontSize: 8, fontWeight: "900" },
  mapStage: { flex: 1, minHeight: 260, marginHorizontal: 16, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "#234150", position: "relative" },
  marker: { position: "absolute", width: 115, marginLeft: -12, marginTop: -10, alignItems: "center", zIndex: 4 },
  markerDot: { width: 20, height: 20, borderRadius: 20, backgroundColor: "#0c1822", borderWidth: 1, borderColor: "#7899a8", alignItems: "center", justifyContent: "center" },
  markerDotActive: { borderColor: "#c7ff3d", backgroundColor: "#283c1f", transform: [{ scale: 1.2 }] },
  markerCore: { width: 6, height: 6, borderRadius: 6, backgroundColor: "#62d7ff" },
  markerLabel: { color: "#8da8b3", fontSize: 8, fontWeight: "900", textAlign: "center", marginTop: 3, textShadowColor: "#08141f", textShadowRadius: 3 },
  markerLabelActive: { color: "#c7ff3d" },
  bottom: { padding: 14, gap: 10 },
  selectedCard: { minHeight: 54, borderRadius: 11, backgroundColor: "#162530", borderWidth: 1, borderColor: "#35505b", padding: 9, flexDirection: "row", alignItems: "center", gap: 9 },
  selectedIcon: { width: 36, height: 36, borderRadius: 9, backgroundColor: "#1d3422", alignItems: "center", justifyContent: "center" },
  selectedEyebrow: { color: "#6d8495", fontSize: 7, fontWeight: "900", letterSpacing: 1 },
  selectedTitle: { color: "#eef5fa", fontSize: 13, fontWeight: "900", marginTop: 2 },
  selectedNote: { color: "#8aa1ad", fontSize: 8, marginTop: 2 },
  coords: { color: "#c7ff3d", fontFamily: "monospace", fontSize: 8, marginTop: 4 },
  locationList: { gap: 6 },
  locationChip: { paddingHorizontal: 9, height: 27, borderRadius: 7, backgroundColor: "#172630", borderWidth: 1, borderColor: "#243b4b", justifyContent: "center" },
  locationChipActive: { backgroundColor: "#283c1f", borderColor: "#58753a" },
  locationChipText: { color: "#79909d", fontSize: 8, fontWeight: "900" },
  locationChipTextActive: { color: "#c7ff3d" },
  confirm: { height: 38, alignSelf: "flex-end", paddingHorizontal: 14, borderRadius: 9, backgroundColor: "#c7ff3d", flexDirection: "row", alignItems: "center", gap: 6 },
  confirmText: { color: "#08100d", fontSize: 9, fontWeight: "900", letterSpacing: 0.4 },
});
