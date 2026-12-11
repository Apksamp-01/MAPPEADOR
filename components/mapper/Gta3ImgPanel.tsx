import { Ionicons } from "@expo/vector-icons";
import { Directory, File, Paths } from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { inspectGta3Img, type Gta3ImgCatalog, type Gta3ImgProgress } from "@/lib/mapper/gta3img";

const GTA3_REFERENCE_KEY = "mapperxpro.gta3img.reference.v1";

type Props = {
  catalog?: Gta3ImgCatalog | null;
  mandatory?: boolean;
  onCatalog: (catalog: Gta3ImgCatalog) => void;
};

function fileNameFromUri(uri: string) {
  const raw = decodeURIComponent(uri.split("/").pop() ?? "gta3.img");
  return raw || "gta3.img";
}

export function Gta3ImgPanel({ catalog, mandatory = false, onCatalog }: Props) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Gta3ImgProgress | null>(null);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(GTA3_REFERENCE_KEY).then(async (raw) => {
      if (!raw) return;
      try {
        const reference = JSON.parse(raw) as { uri: string; displayName: string };
        if (!reference.uri) return;
        setProgress({ phase: "opening", progress: 0.02, message: "Revalidando a referência do GTA3.IMG…" });
        const restored = await inspectGta3Img(reference.uri, reference.displayName, (next) => active && setProgress(next));
        if (active) onCatalog(restored);
      } catch (restoreError) {
        if (active) setError(restoreError instanceof Error ? `A referência salva não está mais acessível: ${restoreError.message}` : "A referência salva não está mais acessível.");
      } finally {
        if (active) setRestoring(false);
      }
    }).catch(() => active && setRestoring(false));
    return () => { active = false; };
  }, [onCatalog]);

  const importFile = async () => {
    if (Platform.OS === "web") {
      setError("A seleção nativa do GTA3.IMG está disponível no APK Android. O Preview Web não simula o acesso a arquivos locais.");
      return;
    }
    setBusy(true);
    setError("");
    setProgress({ phase: "opening", progress: 0.01, message: "Abrindo seletor de arquivos Android…" });
    try {
      const picked = await File.pickFileAsync(undefined, "*/*");
      const selected = Array.isArray(picked) ? picked[0] : picked;
      if (!selected) throw new Error("Nenhum arquivo foi selecionado.");
      const name = fileNameFromUri(selected.uri);
      if (!/\.img$/i.test(name)) throw new Error("Arquivo incompatível: selecione um arquivo com extensão .img, preferencialmente gta3.img.");

      const appDirectory = new Directory(Paths.document, "mapperxpro-assets");
      if (!appDirectory.exists) appDirectory.create({ intermediates: true, idempotent: true });
      const localFile = new File(appDirectory, "gta3.img");
      if (localFile.exists) localFile.delete();
      setProgress({ phase: "opening", progress: 0.04, message: "Copiando o arquivo para o armazenamento do aplicativo…" });
      selected.copy(localFile);

      const next = await inspectGta3Img(localFile.uri, name, setProgress);
      await AsyncStorage.setItem(GTA3_REFERENCE_KEY, JSON.stringify({ uri: localFile.uri, displayName: name, importedAt: next.importedAt }));
      onCatalog(next);
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : "Não foi possível importar o GTA3.IMG.");
    } finally {
      setBusy(false);
    }
  };

  if (mandatory && !catalog) {
    return <View style={styles.blocker}><View style={styles.blockerCard}><View style={styles.icon}><Ionicons name="archive-outline" size={34} color="#c7ff3d" /></View><Text style={styles.eyebrow}>ASSET PIPELINE / OBRIGATÓRIO</Text><Text style={styles.title}>Importe o GTA3.IMG para começar</Text><Text style={styles.copy}>O MAPPER X PRO não libera a construção sem uma fonte real de modelos. Selecione o arquivo original do GTA San Andreas; o app vai ler o diretório IMG em blocos e não vai inventar miniaturas ou IDs.</Text><Pressable onPress={importFile} disabled={busy} style={[styles.primary, busy && styles.disabled]}><Ionicons name={busy ? "hourglass-outline" : "folder-open-outline"} size={18} color="#08100d" /><Text style={styles.primaryText}>{busy ? "IMPORTANDO…" : "IMPORTAR GTA3.IMG"}</Text></Pressable>{renderProgress(progress)}{error ? <Text style={styles.error}>{error}</Text> : null}<Text style={styles.hint}>O arquivo é copiado para o armazenamento interno para os próximos acessos. O renderer DFF/TXD só será usado quando estiver instalado no APK.</Text></View></View>;
  }

  return <View style={styles.bar}><View style={styles.barIcon}><Ionicons name="archive-outline" size={18} color="#c7ff3d" /></View><View style={styles.barText}><Text style={styles.barTitle}>{catalog ? catalog.displayName : restoring ? "Restaurando GTA3.IMG…" : "GTA3.IMG não carregado"}</Text><Text style={styles.barMeta}>{catalog ? `${catalog.format} · ${catalog.dffCount.toLocaleString("pt-BR")} DFF · ${catalog.txdCount.toLocaleString("pt-BR")} TXD · ${catalog.identifiedIdCount.toLocaleString("pt-BR")} IDs numéricos` : "Selecione o arquivo original para liberar o editor."}</Text></View><Pressable onPress={importFile} disabled={busy} style={[styles.replace, busy && styles.disabled]}><Ionicons name={busy ? "hourglass-outline" : "swap-horizontal-outline"} size={14} color="#c7ff3d" /><Text style={styles.replaceText}>{busy ? "LENDO…" : "SUBSTITUIR GTA3.IMG"}</Text></Pressable>{busy ? <View style={styles.inlineProgress}>{renderProgress(progress)}</View> : null}{error ? <Text style={styles.inlineError}>{error}</Text> : null}</View>;
}

