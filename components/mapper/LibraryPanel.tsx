import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { FlatList, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { CATEGORIES, LIBRARY, type LibraryItem, type ObjectCategory } from "@/lib/mapper/model";

type LibraryPanelProps = { favoriteIds: number[]; onAdd: (item: LibraryItem) => void; onToggleFavorite: (modelId: number) => void };
type ShelfMode = "catalog" | "favorites" | "recent";

function PreviewTile({ item, large = false }: { item: LibraryItem; large?: boolean }) {
  if (item.previewUri && item.previewStatus === "available") return <Image source={{ uri: item.previewUri }} style={large ? styles.previewImageLarge : styles.previewImage} resizeMode="cover" />;
  return <View style={[styles.previewUnavailable, large && styles.previewUnavailableLarge]}><View style={styles.previewGrid} /><View style={styles.previewIcon}><Ionicons name="cube-outline" size={large ? 35 : 22} color="#607886" /></View><Text style={styles.previewUnavailableTitle}>SEM PRÉVIA VALIDADA</Text><Text style={styles.previewUnavailableCopy}>asset 3D não instalado</Text></View>;
}

function PreviewModal({ item, onClose, onAdd }: { item: LibraryItem | null; onClose: () => void; onAdd: (item: LibraryItem) => void }) {
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  if (!item) return null;
  return <Modal visible transparent animationType="fade" onRequestClose={onClose}><View style={styles.modalBackdrop}><View style={styles.modalCard}><View style={styles.modalHeader}><View><Text style={styles.modalEyebrow}>BIBLIOTECA 3D / VIEWER</Text><Text style={styles.modalTitle}>{item.name}</Text></View><Pressable onPress={onClose} style={styles.closeButton}><Ionicons name="close" size={20} color="#a9bdc9" /></Pressable></View><View style={styles.viewerStage}><View style={[styles.viewerShape, { transform: [{ rotate: `${rotation}deg` }, { scale: zoom }] }]}><View style={styles.viewerShapeTop} /><View style={styles.viewerShapeLeft} /><View style={styles.viewerShapeRight} /></View><View style={styles.viewerNotice}><Ionicons name="information-circle-outline" size={15} color="#f5cf65" /><Text style={styles.viewerNoticeText}>Pré-visualização indisponível: este item ainda não possui um render correspondente ao modelo real.</Text></View></View><View style={styles.viewerControls}><Pressable onPress={() => setRotation((value) => value - 30)} style={styles.viewerControl}><Ionicons name="refresh-outline" size={15} color="#c7ff3d" /><Text style={styles.viewerControlText}>GIRAR</Text></Pressable><Pressable onPress={() => setZoom((value) => Math.max(0.65, value - 0.15))} style={styles.viewerControl}><Ionicons name="remove" size={15} color="#a9bdc9" /><Text style={styles.viewerControlText}>ZOOM −</Text></Pressable><Pressable onPress={() => setZoom((value) => Math.min(1.6, value + 0.15))} style={styles.viewerControl}><Ionicons name="add" size={15} color="#a9bdc9" /><Text style={styles.viewerControlText}>ZOOM +</Text></Pressable><Text style={styles.rotationReadout}>{rotation}°</Text></View><View style={styles.modalInfo}><View><Text style={styles.infoLabel}>MODEL ID</Text><Text style={styles.infoValue}>{item.modelId}</Text></View><View><Text style={styles.infoLabel}>CATEGORIA</Text><Text style={styles.infoValue}>{item.category}</Text></View><View><Text style={styles.infoLabel}>TAMANHO APROX.</Text><Text style={styles.infoValue}>{item.footprint.width} × {item.footprint.depth} × {item.footprint.height} m</Text></View></View><View style={styles.modalActions}><Pressable onPress={onClose} style={styles.secondaryAction}><Text style={styles.secondaryActionText}>FECHAR</Text></Pressable><Pressable onPress={() => { onAdd(item); onClose(); }} style={styles.primaryAction}><Ionicons name="add-circle-outline" size={16} color="#08100d" /><Text style={styles.primaryActionText}>ADICIONAR AO MAPA</Text></Pressable></View></View></View></Modal>;
}

function ImportAssetModal({ visible, onClose, onImport }: { visible: boolean; onClose: () => void; onImport: (raw: string) => string | null }) {
  const [manifest, setManifest] = useState('{\n  "modelId": 30000,\n  "name": "Meu modelo customizado",\n  "category": "Modelos personalizados",\n  "description": "Asset importado pelo mapper",\n  "footprint": { "width": 4, "depth": 4, "height": 4 },\n  "previewUri": ""\n}');
  const [error, setError] = useState("");
  const submit = () => {
    const message = onImport(manifest);
    if (message) setError(message);
    else { setError(""); onClose(); }
  };
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><View style={styles.modalBackdrop}><View style={styles.importCard}><View style={styles.modalHeader}><View><Text style={styles.modalEyebrow}>ASSET PIPELINE / OFFLINE</Text><Text style={styles.modalTitle}>Importar asset personalizado</Text></View><Pressable onPress={onClose} style={styles.closeButton}><Ionicons name="close" size={20} color="#a9bdc9" /></Pressable></View><Text style={styles.importCopy}>Cole um manifesto JSON com ID, nome, categoria e dimensões. O arquivo 3D e a miniatura só serão marcados como disponíveis quando você fornecer um `previewUri` real.</Text><TextInput value={manifest} onChangeText={setManifest} multiline autoCapitalize="none" autoCorrect={false} style={styles.manifestInput} textAlignVertical="top" /><Text style={styles.importHint}>Compatível com um objeto ou uma lista de objetos. A miniatura não é inventada.</Text>{error ? <Text style={styles.importError}>{error}</Text> : null}<View style={styles.modalActions}><Pressable onPress={onClose} style={styles.secondaryAction}><Text style={styles.secondaryActionText}>CANCELAR</Text></Pressable><Pressable onPress={submit} style={styles.primaryAction}><Ionicons name="download-outline" size={15} color="#08100d" /><Text style={styles.primaryActionText}>INSTALAR NA BIBLIOTECA</Text></Pressable></View></View></View></Modal>;
}

export function LibraryPanel({ favoriteIds, onAdd, onToggleFavorite }: LibraryPanelProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"Todas" | ObjectCategory>("Todas");
  const [mode, setMode] = useState<ShelfMode>("catalog");
  const [sortBy, setSortBy] = useState<"name" | "id">("name");
  const [recentIds, setRecentIds] = useState<number[]>([]);
  const [previewItem, setPreviewItem] = useState<LibraryItem | null>(null);
  const [customItems, setCustomItems] = useState<LibraryItem[]>([]);
  const [importVisible, setImportVisible] = useState(false);
  const catalog = useMemo(() => [...customItems, ...LIBRARY], [customItems]);
  useEffect(() => {
    AsyncStorage.getItem("mapperxpro.custom-library.v1").then((raw) => {
      if (!raw) return;
      try { setCustomItems(JSON.parse(raw) as LibraryItem[]); } catch { /* ignore corrupted optional catalog */ }
    }).catch(() => undefined);
  }, []);
  const importManifest = (raw: string) => {
    try {
      const parsed: unknown = JSON.parse(raw);
      const entries = Array.isArray(parsed) ? parsed : [parsed];
      if (!entries.length) return "O manifesto não contém objetos.";
      const next = entries.map((entry, index) => {
        if (!entry || typeof entry !== "object") throw new Error(`Item ${index + 1} inválido.`);
        const value = entry as Record<string, unknown>;
        const modelId = Number(value.modelId);
        const name = String(value.name ?? "").trim();
        const footprint = value.footprint as Record<string, unknown> | undefined;
        if (!Number.isInteger(modelId) || !name || !footprint) throw new Error(`Item ${index + 1} precisa de modelId, name e footprint.`);
        return { modelId, name, category: "Modelos personalizados" as ObjectCategory, description: String(value.description ?? "Asset personalizado importado."), footprint: { width: Number(footprint.width) || 1, depth: Number(footprint.depth) || 1, height: Number(footprint.height) || 1 }, scale: 1, color: "#d68cff", previewUri: typeof value.previewUri === "string" && value.previewUri ? value.previewUri : undefined, previewStatus: typeof value.previewUri === "string" && value.previewUri ? "available" as const : "unavailable" as const };
      });
      const merged = [...next, ...customItems.filter((item) => !next.some((incoming) => incoming.modelId === item.modelId))];
      setCustomItems(merged);
      AsyncStorage.setItem("mapperxpro.custom-library.v1", JSON.stringify(merged)).catch(() => undefined);
      return null;
    } catch (error) { return error instanceof Error ? error.message : "Não foi possível ler o manifesto."; }
  };
  const addAndRemember = (item: LibraryItem) => { setRecentIds((current) => [item.modelId, ...current.filter((id) => id !== item.modelId)].slice(0, 12)); onAdd(item); };
  const filtered = useMemo(() => {
    const result = catalog.filter((item) => {
      const matchesCategory = category === "Todas" || item.category === category;
      const haystack = `${item.name} ${item.modelId} ${item.category}`.toLowerCase();
      const matchesShelf = mode === "catalog" || (mode === "favorites" ? favoriteIds.includes(item.modelId) : recentIds.includes(item.modelId));
      return matchesCategory && matchesShelf && haystack.includes(query.toLowerCase());
    });
    return [...result].sort((a, b) => sortBy === "id" ? a.modelId - b.modelId : a.name.localeCompare(b.name));
  }, [catalog, category, favoriteIds, mode, query, recentIds, sortBy]);

  return <View style={styles.panel}><View style={styles.header}><View><Text style={styles.eyebrow}>ASSET LIBRARY / 3D</Text><Text style={styles.title}>Biblioteca 3D</Text></View><View style={styles.headerActions}><Pressable onPress={() => setImportVisible(true)} style={styles.importButton}><Ionicons name="add-circle-outline" size={14} color="#c7ff3d" /><Text style={styles.importButtonText}>IMPORTAR</Text></Pressable><View style={styles.countBadge}><Text style={styles.countText}>{filtered.length}</Text></View></View></View><View style={styles.shelfTabs}><Pressable onPress={() => setMode("catalog")} style={[styles.shelfTab, mode === "catalog" && styles.shelfTabActive]}><Ionicons name="grid-outline" size={12} color={mode === "catalog" ? "#c7ff3d" : "#6f8796"} /><Text style={[styles.shelfText, mode === "catalog" && styles.shelfTextActive]}>CATÁLOGO</Text></Pressable><Pressable onPress={() => setMode("favorites")} style={[styles.shelfTab, mode === "favorites" && styles.shelfTabActive]}><Ionicons name="star-outline" size={12} color={mode === "favorites" ? "#c7ff3d" : "#6f8796"} /><Text style={[styles.shelfText, mode === "favorites" && styles.shelfTextActive]}>FAVORITOS</Text></Pressable><Pressable onPress={() => setMode("recent")} style={[styles.shelfTab, mode === "recent" && styles.shelfTabActive]}><Ionicons name="time-outline" size={12} color={mode === "recent" ? "#c7ff3d" : "#6f8796"} /><Text style={[styles.shelfText, mode === "recent" && styles.shelfTextActive]}>RECENTES</Text></Pressable></View><View style={styles.searchBox}><Ionicons name="search" size={15} color="#6f8796" /><TextInput value={query} onChangeText={setQuery} placeholder="Pesquisar nome ou ID..." placeholderTextColor="#5c7382" style={styles.searchInput} /><Pressable onPress={() => setSortBy((value) => value === "name" ? "id" : "name")}><Ionicons name="swap-vertical-outline" size={15} color="#9eb2bd" /></Pressable></View><View style={styles.filterRow}><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}><Pressable onPress={() => setCategory("Todas")} style={[styles.categoryChip, category === "Todas" && styles.categoryChipActive]}><Text style={[styles.categoryText, category === "Todas" && styles.categoryTextActive]}>TODAS</Text></Pressable>{CATEGORIES.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.categoryChip, category === item && styles.categoryChipActive]}><Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text></Pressable>)}</ScrollView></View><FlatList data={filtered} keyExtractor={(item) => String(item.modelId)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.itemList} renderItem={({ item }) => { const favorite = favoriteIds.includes(item.modelId); return <View style={styles.itemCard}><View style={[styles.itemStripe, { backgroundColor: item.color }]} /><Pressable onPress={() => setPreviewItem(item)} style={styles.cardPreview}><PreviewTile item={item} /></Pressable><View style={styles.itemContent}><View style={styles.itemTop}><Text numberOfLines={1} style={styles.itemName}>{item.name}</Text><Pressable onPress={() => onToggleFavorite(item.modelId)} hitSlop={8}><Ionicons name={favorite ? "star" : "star-outline"} size={15} color={favorite ? "#c7ff3d" : "#536c7b"} /></Pressable></View><Text style={styles.itemDescription} numberOfLines={1}>{item.description}</Text><View style={styles.itemMeta}><Text style={styles.itemCategory}>{item.category}</Text><Text style={styles.itemId}>ID {item.modelId}</Text></View><View style={styles.cardActions}><Pressable onPress={() => setPreviewItem(item)} style={styles.previewButton}><Ionicons name="eye-outline" size={12} color="#a9bdc9" /><Text style={styles.previewButtonText}>VISUALIZAR</Text></Pressable><Pressable onPress={() => addAndRemember(item)} style={styles.addButton}><Ionicons name="add" size={15} color="#08100d" /><Text style={styles.addText}>ADICIONAR</Text></Pressable></View></View></View>; }} ListEmptyComponent={<View style={styles.empty}><Ionicons name={mode === "favorites" ? "star-outline" : "cube-outline"} size={25} color="#395262" /><Text style={styles.emptyText}>{mode === "favorites" ? "Nenhum favorito ainda" : mode === "recent" ? "Nenhum objeto utilizado" : "Nenhum objeto encontrado"}</Text><Text style={styles.emptyHint}>Assets sem modelo validado aparecem sem prévia.</Text></View>} /><View style={styles.footer}><Ionicons name="shield-checkmark-outline" size={13} color="#6b8391" /><Text style={styles.footerText}>Sem imagens inventadas · cache local preparado</Text></View><PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} onAdd={addAndRemember} /><ImportAssetModal visible={importVisible} onClose={() => setImportVisible(false)} onImport={importManifest} /></View>;
}

