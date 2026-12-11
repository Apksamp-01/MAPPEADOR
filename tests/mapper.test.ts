import { describe, expect, it } from "vitest";

import { createDefaultProject, exportPawn, LIBRARY, projectPoint } from "../lib/mapper/model";
import { parseImgDirectoryBuffer } from "../lib/mapper/gta3img-parser";

describe("MAPPER X PRO mapper domain", () => {
  it("creates a usable initial project with real SA-MP object data", () => {
    const project = createDefaultProject();
    expect(project.objects.length).toBeGreaterThan(0);
    expect(project.objects[0]).toMatchObject({ modelId: 19377, category: "Bases Staff" });
    expect(project.objects[0].position).toEqual({ x: -8, y: -4, z: 0 });
  });

  it("projects world coordinates into a stable isometric viewport", () => {
    const origin = projectPoint({ x: 0, y: 0, z: 0 });
    const elevated = projectPoint({ x: 0, y: 0, z: 10 });
    expect(origin).toEqual({ x: 400, y: 255 });
    expect(elevated.y).toBeLessThan(origin.y);
  });

  it("exports native and dynamic Pawn calls with complete transforms", () => {
    const project = createDefaultProject();
    const dynamic = exportPawn(project);
    expect(dynamic).toContain("CreateDynamicObject(19377");
    expect(dynamic).toContain("// ===== BASES STAFF =====");
    expect(dynamic).toContain("-8.0, -4.0, 0.0, 0.0, 0.0, 0.0");

    project.useDynamicObjects = false;
    const native = exportPawn(project);
    expect(native).toContain("CreateObject(19377");
    expect(native).not.toContain("CreateDynamicObject");
  });

  it("keeps library IDs unique for search and favorite persistence", () => {
    const ids = LIBRARY.map((item) => item.modelId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LIBRARY.some((item) => item.name.includes("Portal MX"))).toBe(true);
  });

  it("parses real IMG directory entries without loading model payloads", () => {
    const directory = new Uint8Array(32 * 2);
    const view = new DataView(directory.buffer);
    view.setUint32(0, 2, true);
    view.setUint32(4, 3, true);
    new TextEncoder().encodeInto("1234.dff", directory.subarray(8, 32));
    view.setUint32(32, 5, true);
    view.setUint32(36, 2, true);
    new TextEncoder().encodeInto("1234.txd", directory.subarray(40, 64));
    expect(parseImgDirectoryBuffer(directory, 7 * 2048)).toEqual([
      { name: "1234.dff", offset: 4096, size: 6144 },
      { name: "1234.txd", offset: 10240, size: 4096 },
    ]);
  });

  it("rejects IMG directory entries that point outside the selected file", () => {
    const directory = new Uint8Array(32);
    const view = new DataView(directory.buffer);
    view.setUint32(0, 8, true);
    view.setUint32(4, 4, true);
    new TextEncoder().encodeInto("broken.dff", directory.subarray(8, 32));
    expect(() => parseImgDirectoryBuffer(directory, 10 * 2048)).toThrow("fora do arquivo");
  });

  it("exports scene coordinates relative to the selected San Andreas location", () => {
    const project = createDefaultProject();
    project.worldLocation = "Los Santos";
    project.worldOrigin = { x: 2490, y: -1680, z: 20 };
    expect(exportPawn(project)).toContain("2482.0, -1684.0, 20.0");
    expect(exportPawn(project)).toContain("// Local: Los Santos");
  });
});
