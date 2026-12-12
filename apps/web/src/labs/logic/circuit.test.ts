import { describe, expect, it } from "vitest";
import { evaluateCircuit, type CircuitComponent, type CircuitWire } from "./circuit";

function xorCircuit(a: 0 | 1, b: 0 | 1): {
  components: CircuitComponent[];
  wires: CircuitWire[];
} {
  return {
    components: [
      { id: 1, kind: "INPUT", inputCount: 0, value: a, x: 40, y: 80 },
      { id: 2, kind: "INPUT", inputCount: 0, value: b, x: 40, y: 220 },
      { id: 3, kind: "XOR", inputCount: 2, value: 2, x: 320, y: 150 },
      { id: 4, kind: "OUTPUT", inputCount: 1, value: 2, x: 620, y: 150 },
    ],
    wires: [
      { sourceId: 1, destinationId: 3, destinationPin: 0 },
      { sourceId: 2, destinationId: 3, destinationPin: 1 },
      { sourceId: 3, destinationId: 4, destinationPin: 0 },
    ],
  };
}

describe("combinational circuit domain", () => {
  it("evaluates XOR through a graph", () => {
    const circuit = xorCircuit(1, 0);
    const result = evaluateCircuit(circuit.components, circuit.wires);
    expect(result.values[4]).toBe(1);
    expect(result.order).toEqual([1, 2, 3, 4]);
  });

  it("evaluates all XOR input combinations", () => {
    const outputFor = (a: 0 | 1, b: 0 | 1) => {
      const circuit = xorCircuit(a, b);
      return evaluateCircuit(circuit.components, circuit.wires).values[4];
    };
    expect(outputFor(0, 0)).toBe(0);
    expect(outputFor(0, 1)).toBe(1);
    expect(outputFor(1, 0)).toBe(1);
    expect(outputFor(1, 1)).toBe(0);
  });

  it("uses controlling values with UNKNOWN", () => {
    const components: CircuitComponent[] = [
      { id: 1, kind: "INPUT", inputCount: 0, value: 0, x: 0, y: 0 },
      { id: 2, kind: "INPUT", inputCount: 0, value: 2, x: 0, y: 0 },
      { id: 3, kind: "AND", inputCount: 2, value: 2, x: 0, y: 0 },
    ];
    const wires: CircuitWire[] = [
      { sourceId: 1, destinationId: 3, destinationPin: 0 },
      { sourceId: 2, destinationId: 3, destinationPin: 1 },
    ];
    expect(evaluateCircuit(components, wires).values[3]).toBe(0);
  });


  it("propagates UNKNOWN through XOR and resolves controlling OR values", () => {
    const xor: CircuitComponent[] = [
      { id: 1, kind: "INPUT", inputCount: 0, value: 2, x: 0, y: 0 },
      { id: 2, kind: "INPUT", inputCount: 0, value: 1, x: 0, y: 0 },
      { id: 3, kind: "XOR", inputCount: 2, value: 2, x: 0, y: 0 },
    ];
    const wires: CircuitWire[] = [
      { sourceId: 1, destinationId: 3, destinationPin: 0 },
      { sourceId: 2, destinationId: 3, destinationPin: 1 },
    ];
    expect(evaluateCircuit(xor, wires).values[3]).toBe(2);
    xor[2] = { ...xor[2], kind: "OR" };
    expect(evaluateCircuit(xor, wires).values[3]).toBe(1);
  });

  it("rejects multiple drivers", () => {
    const circuit = xorCircuit(1, 0);
    circuit.wires.push({ sourceId: 2, destinationId: 3, destinationPin: 0 });
    expect(() => evaluateCircuit(circuit.components, circuit.wires)).toThrow(/Multiple drivers/);
  });

  it("rejects unconnected input pins", () => {
    const circuit = xorCircuit(1, 0);
    circuit.wires.pop();
    expect(() => evaluateCircuit(circuit.components, circuit.wires)).toThrow(/unconnected input pin/);
  });

  it("rejects combinational cycles", () => {
    const components: CircuitComponent[] = [
      { id: 1, kind: "NOT", inputCount: 1, value: 2, x: 0, y: 0 },
      { id: 2, kind: "NOT", inputCount: 1, value: 2, x: 0, y: 0 },
    ];
    const wires: CircuitWire[] = [
      { sourceId: 1, destinationId: 2, destinationPin: 0 },
      { sourceId: 2, destinationId: 1, destinationPin: 0 },
    ];
    expect(() => evaluateCircuit(components, wires)).toThrow(/cycle/i);
  });
});
