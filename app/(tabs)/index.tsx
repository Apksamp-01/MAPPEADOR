import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";

import { BaseBuilderPanel } from "@/components/mapper/BaseBuilderPanel";
import { ExportPanel } from "@/components/mapper/ExportPanel";
import { Gta3ImgPanel } from "@/components/mapper/Gta3ImgPanel";
import { InspectorPanel } from "@/components/mapper/InspectorPanel";
import { LibraryPanel } from "@/components/mapper/LibraryPanel";
import { SanAndreasMapPanel } from "@/components/mapper/SanAndreasMapPanel";
import { SceneCanvas } from "@/components/mapper/SceneCanvas";
import { createDefaultProject, createObject, type LibraryItem, type MapObject, type MapperProject, type Vec3 } from "@/lib/mapper/model";
import { gta3EntriesToLibrary, type Gta3ImgCatalog } from "@/lib/mapper/gta3img";
import type { SanAndreasLocation } from "@/lib/mapper/saMap";
import { loadProject, saveProject } from "@/lib/mapper/storage";

type WorkspaceView = "editor" | "builder" | "map" | "export";

function LogoMark() {
  return <View style={styles.logoMark}><View style={styles.logoSlashA} /><View style={styles.logoSlashB} /><View style={styles.logoDot} /></View>;
}

