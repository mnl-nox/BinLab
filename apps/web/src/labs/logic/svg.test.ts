import { describe, expect, it } from "vitest";
import type { CircuitComponent, CircuitWire } from "./circuit";
import { buildCircuitSvg } from "./svg";

const components: CircuitComponent[] = [
  { id: 1, kind: "INPUT", inputCount: 0, value: 1, x: 20, y: 30 },
  { id: 2, kind: "AND", inputCount: 2, value: 2, x: 300, y: 100 },
  { id: 3, kind: "OUTPUT", inputCount: 1, value: 2, x: 600, y: 100 },
];
const wires: CircuitWire[] = [
  { sourceId: 1, destinationId: 2, destinationPin: 0 },
  { sourceId: 2, destinationId: 3, destinationPin: 0 },
];

describe("SVG circuit export", () => {
  it("serializes a deterministic, self-contained circuit diagram", () => {
    const svg = buildCircuitSvg({ components, wires, width: 940, height: 470 });
    expect(svg).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg" width="940" height="470"');
    expect(svg).toContain("<title>BinLab circuit analysis</title>");
    expect(svg).toContain("Components: 3; connections: 2.");
    expect(svg.match(/<path /g)).toHaveLength(3);
    expect(svg).toContain(">AND</text>");
    expect(svg).toContain("1 · HIGH");
  });

  it("marks active wires and exports evaluated output values", () => {
    const svg = buildCircuitSvg({
      components,
      wires,
      values: { 1: 1, 2: 0, 3: 0 },
      activeWireIds: ["1:2:0"],
      width: 940,
      height: 470,
    });
    expect(svg).toContain('stroke="#22c55e"');
    expect(svg).toContain("0 · LOW");
  });

  it("rejects invalid or excessive canvas dimensions", () => {
    expect(() => buildCircuitSvg({ components, wires, width: 0, height: 470 })).toThrow(/Dimensões/);
    expect(() => buildCircuitSvg({ components, wires, width: 20000, height: 470 })).toThrow(/Dimensões/);
  });
});
