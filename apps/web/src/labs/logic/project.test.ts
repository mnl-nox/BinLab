import { describe, expect, it } from "vitest";
import { parseProject, serializeProject } from "./project";
import type { CircuitComponent, CircuitWire } from "./circuit";

const components: CircuitComponent[] = [
  { id: 1, kind: "INPUT", inputCount: 0, value: 1, x: 20, y: 30 },
  { id: 2, kind: "INPUT", inputCount: 0, value: 0, x: 20, y: 170 },
  { id: 3, kind: "AND", inputCount: 2, value: 2, x: 300, y: 100 },
  { id: 4, kind: "OUTPUT", inputCount: 1, value: 2, x: 600, y: 100 },
];
const wires: CircuitWire[] = [
  { sourceId: 1, destinationId: 3, destinationPin: 0 },
  { sourceId: 2, destinationId: 3, destinationPin: 1 },
  { sourceId: 3, destinationId: 4, destinationPin: 0 },
];

describe("BinLab project format", () => {
  it("round-trips a valid project", () => {
    const source = serializeProject("AND example", components, wires);
    const parsed = parseProject(source);
    expect(parsed.name).toBe("AND example");
    expect(parsed.components).toEqual(components);
    expect(parsed.wires).toEqual(wires);
    expect(parsed.schemaVersion).toBe(1);
  });

  it("rejects malformed JSON and unsupported schema versions", () => {
    expect(() => parseProject("{")).toThrow(/JSON inválido/);
    expect(() => parseProject(JSON.stringify({
      format: "binlab-circuit", schemaVersion: 99, name: "future",
      components, wires,
    }))).toThrow(/não suportada/);
  });

  it("rejects duplicate component identifiers", () => {
    const invalid = [...components, { ...components[0], x: 900 }];
    expect(() => serializeProject("duplicate", invalid, wires)).toThrow(/duplicado/);
  });

  it("rejects multiple drivers on the same input pin", () => {
    const invalidWires = [...wires, { sourceId: 2, destinationId: 3, destinationPin: 0 }];
    expect(() => serializeProject("drivers", components, invalidWires)).toThrow(/Mais de um driver/);
  });

  it("rejects dangling references and invalid pins", () => {
    expect(() => serializeProject("dangling", components, [
      { sourceId: 999, destinationId: 3, destinationPin: 0 },
    ])).toThrow(/inexistente/);
    expect(() => serializeProject("pin", components, [
      { sourceId: 1, destinationId: 3, destinationPin: 8 },
    ])).toThrow(/Pino de destino inválido/);
  });

  it("rejects invalid component values and oversized files", () => {
    const invalid = components.map((component) =>
      component.id === 1 ? { ...component, value: 9 as 0 | 1 | 2 } : component,
    );
    expect(() => serializeProject("invalid", invalid, wires)).toThrow(/Nível lógico inválido/);
    expect(() => parseProject(" ".repeat(1024 * 1024 + 1))).toThrow(/excede o limite/);
  });
});