function renderProgress(progress: Gta3ImgProgress | null) {
  if (!progress) return null;
  return <View style={styles.progressWrap}><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(progress.progress * 100)}%` }]} /></View><Text style={styles.progressText}>{Math.round(progress.progress * 100)}% · {progress.message}</Text></View>;
}

const styles = StyleSheet.create({
  blocker: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#080e14" },
  blockerCard: { width: "min(720px, 100%)", maxWidth: 720, padding: 28, borderRadius: 22, backgroundColor: "#101923", borderWidth: 1, borderColor: "#34504e", alignItems: "center", gap: 12 },
  icon: { width: 70, height: 70, borderRadius: 18, backgroundColor: "#1a2d22", borderWidth: 1, borderColor: "#58753a", alignItems: "center", justifyContent: "center", marginBottom: 3 },
  eyebrow: { color: "#c7ff3d", fontSize: 9, fontWeight: "900", letterSpacing: 1.5 },
  title: { color: "#eef5fa", fontSize: 24, fontWeight: "900", textAlign: "center" },
  copy: { maxWidth: 570, color: "#91a8b4", fontSize: 12, lineHeight: 18, textAlign: "center" },
  primary: { height: 48, paddingHorizontal: 20, borderRadius: 11, backgroundColor: "#c7ff3d", flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  primaryText: { color: "#08100d", fontSize: 11, fontWeight: "900", letterSpacing: 0.7 },
  disabled: { opacity: 0.55 },
  hint: { maxWidth: 590, color: "#607987", fontSize: 10, lineHeight: 15, textAlign: "center", marginTop: 4 },
  error: { color: "#ff7a9b", maxWidth: 620, fontSize: 11, lineHeight: 16, textAlign: "center" },
  progressWrap: { width: "100%", maxWidth: 620, gap: 6, marginTop: 2 },
  progressTrack: { height: 7, borderRadius: 99, backgroundColor: "#20313c", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 99, backgroundColor: "#c7ff3d" },
  progressText: { color: "#a9bdc9", fontSize: 10, textAlign: "center" },
  bar: { minHeight: 52, borderRadius: 13, backgroundColor: "#101923", borderWidth: 1, borderColor: "#2a4651", paddingHorizontal: 12, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 9, position: "relative" },
  barIcon: { width: 32, height: 32, borderRadius: 9, backgroundColor: "#1a2d22", alignItems: "center", justifyContent: "center" },
  barText: { flex: 1 },
  barTitle: { color: "#e6f0f3", fontSize: 11, fontWeight: "900" },
  barMeta: { color: "#708896", fontSize: 8, marginTop: 3 },
  replace: { height: 31, paddingHorizontal: 10, borderRadius: 8, backgroundColor: "#172a1d", borderWidth: 1, borderColor: "#3b5b39", flexDirection: "row", alignItems: "center", gap: 5 },
  replaceText: { color: "#c7ff3d", fontSize: 8, fontWeight: "900" },
  inlineProgress: { position: "absolute", left: 12, right: 12, bottom: -28, zIndex: 4, backgroundColor: "#101923", borderRadius: 8, padding: 7, borderWidth: 1, borderColor: "#2a4651" },
  inlineError: { position: "absolute", left: 12, right: 12, bottom: -40, color: "#ff7a9b", fontSize: 9, backgroundColor: "#24131b", padding: 6, borderRadius: 7, zIndex: 5 },
});
