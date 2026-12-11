import type { CircuitComponent, CircuitWire, GateKind } from "./circuit";

export type CircuitTemplate = {
  id: string;
  name: string;
  description: string;
  components: CircuitComponent[];
  wires: CircuitWire[];
};

const component = (
  id: number,
  kind: GateKind,
  x: number,
  y: number,
  value: 0 | 1 | 2 = 2,
): CircuitComponent => ({
  id,
  kind,
  inputCount: kind === "INPUT" ? 0 : kind === "NOT" || kind === "OUTPUT" ? 1 : 2,
  value: kind === "INPUT" ? value : 2,
  x,
  y,
});

const wire = (sourceId: number, destinationId: number, destinationPin: number): CircuitWire => ({
  sourceId,
  destinationId,
  destinationPin,
});

export const circuitTemplates: CircuitTemplate[] = [
  {
    id: "half-adder",
    name: "Half adder",
    description: "Soma dois bits e produz SUM e CARRY.",
    components: [
      component(1, "INPUT", 40, 45, 0), component(2, "INPUT", 40, 210, 0),
      component(3, "XOR", 360, 45), component(4, "AND", 360, 210),
      component(5, "OUTPUT", 700, 45), component(6, "OUTPUT", 700, 210),
    ],
    wires: [
      wire(1, 3, 0), wire(2, 3, 1), wire(1, 4, 0), wire(2, 4, 1),
      wire(3, 5, 0), wire(4, 6, 0),
    ],
  },
  {
    id: "full-adder",
    name: "Full adder",
    description: "Soma A, B e carry-in com duas etapas XOR/AND/OR.",
    components: [
      component(1, "INPUT", 35, 30, 0), component(2, "INPUT", 35, 185, 0),
      component(3, "INPUT", 35, 340, 0),
      component(4, "XOR", 280, 70), component(5, "XOR", 535, 55),
      component(6, "AND", 280, 260), component(7, "AND", 535, 250),
      component(8, "OR", 790, 265),
      component(9, "OUTPUT", 1010, 55), component(10, "OUTPUT", 1010, 265),
    ],
    wires: [
      wire(1, 4, 0), wire(2, 4, 1),
      wire(4, 5, 0), wire(3, 5, 1),
      wire(1, 6, 0), wire(2, 6, 1),
      wire(4, 7, 0), wire(3, 7, 1),
      wire(6, 8, 0), wire(7, 8, 1),
      wire(5, 9, 0), wire(8, 10, 0),
    ],
  },
  {
    id: "mux-2to1",
    name: "MUX 2:1",
    description: "Seleciona A ou B usando SEL.",
    components: [
      component(1, "INPUT", 35, 25, 0), component(2, "INPUT", 35, 185, 0),
      component(3, "INPUT", 35, 345, 0),
      component(4, "NOT", 280, 345), component(5, "AND", 535, 55),
      component(6, "AND", 535, 260), component(7, "OR", 790, 160),
      component(8, "OUTPUT", 1010, 160),
    ],
    wires: [
      wire(3, 4, 0), wire(1, 5, 0), wire(4, 5, 1),
      wire(2, 6, 0), wire(3, 6, 1), wire(5, 7, 0),
      wire(6, 7, 1), wire(7, 8, 0),
    ],
  },
  {
    id: "decoder-2to4",
    name: "Decoder 2:4",
    description: "Decodifica dois bits em quatro saídas one-hot.",
    components: [
      component(1, "INPUT", 30, 75, 0), component(2, "INPUT", 30, 250, 0),
      component(3, "NOT", 270, 75), component(4, "NOT", 270, 250),
      component(5, "AND", 535, 20), component(6, "AND", 535, 155),
      component(7, "AND", 535, 290), component(8, "AND", 535, 425),
      component(9, "OUTPUT", 790, 20), component(10, "OUTPUT", 790, 155),
      component(11, "OUTPUT", 790, 290), component(12, "OUTPUT", 790, 425),
    ],
    wires: [
      wire(1, 3, 0), wire(2, 4, 0),
      wire(3, 5, 0), wire(4, 5, 1),
      wire(3, 6, 0), wire(2, 6, 1),
      wire(1, 7, 0), wire(4, 7, 1),
      wire(1, 8, 0), wire(2, 8, 1),
      wire(5, 9, 0), wire(6, 10, 0),
      wire(7, 11, 0), wire(8, 12, 0),
    ],
  },
];

export function loadCircuitTemplate(id: string): CircuitTemplate | null {
  const template = circuitTemplates.find((item) => item.id === id);
  if (!template) return null;
  return {
    ...template,
    components: template.components.map((item) => ({ ...item })),
    wires: template.wires.map((item) => ({ ...item })),
  };
}
