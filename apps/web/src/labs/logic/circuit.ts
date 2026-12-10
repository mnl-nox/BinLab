export type GateKind =
  | "INPUT"
  | "OUTPUT"
  | "AND"
  | "OR"
  | "NOT"
  | "NAND"
  | "NOR"
  | "XOR"
  | "XNOR";

export type LogicValue = 0 | 1 | 2;

export type CircuitComponent = {
  id: number;
  kind: GateKind;
  inputCount: number;
  value: LogicValue;
  x: number;
  y: number;
};

export type CircuitWire = {
  sourceId: number;
  destinationId: number;
  destinationPin: number;
};

export type CircuitEvaluation = {
  values: Record<number, LogicValue>;
  order: number[];
};

export const MAX_COMPONENTS = 4096;
export const MAX_WIRES = 16384;
export const MAX_GATE_INPUTS = 8;

export function gateInputCount(kind: GateKind): number {
  if (kind === "INPUT") return 0;
  if (kind === "NOT" || kind === "OUTPUT") return 1;
  return 2;
}

export function evaluateGate(kind: GateKind, inputs: LogicValue[]): LogicValue {
  if (kind === "INPUT") throw new Error("Input components do not evaluate gate expressions.");
  if (inputs.length === 0 || inputs.length > MAX_GATE_INPUTS) {
    throw new Error("Invalid gate input count.");
  }
  if (kind === "OUTPUT") return inputs[0];

  if (kind === "NOT") {
    if (inputs.length !== 1) throw new Error("NOT requires exactly one input.");
    return inputs[0] === 2 ? 2 : inputs[0] === 1 ? 0 : 1;
  }

  if (inputs.length < 2) throw new Error(kind + " requires at least two inputs.");
  const hasLow = inputs.includes(0);
  const hasHigh = inputs.includes(1);
  const hasUnknown = inputs.includes(2);

  if (kind === "AND") return hasLow ? 0 : hasUnknown ? 2 : 1;
  if (kind === "NAND") return hasLow ? 1 : hasUnknown ? 2 : 0;
  if (kind === "OR") return hasHigh ? 1 : hasUnknown ? 2 : 0;
  if (kind === "NOR") return hasHigh ? 0 : hasUnknown ? 2 : 1;

  if (hasUnknown) return 2;
  const parity = inputs.reduce<number>((sum, value) => sum ^ value, 0);
  if (kind === "XOR") return parity as LogicValue;
  if (kind === "XNOR") return (parity ^ 1) as LogicValue;
  throw new Error("Unsupported gate type.");
}

export function evaluateCircuit(
  components: CircuitComponent[],
  wires: CircuitWire[],
): CircuitEvaluation {
  if (components.length === 0 || components.length > MAX_COMPONENTS) {
    throw new Error("Component count is outside the supported range.");
  }
  if (wires.length > MAX_WIRES) {
    throw new Error("Wire count exceeds the supported limit.");
  }

  const byId = new Map<number, CircuitComponent>();
  const indegree = new Map<number, number>();
  const adjacency = new Map<number, CircuitWire[]>();
  const drivenPins = new Set<string>();

  for (const component of components) {
    if (byId.has(component.id)) throw new Error("Duplicate component ID: " + component.id);
    if (!Number.isInteger(component.inputCount) ||
        component.inputCount < 0 ||
        component.inputCount > MAX_GATE_INPUTS) {
      throw new Error("Invalid input count for component " + component.id);
    }
    if (component.kind === "INPUT" && component.inputCount !== 0) {
      throw new Error("INPUT components cannot have input pins.");
    }
    if (component.kind === "NOT" && component.inputCount !== 1) {
      throw new Error("NOT requires exactly one input.");
    }
    if (component.kind === "OUTPUT" && component.inputCount !== 1) {
      throw new Error("OUTPUT requires exactly one input.");
    }
    if (component.kind !== "INPUT" && component.kind !== "NOT" &&
        component.kind !== "OUTPUT" && component.inputCount < 2) {
      throw new Error(component.kind + " requires at least two inputs.");
    }
    if (![0, 1, 2].includes(component.value)) {
      throw new Error("Invalid logic value on component " + component.id);
    }
    byId.set(component.id, component);
    indegree.set(component.id, 0);
    adjacency.set(component.id, []);
  }

  for (const [index, wire] of wires.entries()) {
    const source = byId.get(wire.sourceId);
    const destination = byId.get(wire.destinationId);
    if (!source || !destination) {
      throw new Error("Wire " + index + " references an unknown component.");
    }
    if (destination.kind === "INPUT" ||
        !Number.isInteger(wire.destinationPin) ||
        wire.destinationPin < 0 ||
        wire.destinationPin >= destination.inputCount) {
      throw new Error("Wire " + index + " targets an invalid input pin.");
    }
    const pinKey = wire.destinationId + ":" + wire.destinationPin;
    if (drivenPins.has(pinKey)) {
      throw new Error("Multiple drivers on component " + wire.destinationId +
        " pin " + wire.destinationPin + ".");
    }
    drivenPins.add(pinKey);
    indegree.set(wire.destinationId, (indegree.get(wire.destinationId) ?? 0) + 1);
    adjacency.get(wire.sourceId)?.push(wire);
  }

  for (const component of components) {
    for (let pin = 0; pin < component.inputCount; pin += 1) {
      if (!drivenPins.has(component.id + ":" + pin)) {
        throw new Error("Component " + component.id + " has an unconnected input pin.");
      }
    }
  }

  const queue = components
    .filter((component) => indegree.get(component.id) === 0)
    .map((component) => component.id);
  const order: number[] = [];
  const remaining = new Map(indegree);

  for (let head = 0; head < queue.length; head += 1) {
    const currentId = queue[head];
    order.push(currentId);
    for (const wire of adjacency.get(currentId) ?? []) {
      const next = (remaining.get(wire.destinationId) ?? 0) - 1;
      remaining.set(wire.destinationId, next);
      if (next === 0) queue.push(wire.destinationId);
    }
  }

  if (order.length !== components.length) {
    throw new Error("Combinational cycle detected.");
  }

  const values: Record<number, LogicValue> = {};
  const pinValues = new Map<number, LogicValue[]>();
  for (const component of components) {
    values[component.id] = component.kind === "INPUT" ? component.value : 2;
    pinValues.set(component.id, Array(component.inputCount).fill(2) as LogicValue[]);
  }

  for (const currentId of order) {
    const component = byId.get(currentId)!;
    if (component.kind !== "INPUT") {
      values[currentId] = evaluateGate(component.kind, pinValues.get(currentId)!);
    }
    for (const wire of adjacency.get(currentId) ?? []) {
      pinValues.get(wire.destinationId)![wire.destinationPin] = values[currentId];
    }
  }

  return { values, order };
}
