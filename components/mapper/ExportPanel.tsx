import * as Clipboard from "expo-clipboard";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { exportPawn, type MapperProject } from "@/lib/mapper/model";

type ExportPanelProps = { project: MapperProject; onToggleDynamic: () => void };

export function ExportPanel({ project, onToggleDynamic }: ExportPanelProps) {
  const [copied, setCopied] = useState(false);
  const code = useMemo(() => exportPawn(project), [project]);
  const copyCode = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };
  const baseName = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "mapperxpro-map";
  const downloadCode = (extension: "pwn" | "txt") => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${baseName}.${extension}`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const shareCode = async (extension: "pwn" | "txt") => {
    if (Platform.OS === "web") return;
    const cacheDirectory = FileSystem.cacheDirectory;
    if (!cacheDirectory) return;
    const uri = `${cacheDirectory}${baseName}.${extension}`;
    await FileSystem.writeAsStringAsync(uri, code, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "text/plain", dialogTitle: `Compartilhar ${extension.toUpperCase()}` });
  };
  return (
    <View style={styles.panel}>
      <View style={styles.header}><View><Text style={styles.eyebrow}>DELIVERY / PAWN</Text><Text style={styles.title}>Exportar mapa</Text></View><View style={styles.ready}><View style={styles.readyDot} /><Text style={styles.readyText}>PRONTO</Text></View></View>
      <View style={styles.controls}><View style={styles.modeCopy}><Text style={styles.controlLabel}>MODO DE OBJETO</Text><Text style={styles.controlHint}>{project.useDynamicObjects ? "Streamer Plugin · recomendado" : "SA-MP nativo"}</Text></View><Pressable onPress={onToggleDynamic} style={[styles.toggle, project.useDynamicObjects && styles.toggleActive]}><View style={[styles.toggleKnob, project.useDynamicObjects && styles.toggleKnobActive]} /><Text style={[styles.toggleText, project.useDynamicObjects && styles.toggleTextActive]}>{project.useDynamicObjects ? "DYNAMIC" : "NATIVE"}</Text></Pressable></View>
      <View style={styles.metrics}><View><Text style={styles.metricValue}>{project.objects.length}</Text><Text style={styles.metricLabel}>OBJETOS</Text></View><View><Text style={styles.metricValue}>{new Set(project.objects.map((object) => object.category)).size}</Text><Text style={styles.metricLabel}>CATEGORIAS</Text></View><View><Text style={styles.metricValue}>.pwn</Text><Text style={styles.metricLabel}>FORMATO</Text></View></View>
      <View style={styles.codeHeader}><Text style={styles.codeTitle}>CÓDIGO GERADO</Text><Text style={styles.codeHint}>agrupado por categoria</Text></View>
      <ScrollView style={styles.codeBox} contentContainerStyle={styles.codeContent} horizontal={false} showsVerticalScrollIndicator={false}><Text selectable style={styles.codeText}>{code}</Text></ScrollView>
      <View style={styles.actions}><Pressable onPress={copyCode} style={styles.primaryAction}><Text style={styles.primaryActionText}>{copied ? "COPIADO PARA A ÁREA DE TRANSFERÊNCIA" : "COPIAR CÓDIGO"}</Text></Pressable><Pressable onPress={() => Platform.OS === "web" ? downloadCode("pwn") : shareCode("pwn")} style={styles.secondaryAction}><Text style={styles.secondaryActionText}>{Platform.OS === "web" ? "BAIXAR .PWN" : "COMPARTILHAR .PWN"}</Text></Pressable><Pressable onPress={() => Platform.OS === "web" ? downloadCode("txt") : shareCode("txt")} style={styles.secondaryAction}><Text style={styles.secondaryActionText}>{Platform.OS === "web" ? "BAIXAR .TXT" : "COMPARTILHAR .TXT"}</Text></Pressable></View>
      <Text style={styles.note}>A exportação usa as coordenadas reais da cena e está pronta para colar na GameMode. Objetos separados por categoria para facilitar a manutenção.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: "#101923", borderRadius: 18, borderWidth: 1, borderColor: "#1c2b39", overflow: "hidden" },
  header: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", borderBottomWidth: 1, borderBottomColor: "#1c2b39" },
  eyebrow: { color: "#6d8495", fontSize: 9, fontWeight: "900", letterSpacing: 1.35 },
  title: { color: "#eef5fa", fontSize: 18, fontWeight: "900", marginTop: 3 },
  ready: { flexDirection: "row", gap: 6, alignItems: "center", paddingHorizontal: 10, height: 26, borderRadius: 8, backgroundColor: "#192a21", borderWidth: 1, borderColor: "#355b3b" },
  readyDot: { width: 6, height: 6, backgroundColor: "#c7ff3d", borderRadius: 99 },
  readyText: { color: "#c7ff3d", fontSize: 9, fontWeight: "900", letterSpacing: 0.7 },
  controls: { margin: 16, padding: 13, borderRadius: 12, backgroundColor: "#0d151d", borderWidth: 1, borderColor: "#243b4b", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modeCopy: { gap: 4 },
  controlLabel: { color: "#83a1ad", fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  controlHint: { color: "#607887", fontSize: 10 },
  toggle: { flexDirection: "row", alignItems: "center", gap: 7, height: 30, paddingHorizontal: 8, borderRadius: 8, backgroundColor: "#1c2831", borderWidth: 1, borderColor: "#304350" },
  toggleActive: { backgroundColor: "#203220", borderColor: "#50733a" },
  toggleKnob: { width: 10, height: 10, borderRadius: 99, backgroundColor: "#607887" },
  toggleKnobActive: { backgroundColor: "#c7ff3d" },
  toggleText: { color: "#8297a4", fontSize: 8, fontWeight: "900", letterSpacing: 0.8 },
  toggleTextActive: { color: "#c7ff3d" },
  metrics: { flexDirection: "row", gap: 34, paddingHorizontal: 20, paddingBottom: 16 },
  metricValue: { color: "#edf4f6", fontSize: 20, fontWeight: "900" },
  metricLabel: { color: "#607887", fontSize: 8, fontWeight: "900", letterSpacing: 1, marginTop: 3 },
  codeHeader: { paddingHorizontal: 20, paddingBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  codeTitle: { color: "#83a1ad", fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  codeHint: { color: "#5d7481", fontSize: 9 },
  codeBox: { flex: 1, marginHorizontal: 16, borderRadius: 12, backgroundColor: "#081017", borderWidth: 1, borderColor: "#1e3441" },
  codeContent: { padding: 15 },
  codeText: { color: "#a9f2ba", fontFamily: "monospace", fontSize: 10, lineHeight: 16 },
  actions: { flexDirection: "row", gap: 8, padding: 16, paddingBottom: 10 },
  primaryAction: { flex: 1, height: 39, borderRadius: 9, backgroundColor: "#c7ff3d", alignItems: "center", justifyContent: "center" },
  primaryActionText: { color: "#08100d", fontSize: 10, fontWeight: "900", letterSpacing: 0.7 },
  secondaryAction: { height: 39, paddingHorizontal: 16, borderRadius: 9, backgroundColor: "#172630", borderWidth: 1, borderColor: "#2c4755", alignItems: "center", justifyContent: "center" },
  secondaryActionText: { color: "#a9bdc9", fontSize: 10, fontWeight: "900" },
  note: { color: "#627a88", fontSize: 9, lineHeight: 14, paddingHorizontal: 20, paddingBottom: 17 },
});
