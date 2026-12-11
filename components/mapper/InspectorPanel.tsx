import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import type { MapObject } from "@/lib/mapper/model";

type InspectorPanelProps = {
  selectedObjects: MapObject[];
  onUpdate: (uid: string, patch: Partial<MapObject>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onGroup: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

function NumberField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (value: number) => void; suffix?: string }) {
  const [draft, setDraft] = useState(String(value));
  const commit = (raw: string) => {
    setDraft(raw);
    const next = Number(raw.replace(",", "."));
    if (Number.isFinite(next)) onChange(next);
  };
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={draft}
          onChangeText={commit}
          onBlur={() => setDraft(String(value))}
          keyboardType="numeric"
          style={styles.numberInput}
          selectTextOnFocus
        />
        {suffix ? <Text style={styles.fieldSuffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

function ActionButton({ icon, label, onPress, disabled, danger }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.actionButton, danger && styles.dangerButton, disabled && styles.disabledButton, pressed && styles.pressed]}>
      <Ionicons name={icon} size={15} color={danger ? "#ff7a9b" : "#a9bdc9"} />
      <Text style={[styles.actionText, danger && styles.dangerText]}>{label}</Text>
    </Pressable>
  );
}

export function InspectorPanel({ selectedObjects, onUpdate, onDelete, onDuplicate, onCopy, onPaste, onGroup, onUndo, onRedo, canUndo, canRedo }: InspectorPanelProps) {
  const object = selectedObjects[0];
  const multi = selectedObjects.length > 1;
  const updatePosition = (axis: "x" | "y" | "z", value: number) => {
    if (!object) return;
    onUpdate(object.uid, { position: { ...object.position, [axis]: value } });
  };
  const updateRotation = (axis: "x" | "y" | "z", value: number) => {
    if (!object) return;
    onUpdate(object.uid, { rotation: { ...object.rotation, [axis]: value } });
  };

  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <View><Text style={styles.eyebrow}>INSPECTOR</Text><Text style={styles.title}>Propriedades</Text></View>
        <View style={styles.historyRow}>
          <Pressable onPress={onUndo} disabled={!canUndo} style={[styles.historyButton, !canUndo && styles.disabledButton]}><Ionicons name="arrow-undo" size={14} color={canUndo ? "#c7ff3d" : "#445664"} /></Pressable>
          <Pressable onPress={onRedo} disabled={!canRedo} style={[styles.historyButton, !canRedo && styles.disabledButton]}><Ionicons name="arrow-redo" size={14} color={canRedo ? "#c7ff3d" : "#445664"} /></Pressable>
        </View>
      </View>
      {!object ? (
        <View style={styles.emptyState}><Ionicons name="scan-outline" size={28} color="#385064" /><Text style={styles.emptyTitle}>Nada selecionado</Text><Text style={styles.emptyCopy}>Toque em um objeto na viewport para editar seus eixos, rotação e escala.</Text></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.objectIdentity}>
            <View style={[styles.identitySwatch, { backgroundColor: object.color }]} />
            <View style={{ flex: 1 }}><Text style={styles.objectName} numberOfLines={1}>{multi ? `${selectedObjects.length} objetos selecionados` : object.name}</Text><Text style={styles.objectMeta}>{multi ? "edição em foco no primeiro objeto" : `${object.category}  ·  ID ${object.modelId}`}</Text></View>
          </View>
          <View style={styles.section}><Text style={styles.sectionLabel}>POSIÇÃO / WORLD</Text><View style={styles.fieldsGrid}><NumberField label="X" value={object.position.x} suffix="m" onChange={(value) => updatePosition("x", value)} /><NumberField label="Y" value={object.position.y} suffix="m" onChange={(value) => updatePosition("y", value)} /><NumberField label="Z" value={object.position.z} suffix="m" onChange={(value) => updatePosition("z", value)} /></View></View>
          <View style={styles.section}><Text style={styles.sectionLabel}>ROTAÇÃO / DEGREES</Text><View style={styles.fieldsGrid}><NumberField label="RX" value={object.rotation.x} suffix="°" onChange={(value) => updateRotation("x", value)} /><NumberField label="RY" value={object.rotation.y} suffix="°" onChange={(value) => updateRotation("y", value)} /><NumberField label="RZ" value={object.rotation.z} suffix="°" onChange={(value) => updateRotation("z", value)} /></View></View>
          <View style={styles.section}><Text style={styles.sectionLabel}>ESCALA</Text><NumberField label="UNIFORME" value={object.scale} suffix="x" onChange={(value) => onUpdate(object.uid, { scale: Math.max(0.05, value) })} /></View>
          <View style={styles.actionGrid}><ActionButton icon="copy-outline" label="Duplicar" onPress={onDuplicate} /><ActionButton icon="clipboard-outline" label="Copiar" onPress={onCopy} /><ActionButton icon="layers-outline" label={multi ? "Agrupar" : "Grupo"} onPress={onGroup} /><ActionButton icon="clipboard" label="Colar" onPress={onPaste} /><ActionButton icon="trash-outline" label="Excluir" danger onPress={onDelete} /></View>
          <View style={styles.tip}><Ionicons name="information-circle-outline" size={15} color="#62d7ff" /><Text style={styles.tipText}>Arraste o objeto na cena para ajustar X/Y. Use o campo Z para altitude.</Text></View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: 282, backgroundColor: "#101923", borderRadius: 18, borderWidth: 1, borderColor: "#1c2b39", overflow: "hidden" },
  panelHeader: { paddingHorizontal: 17, paddingTop: 18, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: "#1c2b39", flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  eyebrow: { color: "#6d8495", fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  title: { color: "#eef5fa", fontSize: 17, fontWeight: "900", marginTop: 3 },
  historyRow: { flexDirection: "row", gap: 5 },
  historyButton: { width: 29, height: 29, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: "#172630", borderWidth: 1, borderColor: "#253d4b" },
  scrollContent: { padding: 15, gap: 16 },
  objectIdentity: { flexDirection: "row", gap: 10, alignItems: "center", padding: 11, borderRadius: 12, backgroundColor: "#0d151d", borderWidth: 1, borderColor: "#213545" },
  identitySwatch: { width: 10, height: 30, borderRadius: 4 },
  objectName: { color: "#f1f6f8", fontSize: 12, fontWeight: "900" },
  objectMeta: { color: "#78909f", fontSize: 9, marginTop: 4 },
  section: { gap: 9 },
  sectionLabel: { color: "#618092", fontSize: 9, fontWeight: "900", letterSpacing: 1.2 },
  fieldsGrid: { flexDirection: "row", gap: 7 },
  fieldBlock: { flex: 1, gap: 5 },
  fieldLabel: { color: "#87a0ad", fontSize: 9, fontWeight: "900" },
  inputRow: { height: 36, borderRadius: 8, borderWidth: 1, borderColor: "#284151", backgroundColor: "#0b131b", flexDirection: "row", alignItems: "center" },
  numberInput: { flex: 1, color: "#dce7ec", fontSize: 12, fontWeight: "800", paddingHorizontal: 9, paddingVertical: 0 },
  fieldSuffix: { color: "#526a79", fontSize: 10, fontWeight: "800", paddingRight: 8 },
  actionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  actionButton: { minWidth: 112, flex: 1, height: 34, borderRadius: 8, borderWidth: 1, borderColor: "#263f4d", backgroundColor: "#172630", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  actionText: { color: "#a9bdc9", fontSize: 10, fontWeight: "900" },
  dangerButton: { borderColor: "#593244", backgroundColor: "#24171f" },
  dangerText: { color: "#ff7a9b" },
  pressed: { opacity: 0.62 },
  disabledButton: { opacity: 0.4 },
  emptyState: { flex: 1, minHeight: 300, justifyContent: "center", alignItems: "center", padding: 22, gap: 9 },
  emptyTitle: { color: "#b4c7d0", fontWeight: "900", fontSize: 13 },
  emptyCopy: { color: "#617786", fontSize: 10, lineHeight: 15, textAlign: "center" },
  tip: { flexDirection: "row", gap: 7, alignItems: "flex-start", padding: 10, borderRadius: 9, backgroundColor: "#10232c", borderWidth: 1, borderColor: "#1e4b5b" },
  tipText: { flex: 1, color: "#7ea8b8", fontSize: 9, lineHeight: 14 },
});
