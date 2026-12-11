import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { LIBRARY, objectsFromKit, type MapObject } from "@/lib/mapper/model";

type BaseBuilderPanelProps = { onBuild: (objects: MapObject[], kitName: string) => void };

const get = (modelId: number) => LIBRARY.find((item) => item.modelId === modelId)!;
const KITS = [
  { id: "staff", title: "Base Staff Alpha", tag: "STAFF", description: "Perímetro, portão, recepção e iluminação em um kit pronto.", color: "#c7ff3d", objects: objectsFromKit([{ item: get(19377), position: { x: -8, y: -3, z: 0 } }, { item: get(19378), position: { x: 8, y: -3, z: 0 }, rotation: { x: 0, y: 0, z: 90 } }, { item: get(17000), position: { x: -5, y: 5, z: 0 } }, { item: get(19701), position: { x: 5, y: 5, z: 0 } }]) },
  { id: "police", title: "Unidade Policial", tag: "POLICE", description: "Delegacia compacta com portão blindado e terminal RP.", color: "#62d7ff", objects: objectsFromKit([{ item: get(19379), position: { x: -5, y: 0, z: 0 } }, { item: get(19425), position: { x: 9, y: 1, z: 0 } }, { item: get(17001), position: { x: 0, y: 7, z: 0 } }]) },
  { id: "commercial", title: "Hub Comercial", tag: "COMMERCE", description: "Galeria, loja e praça para cenas urbanas premium.", color: "#ff7bd4", objects: objectsFromKit([{ item: get(19612), position: { x: -9, y: 0, z: 0 } }, { item: get(19611), position: { x: 9, y: 0, z: 0 } }, { item: get(19700), position: { x: 0, y: 10, z: 0 } }]) },
];

export function BaseBuilderPanel({ onBuild }: BaseBuilderPanelProps) {
  return (
    <View style={styles.panel}>
      <View style={styles.header}><View><Text style={styles.eyebrow}>WORKFLOW / RAPID BUILD</Text><Text style={styles.title}>Base Builder</Text></View><View style={styles.spark}><Ionicons name="flash" size={15} color="#c7ff3d" /></View></View>
      <View style={styles.hero}><Text style={styles.heroTitle}>Construa o esqueleto.</Text><Text style={styles.heroCopy}>Kits modulares editáveis para começar uma base comercial sem procurar cada objeto manualmente.</Text></View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {KITS.map((kit) => <View key={kit.id} style={styles.kitCard}><View style={[styles.kitStripe, { backgroundColor: kit.color }]} /><View style={styles.kitBody}><View style={styles.kitTitleRow}><Text style={styles.kitTag}>{kit.tag}</Text><Text style={styles.kitCount}>{kit.objects.length} objetos</Text></View><Text style={styles.kitTitle}>{kit.title}</Text><Text style={styles.kitDescription}>{kit.description}</Text><Pressable onPress={() => onBuild(kit.objects.map((object) => ({ ...object, uid: `${object.uid}-${Date.now()}` })), kit.title)} style={({ pressed }) => [styles.buildButton, pressed && { opacity: 0.65 }]}><Ionicons name="construct-outline" size={14} color="#08100d" /><Text style={styles.buildText}>INSERIR KIT NA CENA</Text></Pressable></View></View>)}
      </ScrollView>
      <View style={styles.footer}><Ionicons name="layers-outline" size={14} color="#6f8796" /><Text style={styles.footerText}>Cada kit permanece editável no inspector</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: 270, backgroundColor: "#101923", borderRadius: 18, borderWidth: 1, borderColor: "#1c2b39", overflow: "hidden" },
  header: { paddingHorizontal: 16, paddingTop: 17, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  eyebrow: { color: "#6d8495", fontSize: 9, fontWeight: "900", letterSpacing: 1.35 },
  title: { color: "#eef5fa", fontSize: 17, fontWeight: "900", marginTop: 3 },
  spark: { width: 29, height: 29, borderRadius: 9, backgroundColor: "#21341f", borderWidth: 1, borderColor: "#49653d", alignItems: "center", justifyContent: "center" },
  hero: { marginHorizontal: 13, padding: 12, borderRadius: 11, backgroundColor: "#14231c", borderWidth: 1, borderColor: "#2b4d37", gap: 5 },
  heroTitle: { color: "#c7ff3d", fontSize: 13, fontWeight: "900" },
  heroCopy: { color: "#78958a", fontSize: 9, lineHeight: 14 },
  list: { padding: 13, gap: 9 },
  kitCard: { borderRadius: 12, backgroundColor: "#14212b", borderWidth: 1, borderColor: "#203744", flexDirection: "row", overflow: "hidden" },
  kitStripe: { width: 4 },
  kitBody: { padding: 11, flex: 1, gap: 6 },
  kitTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  kitTag: { color: "#7e99a7", fontSize: 8, fontWeight: "900", letterSpacing: 1.1 },
  kitCount: { color: "#5e7a89", fontSize: 8, fontWeight: "800" },
  kitTitle: { color: "#edf4f6", fontSize: 12, fontWeight: "900" },
  kitDescription: { color: "#748b98", fontSize: 9, lineHeight: 14 },
  buildButton: { height: 31, borderRadius: 8, backgroundColor: "#c7ff3d", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 3 },
  buildText: { color: "#08100d", fontSize: 9, fontWeight: "900", letterSpacing: 0.6 },
  footer: { borderTopWidth: 1, borderTopColor: "#1b2b37", paddingHorizontal: 14, paddingVertical: 11, flexDirection: "row", gap: 6, alignItems: "center" },
  footerText: { color: "#617887", fontSize: 9, fontWeight: "700" },
});
