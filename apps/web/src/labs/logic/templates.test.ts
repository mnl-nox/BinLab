import { describe, expect, it } from "vitest";
import { evaluateCircuit } from "./circuit";
import { circuitTemplates, loadCircuitTemplate } from "./templates";

function runTemplate(id: string, inputs: Record<number, 0 | 1>) {
  const template = loadCircuitTemplate(id);
  if (!template) throw new Error("Unknown template: " + id);
  const components = template.components.map((component) => ({
    ...component,
    value: component.kind === "INPUT" ? (inputs[component.id] ?? 0) : component.value,
  }));
  return evaluateCircuit(components, template.wires).values;
}

describe("reference circuit templates", () => {
  it("contains independent, cloneable templates", () => {
    const first = loadCircuitTemplate("half-adder");
    const second = loadCircuitTemplate("half-adder");
    expect(first).not.toBeNull();
    expect(first?.components).not.toBe(second?.components);
    expect(circuitTemplates).toHaveLength(6);
  });

  it("evaluates all half-adder combinations", () => {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        const result = runTemplate("half-adder", { 1: a, 2: b });
        expect(result[5]).toBe((a ^ b));
        expect(result[6]).toBe((a & b));
      }
    }
  });

  it("evaluates all full-adder combinations", () => {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        for (const carryIn of [0, 1] as const) {
          const result = runTemplate("full-adder", { 1: a, 2: b, 3: carryIn });
          const sum = a + b + carryIn;
          expect(result[9]).toBe(sum % 2);
          expect(result[10]).toBe(sum >= 2 ? 1 : 0);
        }
      }
    }
  });

  it("routes a 2:1 multiplexer according to select", () => {
    expect(runTemplate("mux-2to1", { 1: 0, 2: 1, 3: 0 })[8]).toBe(0);
    expect(runTemplate("mux-2to1", { 1: 0, 2: 1, 3: 1 })[8]).toBe(1);
  });

  it("decodes all two-bit values to one-hot outputs", () => {
    const expected = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
    for (let value = 0; value < 4; value += 1) {
      const result = runTemplate("decoder-2to4", { 1: (value >> 1) as 0 | 1, 2: (value & 1) as 0 | 1 });
      expect([result[9], result[10], result[11], result[12]]).toEqual(expected[value]);
    }
  });

  it("routes a 1:2 demultiplexer to exactly one output", () => {
    for (const data of [0, 1] as const) {
      for (const select of [0, 1] as const) {
        const result = runTemplate("demux-1to2", { 1: data, 2: select });
        expect(result[6]).toBe(select === 0 ? data : 0);
        expect(result[7]).toBe(select === 1 ? data : 0);
      }
    }
  });

  it("evaluates the 1-bit ALU operation selector and carry", () => {
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        for (const carryIn of [0, 1] as const) {
          const sum = (a ^ b ^ carryIn) as 0 | 1;
          const carry = (a + b + carryIn >= 2 ? 1 : 0) as 0 | 1;
          for (const [s1, s0, expected] of [
            [0, 0, a & b], [0, 1, a | b], [1, 0, sum], [1, 1, b],
          ] as const) {
            const result = runTemplate("alu-1bit", { 1: a, 2: b, 3: carryIn, 4: s1, 5: s0 });
            expect(result[23]).toBe(expected);
            expect(result[24]).toBe(carry);
          }
        }
      }
    }
  });

});