function HeaderButton({ icon, label, active, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; active?: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.headerButton, active && styles.headerButtonActive, pressed && { opacity: 0.65 }]}><Ionicons name={icon} size={15} color={active ? "#c7ff3d" : "#78909f"} /><Text style={[styles.headerButtonText, active && styles.headerButtonTextActive]}>{label}</Text></Pressable>;
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const [project, setProject] = useState<MapperProject>(createDefaultProject);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<WorkspaceView>("editor");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [past, setPast] = useState<MapObject[][]>([]);
  const [future, setFuture] = useState<MapObject[][]>([]);
  const [clipboard, setClipboard] = useState<MapObject[]>([]);
  const [gtaCatalog, setGtaCatalog] = useState<Gta3ImgCatalog | null>(null);
  const [editingName, setEditingName] = useState(false);
  const dragSnapshot = useRef<MapObject[] | null>(null);

  useEffect(() => {
    loadProject().then((stored) => {
      if (stored) setProject(stored);
      setHydrated(true);
    }).catch(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => { saveProject(project).catch(() => undefined); }, 260);
    return () => clearTimeout(timer);
  }, [hydrated, project]);

  const selectedObjects = useMemo(() => project.objects.filter((object) => selectedIds.includes(object.uid)), [project.objects, selectedIds]);
  const compact = width < 920;
  const gtaItems = useMemo(() => gtaCatalog ? gta3EntriesToLibrary(gtaCatalog) : [], [gtaCatalog]);
  const handleGtaCatalog = useCallback((catalog: Gta3ImgCatalog) => setGtaCatalog(catalog), []);
  const chooseMapLocation = (location: SanAndreasLocation) => {
    touchProject({ worldOrigin: location.origin, worldLocation: location.name });
    setView("editor");
  };

  const touchProject = (next: Partial<MapperProject>) => setProject((current) => ({ ...current, ...next, updatedAt: new Date().toISOString() }));
  const commitObjects = (objects: MapObject[], select?: string[]) => {
    setPast((history) => [...history, project.objects].slice(-36));
    setFuture([]);
    touchProject({ objects });
    if (select) setSelectedIds(select);
  };
  const updateObject = (uid: string, patch: Partial<MapObject>) => commitObjects(project.objects.map((object) => object.uid === uid ? { ...object, ...patch } : object));
  const addLibraryObject = (item: LibraryItem) => {
    const next = createObject(item, project.objects.length);
    commitObjects([...project.objects, next], [next.uid]);
  };
  const toggleFavorite = (modelId: number) => {
    const next = project.favoriteIds.includes(modelId) ? project.favoriteIds.filter((id) => id !== modelId) : [...project.favoriteIds, modelId];
    touchProject({ favoriteIds: next });
  };
  const deleteSelected = () => {
    if (!selectedIds.length) return;
    commitObjects(project.objects.filter((object) => !selectedIds.includes(object.uid)), []);
  };
  const duplicateSelected = () => {
    if (!selectedObjects.length) return;
    const clones = selectedObjects.map((object, index) => ({ ...object, uid: `${object.uid}-copy-${Date.now()}-${index}`, name: `${object.name} copy`, position: { ...object.position, x: object.position.x + 3, y: object.position.y + 3 } }));
    commitObjects([...project.objects, ...clones], clones.map((object) => object.uid));
  };
  const copySelected = () => setClipboard(selectedObjects.map((object) => ({ ...object })));
  const pasteClipboard = () => {
    if (!clipboard.length) return;
    const pasted = clipboard.map((object, index) => ({ ...object, uid: `${object.uid}-paste-${Date.now()}-${index}`, position: { ...object.position, x: object.position.x + 5, y: object.position.y + 5 } }));
    commitObjects([...project.objects, ...pasted], pasted.map((object) => object.uid));
  };
  const groupSelected = () => {
    if (!selectedObjects.length) return;
    const groupId = `group-${Date.now()}`;
    commitObjects(project.objects.map((object) => selectedIds.includes(object.uid) ? { ...object, groupId } : object));
  };
  const undo = () => {
    const previous = past[past.length - 1];
    if (!previous) return;
    setFuture((history) => [project.objects, ...history].slice(0, 36));
    setPast((history) => history.slice(0, -1));
    touchProject({ objects: previous });
    setSelectedIds(previous.length ? [previous[0].uid] : []);
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setPast((history) => [...history, project.objects].slice(-36));
    setFuture((history) => history.slice(1));
    touchProject({ objects: next });
    setSelectedIds(next.length ? [next[0].uid] : []);
  };
  const onSelect = (uid: string, additive: boolean) => setSelectedIds((current) => additive ? (current.includes(uid) ? current.filter((id) => id !== uid) : [...current, uid]) : [uid]);
  const onDragStart = () => { dragSnapshot.current = project.objects.map((object) => ({ ...object, position: { ...object.position }, rotation: { ...object.rotation } })); };
  const onDrag = (uid: string, dx: number, dy: number) => {
    const snapshot = dragSnapshot.current;
    const start = snapshot?.find((object) => object.uid === uid);
    if (!start) return;
    setProject((current) => ({ ...current, objects: current.objects.map((object) => object.uid === uid ? { ...object, position: { ...object.position, x: start.position.x + dx, y: start.position.y + dy } } : object), updatedAt: new Date().toISOString() }));
  };
  const onDragEnd = () => {
    if (dragSnapshot.current) setPast((history) => [...history, dragSnapshot.current as MapObject[]].slice(-36));
    setFuture([]);
    dragSnapshot.current = null;
  };
  const focusOrigin = () => {
    if (!selectedObjects.length) return;
    commitObjects(project.objects.map((object) => selectedIds.includes(object.uid) ? { ...object, position: { ...object.position, x: 0, y: 0 } } : object));
  };
  const buildKit = (objects: MapObject[], kitName: string) => {
    commitObjects([...project.objects, ...objects], objects.map((object) => object.uid));
    setView("editor");
    setTimeout(() => setSelectedIds(objects.map((object) => object.uid)), 0);
    void kitName;
  };
  const renameProject = (name: string) => touchProject({ name: name || "Projeto sem título" });

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <View style={styles.brandBlock}><LogoMark /><View><Text style={styles.wordmark}>MAPPER X <Text style={styles.wordmarkAccent}>PRO</Text></Text><Text style={styles.tagline}>PRODUCTION MAPPING SUITE</Text></View></View>
        <View style={styles.projectBlock}><View style={styles.projectDot} /><View style={{ flex: 1 }}>{editingName ? <TextInput autoFocus value={project.name} onChangeText={renameProject} onBlur={() => setEditingName(false)} onSubmitEditing={() => setEditingName(false)} style={styles.projectInput} /> : <Pressable onPress={() => setEditingName(true)}><Text numberOfLines={1} style={styles.projectName}>{project.name}</Text></Pressable>}<Text numberOfLines={1} style={styles.projectMeta}>{project.objects.length} objetos  ·  {project.worldLocation ?? "Origem local"} · salvo {hydrated ? "offline" : "..."}</Text></View><Pressable onPress={() => setEditingName(true)}><Ionicons name="pencil-outline" size={14} color="#6e8495" /></Pressable></View>
        <View style={styles.nav}><HeaderButton icon="cube-outline" label="EDITOR" active={view === "editor"} onPress={() => setView("editor")} /><HeaderButton icon="map-outline" label="MAPA SA" active={view === "map"} onPress={() => setView("map")} /><HeaderButton icon="construct-outline" label="BASE BUILDER" active={view === "builder"} onPress={() => setView("builder")} /><HeaderButton icon="code-slash-outline" label="EXPORTAR" active={view === "export"} onPress={() => setView("export")} /></View>
        <View style={styles.headerStats}><View><Text style={styles.statValue}>{project.objects.length}</Text><Text style={styles.statLabel}>OBJETOS</Text></View><View><Text style={styles.statValue}>{selectedIds.length}</Text><Text style={styles.statLabel}>SELEÇÃO</Text></View><View style={styles.onlinePill}><View style={styles.onlineDot} /><Text style={styles.onlineText}>LOCAL</Text></View></View>
      </View>

      {!gtaCatalog ? <Gta3ImgPanel mandatory onCatalog={handleGtaCatalog} /> : view === "export" ? <View style={styles.contentStack}><Gta3ImgPanel catalog={gtaCatalog} onCatalog={handleGtaCatalog} /><View style={styles.exportWrap}><ExportPanel project={project} onToggleDynamic={() => touchProject({ useDynamicObjects: !project.useDynamicObjects })} /></View></View> : view === "map" ? <View style={styles.contentStack}><Gta3ImgPanel catalog={gtaCatalog} onCatalog={handleGtaCatalog} /><SanAndreasMapPanel currentLocation={project.worldLocation} onConfirm={chooseMapLocation} onCancel={() => setView("editor")} /></View> : <View style={styles.contentStack}><Gta3ImgPanel catalog={gtaCatalog} onCatalog={handleGtaCatalog} /><View style={[styles.workspace, compact && styles.workspaceCompact]}>
        {view === "editor" ? <LibraryPanel favoriteIds={project.favoriteIds} importedItems={gtaItems} onAdd={addLibraryObject} onToggleFavorite={toggleFavorite} /> : <BaseBuilderPanel onBuild={buildKit} />}
        <View style={styles.canvasColumn}><SceneCanvas objects={project.objects} selectedIds={selectedIds} onSelect={onSelect} onDragStart={onDragStart} onDrag={onDrag} onDragEnd={onDragEnd} onFocusOrigin={focusOrigin} /><View style={styles.statusStrip}><Text style={styles.statusText}>SNAP <Text style={styles.statusAccent}>GRID 1.0</Text></Text><Text style={styles.statusText}>CAM <Text style={styles.statusAccent}>ISOMETRIC</Text></Text><Text style={styles.statusText}>COORD <Text style={styles.statusAccent}>{selectedObjects[0] ? `${selectedObjects[0].position.x.toFixed(1)}, ${selectedObjects[0].position.y.toFixed(1)}, ${selectedObjects[0].position.z.toFixed(1)}` : "—"}</Text></Text><View style={{ flex: 1 }} /><Text style={styles.statusHint}>LANDSCAPE WORKSPACE</Text></View></View><InspectorPanel selectedObjects={selectedObjects} onUpdate={updateObject} onDelete={deleteSelected} onDuplicate={duplicateSelected} onCopy={copySelected} onPaste={pasteClipboard} onGroup={groupSelected} onUndo={undo} onRedo={redo} canUndo={past.length > 0} canRedo={future.length > 0} />
      </View></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#080e14", paddingHorizontal: 15, paddingTop: 12, paddingBottom: 10, gap: 10 },
  topBar: { minHeight: 62, flexDirection: "row", alignItems: "center", gap: 18 },
  brandBlock: { flexDirection: "row", alignItems: "center", gap: 10, width: 205 },
  logoMark: { width: 32, height: 32, borderRadius: 9, backgroundColor: "#c7ff3d", position: "relative", overflow: "hidden" },
  logoSlashA: { position: "absolute", width: 8, height: 24, left: 8, top: 4, backgroundColor: "#0b1218", transform: [{ rotate: "33deg" }] },
  logoSlashB: { position: "absolute", width: 8, height: 24, right: 8, top: 4, backgroundColor: "#0b1218", transform: [{ rotate: "-33deg" }] },
  logoDot: { position: "absolute", width: 5, height: 5, borderRadius: 99, backgroundColor: "#62d7ff", top: 13, left: 14 },
  wordmark: { color: "#edf4f6", fontSize: 15, fontWeight: "900", letterSpacing: 1.1 },
  wordmarkAccent: { color: "#c7ff3d" },
  tagline: { color: "#5e7787", fontSize: 7, fontWeight: "900", letterSpacing: 1.25, marginTop: 4 },
  projectBlock: { width: 220, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 11, backgroundColor: "#101a23", borderWidth: 1, borderColor: "#203542", flexDirection: "row", alignItems: "center", gap: 9 },
  projectDot: { width: 7, height: 7, borderRadius: 99, backgroundColor: "#c7ff3d" },
  projectName: { color: "#dce8ed", fontSize: 11, fontWeight: "900" },
  projectInput: { color: "#dce8ed", fontSize: 11, fontWeight: "900", padding: 0, borderBottomWidth: 1, borderBottomColor: "#c7ff3d" },
  projectMeta: { color: "#627b89", fontSize: 8, marginTop: 3 },
  nav: { flex: 1, flexDirection: "row", gap: 7, justifyContent: "center" },
  headerButton: { height: 36, paddingHorizontal: 12, borderRadius: 9, flexDirection: "row", alignItems: "center", gap: 7, borderWidth: 1, borderColor: "#172a37", backgroundColor: "#0e171f" },
  headerButtonActive: { borderColor: "#486334", backgroundColor: "#19281d" },
  headerButtonText: { color: "#78909f", fontSize: 9, fontWeight: "900", letterSpacing: 0.7 },
  headerButtonTextActive: { color: "#c7ff3d" },
  headerStats: { flexDirection: "row", alignItems: "center", gap: 14, minWidth: 150, justifyContent: "flex-end" },
  statValue: { color: "#dbe7eb", fontSize: 14, fontWeight: "900", textAlign: "right" },
  statLabel: { color: "#58717f", fontSize: 7, fontWeight: "900", letterSpacing: 0.8, marginTop: 2, textAlign: "right" },
  onlinePill: { height: 26, paddingHorizontal: 8, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#13241c", borderWidth: 1, borderColor: "#2f5337" },
  onlineDot: { width: 5, height: 5, borderRadius: 99, backgroundColor: "#c7ff3d" },
  onlineText: { color: "#a8c97d", fontSize: 8, fontWeight: "900" },
  workspace: { flex: 1, flexDirection: "row", gap: 10, minHeight: 0 },
  workspaceCompact: { gap: 7 },
  canvasColumn: { flex: 1, minWidth: 240, gap: 8 },
  statusStrip: { height: 31, borderRadius: 9, backgroundColor: "#101923", borderWidth: 1, borderColor: "#1c2b39", flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 15 },
  statusText: { color: "#607987", fontSize: 8, fontWeight: "800", letterSpacing: 0.4 },
  statusAccent: { color: "#9bb3be" },
  statusHint: { color: "#4e6876", fontSize: 8, fontWeight: "900", letterSpacing: 0.6 },
  contentStack: { flex: 1, minHeight: 0, gap: 8 },
  exportWrap: { flex: 1, minHeight: 0 },
});