const styles = StyleSheet.create({
  panel: { width: 320, backgroundColor: "#101923", borderRadius: 18, borderWidth: 1, borderColor: "#1c2b39", overflow: "hidden" },
  header: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 9, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  importButton: { height: 24, paddingHorizontal: 7, borderRadius: 7, backgroundColor: "#172a1d", borderWidth: 1, borderColor: "#3b5b39", flexDirection: "row", alignItems: "center", gap: 4 },
  importButtonText: { color: "#c7ff3d", fontSize: 7, fontWeight: "900", letterSpacing: 0.4 },
  eyebrow: { color: "#6d8495", fontSize: 8, fontWeight: "900", letterSpacing: 1.2 },
  title: { color: "#eef5fa", fontSize: 17, fontWeight: "900", marginTop: 3 },
  countBadge: { minWidth: 28, height: 24, borderRadius: 7, backgroundColor: "#1a2d22", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#385b38" },
  countText: { color: "#c7ff3d", fontSize: 11, fontWeight: "900" },
  shelfTabs: { flexDirection: "row", gap: 5, paddingHorizontal: 13, paddingBottom: 10 },
  shelfTab: { flex: 1, height: 28, borderRadius: 7, backgroundColor: "#172630", borderWidth: 1, borderColor: "#243b4b", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  shelfTabActive: { backgroundColor: "#283c1f", borderColor: "#58753a" },
  shelfText: { color: "#718795", fontSize: 7, fontWeight: "900" },
  shelfTextActive: { color: "#c7ff3d" },
  searchBox: { marginHorizontal: 13, height: 35, borderRadius: 9, backgroundColor: "#0b131b", borderWidth: 1, borderColor: "#263d4b", flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 7 },
  searchInput: { flex: 1, color: "#dce7ec", fontSize: 10, padding: 0 },
  filterRow: { height: 39 },
  categoryList: { gap: 6, paddingHorizontal: 13, paddingVertical: 8 },
  categoryChip: { paddingHorizontal: 8, height: 23, borderRadius: 7, backgroundColor: "#172630", borderWidth: 1, borderColor: "#243b4b", justifyContent: "center" },
  categoryChipActive: { backgroundColor: "#283c1f", borderColor: "#58753a" },
  categoryText: { color: "#718795", fontSize: 8, fontWeight: "900" },
  categoryTextActive: { color: "#c7ff3d" },
  itemList: { paddingHorizontal: 12, paddingBottom: 8, gap: 8 },
  itemCard: { minHeight: 92, borderRadius: 11, backgroundColor: "#14212b", borderWidth: 1, borderColor: "#203744", flexDirection: "row", alignItems: "stretch", overflow: "hidden" },
  itemStripe: { width: 4 },
  cardPreview: { width: 78, margin: 7, borderRadius: 8, overflow: "hidden" },
  previewUnavailable: { flex: 1, backgroundColor: "#0b131b", borderWidth: 1, borderColor: "#263b48", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative", minHeight: 76 },
  previewUnavailableLarge: { minHeight: 220, width: "100%", borderRadius: 14 },
  previewGrid: { position: "absolute", width: "160%", height: "160%", transform: [{ rotate: "30deg" }], opacity: 0.35, borderWidth: 1, borderColor: "#24404e" },
  previewIcon: { width: 31, height: 31, borderRadius: 9, backgroundColor: "#172630", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#2a4754" },
  previewUnavailableTitle: { color: "#7f98a5", fontSize: 6, fontWeight: "900", marginTop: 5, textAlign: "center" },
  previewUnavailableCopy: { color: "#4f6876", fontSize: 6, marginTop: 2, textAlign: "center" },
  previewImage: { width: "100%", height: "100%" },
  previewImageLarge: { width: "100%", height: 220, borderRadius: 14 },
  itemContent: { flex: 1, paddingRight: 8, paddingVertical: 8, gap: 3 },
  itemTop: { flexDirection: "row", gap: 5, alignItems: "center" },
  itemName: { flex: 1, color: "#e8f0f3", fontSize: 10, fontWeight: "900" },
  itemDescription: { color: "#748b98", fontSize: 8, lineHeight: 12 },
  itemMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 1 },
  itemCategory: { color: "#83a1ad", fontSize: 7, fontWeight: "800" },
  itemId: { color: "#c7ff3d", fontSize: 8, fontWeight: "900", fontFamily: "monospace" },
  cardActions: { flexDirection: "row", gap: 5, marginTop: 4 },
  previewButton: { height: 23, paddingHorizontal: 7, borderRadius: 6, backgroundColor: "#172630", borderWidth: 1, borderColor: "#2b4654", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  previewButtonText: { color: "#a9bdc9", fontSize: 7, fontWeight: "900" },
  addButton: { flex: 1, height: 23, borderRadius: 6, backgroundColor: "#c7ff3d", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3 },
  addText: { color: "#08100d", fontSize: 7, fontWeight: "900" },
  empty: { minHeight: 170, alignItems: "center", justifyContent: "center", gap: 7, paddingHorizontal: 16 },
  emptyText: { color: "#647c8b", fontSize: 10, fontWeight: "800" },
  emptyHint: { color: "#4d6675", fontSize: 8, textAlign: "center" },
  footer: { borderTopWidth: 1, borderTopColor: "#1b2b37", paddingHorizontal: 14, paddingVertical: 10, flexDirection: "row", gap: 6, alignItems: "center" },
  footerText: { color: "#617887", fontSize: 8, fontWeight: "700" },
  modalBackdrop: { flex: 1, backgroundColor: "#02070dcc", alignItems: "center", justifyContent: "center", padding: 24 },
  modalCard: { width: "94%", maxWidth: 760, maxHeight: "92%", backgroundColor: "#101923", borderRadius: 20, borderWidth: 1, borderColor: "#2b4554", padding: 18, gap: 14 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  modalEyebrow: { color: "#6d8495", fontSize: 9, fontWeight: "900", letterSpacing: 1.3 },
  modalTitle: { color: "#eef5fa", fontSize: 20, fontWeight: "900", marginTop: 3 },
  closeButton: { width: 32, height: 32, borderRadius: 9, backgroundColor: "#172630", alignItems: "center", justifyContent: "center" },
  viewerStage: { backgroundColor: "#0b131b", borderRadius: 15, borderWidth: 1, borderColor: "#203744", padding: 16, alignItems: "center", gap: 12 },
  viewerShape: { width: 190, height: 150, position: "relative", alignItems: "center", justifyContent: "center" },
  viewerShapeTop: { position: "absolute", width: 115, height: 70, borderWidth: 2, borderColor: "#62d7ff", borderRadius: 10, transform: [{ rotate: "30deg" }, { skewX: "-25deg" }], top: 8 },
  viewerShapeLeft: { position: "absolute", width: 80, height: 95, borderWidth: 2, borderColor: "#c7ff3d", borderRadius: 9, transform: [{ rotate: "30deg" }, { skewY: "-20deg" }], top: 34, left: 28 },
  viewerShapeRight: { position: "absolute", width: 80, height: 95, borderWidth: 2, borderColor: "#b891ff", borderRadius: 9, transform: [{ rotate: "-30deg" }, { skewY: "20deg" }], top: 34, right: 28 },
  viewerNotice: { flexDirection: "row", gap: 7, alignItems: "flex-start", padding: 10, borderRadius: 9, backgroundColor: "#2a2515", borderWidth: 1, borderColor: "#5b4d26", width: "100%" },
  viewerNoticeText: { flex: 1, color: "#cfb86d", fontSize: 9, lineHeight: 14 },
  viewerControls: { flexDirection: "row", gap: 7, alignItems: "center" },
  viewerControl: { height: 32, paddingHorizontal: 10, borderRadius: 8, backgroundColor: "#172630", borderWidth: 1, borderColor: "#2b4654", flexDirection: "row", alignItems: "center", gap: 5 },
  viewerControlText: { color: "#a9bdc9", fontSize: 8, fontWeight: "900" },
  rotationReadout: { color: "#c7ff3d", fontFamily: "monospace", fontSize: 10, marginLeft: "auto" },
  modalInfo: { flexDirection: "row", gap: 26, paddingHorizontal: 4 },
  infoLabel: { color: "#6d8495", fontSize: 8, fontWeight: "900", letterSpacing: 0.9 },
  infoValue: { color: "#e0ebef", fontSize: 11, fontWeight: "900", marginTop: 4 },
  modalActions: { flexDirection: "row", gap: 8, justifyContent: "flex-end" },
  primaryAction: { height: 38, paddingHorizontal: 15, borderRadius: 9, backgroundColor: "#c7ff3d", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  primaryActionText: { color: "#08100d", fontSize: 9, fontWeight: "900", letterSpacing: 0.6 },
  secondaryAction: { height: 38, paddingHorizontal: 15, borderRadius: 9, backgroundColor: "#172630", borderWidth: 1, borderColor: "#2c4755", alignItems: "center", justifyContent: "center" },
  secondaryActionText: { color: "#a9bdc9", fontSize: 9, fontWeight: "900" },
  importCard: { width: "94%", maxWidth: 640, backgroundColor: "#101923", borderRadius: 20, borderWidth: 1, borderColor: "#2b4554", padding: 18, gap: 12 },
  importCopy: { color: "#91a8b4", fontSize: 10, lineHeight: 15 },
  manifestInput: { minHeight: 180, borderRadius: 12, backgroundColor: "#081017", borderWidth: 1, borderColor: "#2a4554", color: "#a9f2ba", fontFamily: "monospace", fontSize: 10, lineHeight: 15, padding: 12 },
  importHint: { color: "#607987", fontSize: 9, lineHeight: 14 },
  importError: { color: "#ff7a9b", fontSize: 9, lineHeight: 14 },
});
