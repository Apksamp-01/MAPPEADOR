import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { CATEGORIES, LIBRARY, type LibraryItem, type ObjectCategory } from "@/lib/mapper/model";

type LibraryPanelProps = { favoriteIds: number[]; onAdd: (item: LibraryItem) => void; onToggleFavorite: (modelId: number) => void };

export function LibraryPanel({ favoriteIds, onAdd, onToggleFavorite }: LibraryPanelProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"Todas" | ObjectCategory>("Todas");
  const filtered = useMemo(() => LIBRARY.filter((item) => {
    const matchesCategory = category === "Todas" || item.category === category;
    const haystack = `${item.name} ${item.modelId} ${item.category}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  }), [category, query]);

  return (
    <View style={styles.panel}>
      <View style={styles.header}><View><Text style={styles.eyebrow}>ASSET LIBRARY</Text><Text style={styles.title}>Biblioteca</Text></View><View style={styles.countBadge}><Text style={styles.countText}>{filtered.length}</Text></View></View>
      <View style={styles.searchBox}><Ionicons name="search" size={15} color="#6f8796" /><TextInput value={query} onChangeText={setQuery} placeholder="Buscar nome ou ID..." placeholderTextColor="#5c7382" style={styles.searchInput} /></View>
      <FlatList horizontal showsHorizontalScrollIndicator={false} data={["Todas", ...CATEGORIES]} keyExtractor={(item) => item} contentContainerStyle={styles.categoryList} renderItem={({ item }) => <Pressable onPress={() => setCategory(item as "Todas" | ObjectCategory)} style={[styles.categoryChip, category === item && styles.categoryChipActive]}><Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item === "Todas" ? "TODAS" : item}</Text></Pressable>} />
      <FlatList data={filtered} keyExtractor={(item) => String(item.modelId)} showsVerticalScrollIndicator={false} contentContainerStyle={styles.itemList} renderItem={({ item }) => {
        const favorite = favoriteIds.includes(item.modelId);
        return <Pressable onPress={() => onAdd(item)} style={({ pressed }) => [styles.itemCard, pressed && styles.itemPressed]}><View style={[styles.itemStripe, { backgroundColor: item.color }]} /><View style={styles.itemContent}><View style={styles.itemTop}><Text numberOfLines={1} style={styles.itemName}>{item.name}</Text><Pressable onPress={() => onToggleFavorite(item.modelId)} hitSlop={8}><Ionicons name={favorite ? "star" : "star-outline"} size={15} color={favorite ? "#c7ff3d" : "#536c7b"} /></Pressable></View><Text numberOfLines={1} style={styles.itemDescription}>{item.description}</Text><View style={styles.itemMeta}><Text style={styles.itemCategory}>{item.category}</Text><Text style={styles.itemId}>ID {item.modelId}</Text></View></View><View style={styles.addButton}><Ionicons name="add" size={17} color="#c7ff3d" /></View></Pressable>;
      }} ListEmptyComponent={<View style={styles.empty}><Ionicons name="search-outline" size={24} color="#395262" /><Text style={styles.emptyText}>Nenhum objeto encontrado</Text></View>} />
      <View style={styles.footer}><Ionicons name="cloud-offline-outline" size={13} color="#6b8391" /><Text style={styles.footerText}>Biblioteca local · offline-first</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { width: 270, backgroundColor: "#101923", borderRadius: 18, borderWidth: 1, borderColor: "#1c2b39", overflow: "hidden" },
  header: { paddingHorizontal: 16, paddingTop: 17, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  eyebrow: { color: "#6d8495", fontSize: 9, fontWeight: "900", letterSpacing: 1.35 },
  title: { color: "#eef5fa", fontSize: 17, fontWeight: "900", marginTop: 3 },
  countBadge: { minWidth: 28, height: 24, borderRadius: 7, backgroundColor: "#1a2d22", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#385b38" },
  countText: { color: "#c7ff3d", fontSize: 11, fontWeight: "900" },
  searchBox: { marginHorizontal: 13, height: 36, borderRadius: 9, backgroundColor: "#0b131b", borderWidth: 1, borderColor: "#263d4b", flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 7 },
  searchInput: { flex: 1, color: "#dce7ec", fontSize: 11, padding: 0 },
  categoryList: { gap: 6, paddingHorizontal: 13, paddingVertical: 11 },
  categoryChip: { paddingHorizontal: 9, height: 25, borderRadius: 7, backgroundColor: "#172630", borderWidth: 1, borderColor: "#243b4b", justifyContent: "center" },
  categoryChipActive: { backgroundColor: "#283c1f", borderColor: "#58753a" },
  categoryText: { color: "#718795", fontSize: 9, fontWeight: "900" },
  categoryTextActive: { color: "#c7ff3d" },
  itemList: { paddingHorizontal: 13, paddingBottom: 10, gap: 8 },
  itemCard: { minHeight: 70, borderRadius: 11, backgroundColor: "#14212b", borderWidth: 1, borderColor: "#203744", flexDirection: "row", alignItems: "stretch", overflow: "hidden" },
  itemPressed: { opacity: 0.64, transform: [{ scale: 0.985 }] },
  itemStripe: { width: 4 },
  itemContent: { flex: 1, paddingHorizontal: 10, paddingVertical: 8, gap: 4 },
  itemTop: { flexDirection: "row", gap: 6, alignItems: "center" },
  itemName: { flex: 1, color: "#e8f0f3", fontSize: 11, fontWeight: "900" },
  itemDescription: { color: "#748b98", fontSize: 9, lineHeight: 13 },
  itemMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2 },
  itemCategory: { color: "#83a1ad", fontSize: 8, fontWeight: "800" },
  itemId: { color: "#c7ff3d", fontSize: 8, fontWeight: "900", fontFamily: "monospace" },
  addButton: { width: 35, alignItems: "center", justifyContent: "center", backgroundColor: "#182b22", borderLeftWidth: 1, borderLeftColor: "#2a4a36" },
  empty: { minHeight: 180, alignItems: "center", justifyContent: "center", gap: 8 },
  emptyText: { color: "#647c8b", fontSize: 10, fontWeight: "800" },
  footer: { borderTopWidth: 1, borderTopColor: "#1b2b37", paddingHorizontal: 14, paddingVertical: 11, flexDirection: "row", gap: 6, alignItems: "center" },
  footerText: { color: "#617887", fontSize: 9, fontWeight: "700" },
});
