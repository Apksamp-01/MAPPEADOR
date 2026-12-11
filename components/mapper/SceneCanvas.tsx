import { Ionicons } from "@expo/vector-icons";
import { useMemo, useRef } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { G, Line, Polygon, Rect, Text as SvgText } from "react-native-svg";

import { CATEGORY_COLORS, projectPoint, type MapObject, type Vec3 } from "@/lib/mapper/model";

type SceneCanvasProps = {
  objects: MapObject[];
  selectedIds: string[];
  onSelect: (uid: string, additive: boolean) => void;
  onDragStart: (uid: string) => void;
  onDrag: (uid: string, dx: number, dy: number) => void;
  onDragEnd: () => void;
  onFocusOrigin: () => void;
};

function SceneObjectMarker({
  object,
  selected,
  onSelect,
  onDragStart,
  onDrag,
  onDragEnd,
}: {
  object: MapObject;
  selected: boolean;
  onSelect: (uid: string, additive: boolean) => void;
  onDragStart: (uid: string) => void;
  onDrag: (uid: string, dx: number, dy: number) => void;
  onDragEnd: () => void;
}) {
  const point = projectPoint(object.position);
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          onSelect(object.uid, false);
          onDragStart(object.uid);
        },
        onPanResponderMove: (_, gesture) => {
          onDrag(object.uid, gesture.dx / 2.8, -gesture.dy / 2.8);
        },
        onPanResponderRelease: onDragEnd,
        onPanResponderTerminate: onDragEnd,
      }),
    [object.uid, onDrag, onDragEnd, onDragStart, onSelect],
  );

  const size = Math.max(34, Math.min(72, 42 * object.scale));
  const color = object.color || CATEGORY_COLORS[object.category];

  return (
    <View
      style={[
        styles.marker,
        {
          left: point.x - size / 2,
          top: point.y - size / 2 - 18,
          width: size,
          height: size,
          zIndex: selected ? 20 : Math.round(object.position.z + 5),
        },
      ]}
      {...responder.panHandlers}
    >
      <Pressable
        onPress={() => onSelect(object.uid, false)}
        style={({ pressed }) => [
          styles.markerButton,
          { borderColor: selected ? "#c7ff3d" : color, backgroundColor: `${color}24` },
          pressed && styles.markerPressed,
        ]}
      >
        <View style={[styles.markerTop, { backgroundColor: color }]} />
        <Text numberOfLines={1} style={styles.markerId}>
          {object.modelId}
        </Text>
        {selected ? <View style={styles.selectionDot} /> : null}
      </Pressable>
    </View>
  );
}

