import { describe, expect, it } from "vitest";

import { createDefaultProject, exportPawn, LIBRARY, projectPoint } from "../lib/mapper/model";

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
});