export function SceneCanvas({
  objects,
  selectedIds,
  onSelect,
  onDragStart,
  onDrag,
  onDragEnd,
  onFocusOrigin,
}: SceneCanvasProps) {
  const grid = useMemo(() => Array.from({ length: 17 }, (_, index) => index * 50), []);
  const selected = selectedIds.length;
  const dragAnchor = useRef<Vec3 | null>(null);

  return (
    <View style={styles.canvasShell}>
      <Svg width="100%" height="100%" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice">
        <Rect x="0" y="0" width="800" height="520" fill="#0c1119" />
        <G opacity={0.38}>
          {grid.map((offset) => (
            <Line key={`h-${offset}`} x1="0" y1={offset} x2="800" y2={offset} stroke="#1f3040" strokeWidth="1" />
          ))}
          {grid.map((offset) => (
            <Line key={`v-${offset}`} x1={offset} y1="0" x2={offset} y2="520" stroke="#1f3040" strokeWidth="1" />
          ))}
        </G>
        <G opacity={0.55}>
          <Line x1="400" y1="250" x2="740" y2="250" stroke="#62d7ff" strokeWidth="2" />
          <Line x1="400" y1="250" x2="110" y2="250" stroke="#b891ff" strokeWidth="2" />
          <Line x1="400" y1="250" x2="400" y2="65" stroke="#c7ff3d" strokeWidth="2" />
          <SvgText x="748" y="246" fill="#62d7ff" fontSize="12" fontWeight="700">X</SvgText>
          <SvgText x="96" y="246" fill="#b891ff" fontSize="12" fontWeight="700">Y</SvgText>
          <SvgText x="407" y="58" fill="#c7ff3d" fontSize="12" fontWeight="700">Z</SvgText>
        </G>
        <G opacity={0.16}>
          <Polygon points="400,250 720,250 400,410 80,250" fill="#163045" />
          <Polygon points="400,250 720,250 400,90 80,250" fill="none" stroke="#62d7ff" strokeDasharray="4 8" />
        </G>
      </Svg>

      <View style={styles.canvasChrome} pointerEvents="box-none">
        <View style={styles.canvasTitleRow}>
          <View style={styles.canvasTitleBlock}>
            <Text style={styles.canvasEyebrow}>EDITOR 3D / VIEWPORT</Text>
            <Text style={styles.canvasTitle}>Cena em tempo real</Text>
          </View>
          <Pressable onPress={onFocusOrigin} style={styles.originButton}>
            <Ionicons name="locate-outline" size={15} color="#c7ff3d" />
            <Text style={styles.originButtonText}>ORIGEM</Text>
          </Pressable>
        </View>
        <View style={styles.canvasLegend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: "#c7ff3d" }]} /><Text style={styles.legendText}>{selected} selecionado(s)</Text></View>
          <View style={styles.legendItem}><Ionicons name="move-outline" size={13} color="#7f96aa" /><Text style={styles.legendText}>arraste para mover</Text></View>
        </View>
      </View>

      {objects.map((object) => (
        <SceneObjectMarker
          key={object.uid}
          object={object}
          selected={selectedIds.includes(object.uid)}
          onSelect={onSelect}
          onDragStart={onDragStart}
          onDrag={onDrag}
          onDragEnd={onDragEnd}
        />
      ))}

      <View style={styles.axisBadge}>
        <Text style={styles.axisBadgeText}>X <Text style={{ color: "#62d7ff" }}>H</Text>  Y <Text style={{ color: "#b891ff" }}>V</Text>  Z <Text style={{ color: "#c7ff3d" }}>ALT</Text></Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvasShell: { flex: 1, overflow: "hidden", borderRadius: 18, borderWidth: 1, borderColor: "#1c2b39", backgroundColor: "#0c1119", position: "relative", minHeight: 380 },
  canvasChrome: { position: "absolute", top: 18, left: 20, right: 20, bottom: 16, justifyContent: "space-between" },
  canvasTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  canvasTitleBlock: { gap: 4 },
  canvasEyebrow: { color: "#6e8295", fontSize: 10, letterSpacing: 1.6, fontWeight: "800" },
  canvasTitle: { color: "#eef5fa", fontSize: 18, fontWeight: "800" },
  originButton: { flexDirection: "row", gap: 6, alignItems: "center", paddingHorizontal: 11, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: "#2f4c38", backgroundColor: "#14211b" },
  originButtonText: { color: "#c7ff3d", fontSize: 10, fontWeight: "900", letterSpacing: 0.7 },
  canvasLegend: { flexDirection: "row", alignItems: "center", gap: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 7, height: 7, borderRadius: 99 },
  legendText: { color: "#6e8295", fontSize: 10, fontWeight: "700" },
  marker: { position: "absolute", alignItems: "center", justifyContent: "center" },
  markerButton: { flex: 1, width: "100%", height: "100%", borderWidth: 2, borderRadius: 12, alignItems: "center", justifyContent: "center", overflow: "hidden", shadowColor: "#c7ff3d", shadowOpacity: 0.16, shadowRadius: 10, elevation: 4 },
  markerPressed: { opacity: 0.65, transform: [{ scale: 0.94 }] },
  markerTop: { position: "absolute", top: 0, left: 0, right: 0, height: 4 },
  markerId: { color: "#e8f1f5", fontSize: 9, fontWeight: "900", letterSpacing: -0.2 },
  selectionDot: { position: "absolute", bottom: 5, width: 5, height: 5, backgroundColor: "#c7ff3d", borderRadius: 99 },
  axisBadge: { position: "absolute", bottom: 18, right: 20, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, backgroundColor: "#111c27dd", borderWidth: 1, borderColor: "#253c4e" },
  axisBadgeText: { color: "#9eb0bd", fontSize: 9, fontWeight: "900", letterSpacing: 0.6 },
});
