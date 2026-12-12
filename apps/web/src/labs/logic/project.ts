import {
  gateInputCount,
  type CircuitComponent,
  type CircuitWire,
  type GateKind,
} from "./circuit";

export const PROJECT_SCHEMA_VERSION = 1;
export const MAX_PROJECT_BYTES = 1024 * 1024;
export const MAX_PROJECT_COMPONENTS = 128;
export const MAX_PROJECT_WIRES = 1024;

export type CircuitProject = {
  format: "binlab-circuit";
  schemaVersion: 1;
  name: string;
  components: CircuitComponent[];
  wires: CircuitWire[];
};

const gateKinds: GateKind[] = [
  "INPUT", "OUTPUT", "AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateProject(value: unknown): CircuitProject {
  if (!isRecord(value) || value.format !== "binlab-circuit") {
    throw new Error("Arquivo não reconhecido como projeto BinLab.");
  }
  if (value.schemaVersion !== PROJECT_SCHEMA_VERSION) {
    throw new Error("Versão de projeto não suportada: " + String(value.schemaVersion));
  }
  if (typeof value.name !== "string" || value.name.length > 120) {
    throw new Error("Nome de projeto inválido.");
  }
  if (!Array.isArray(value.components) || value.components.length < 1 ||
      value.components.length > MAX_PROJECT_COMPONENTS) {
    throw new Error("Quantidade de componentes fora do limite do formato.");
  }
  if (!Array.isArray(value.wires) || value.wires.length > MAX_PROJECT_WIRES) {
    throw new Error("Quantidade de conexões fora do limite do formato.");
  }

  const ids = new Set<number>();
  const components: CircuitComponent[] = value.components.map((raw, index) => {
    if (!isRecord(raw)) throw new Error("Componente " + index + " inválido.");
    const { id, kind, inputCount, value: signal, x, y } = raw;
    if (!Number.isSafeInteger(id) || (id as number) < 1 || (id as number) > 0xffffffff) {
      throw new Error("ID inválido no componente " + index + ".");
    }
    if (ids.has(id as number)) throw new Error("ID duplicado: " + String(id));
    ids.add(id as number);
    if (typeof kind !== "string" || !gateKinds.includes(kind as GateKind)) {
      throw new Error("Tipo de componente inválido no item " + index + ".");
    }
    const gate = kind as GateKind;
    if (inputCount !== gateInputCount(gate)) {
      throw new Error("Quantidade de pinos inválida no componente " + String(id) + ".");
    }
    if (signal !== 0 && signal !== 1 && signal !== 2) {
      throw new Error("Nível lógico inválido no componente " + String(id) + ".");
    }
    if (typeof x !== "number" || !Number.isFinite(x) || x < 0 || x > 10000 ||
        typeof y !== "number" || !Number.isFinite(y) || y < 0 || y > 10000) {
      throw new Error("Posição inválida no componente " + String(id) + ".");
    }
    return {
      id: id as number,
      kind: gate,
      inputCount: inputCount as number,
      value: signal,
      x,
      y,
    };
  });

  const componentById = new Map(components.map((component) => [component.id, component]));
  const drivenPins = new Set<string>();
  const wires: CircuitWire[] = value.wires.map((raw, index) => {
    if (!isRecord(raw)) throw new Error("Conexão " + index + " inválida.");
    const { sourceId, destinationId, destinationPin } = raw;
    if (!Number.isSafeInteger(sourceId) || !Number.isSafeInteger(destinationId) ||
        !Number.isSafeInteger(destinationPin)) {
      throw new Error("Referência inválida na conexão " + index + ".");
    }
    const source = componentById.get(sourceId as number);
    const destination = componentById.get(destinationId as number);
    if (!source || !destination) throw new Error("Conexão " + index + " aponta para componente inexistente.");
    if (destination.kind === "INPUT" || (destinationPin as number) < 0 ||
        (destinationPin as number) >= destination.inputCount) {
      throw new Error("Pino de destino inválido na conexão " + index + ".");
    }
    const key = destinationId + ":" + destinationPin;
    if (drivenPins.has(key)) throw new Error("Mais de um driver no pino " + key + ".");
    drivenPins.add(key);
    return {
      sourceId: sourceId as number,
      destinationId: destinationId as number,
      destinationPin: destinationPin as number,
    };
  });

  return {
    format: "binlab-circuit",
    schemaVersion: PROJECT_SCHEMA_VERSION,
    name: value.name.trim() || "Untitled circuit",
    components,
    wires,
  };
}

export function serializeProject(
  name: string,
  components: CircuitComponent[],
  wires: CircuitWire[],
): string {
  const project = validateProject({
    format: "binlab-circuit",
    schemaVersion: PROJECT_SCHEMA_VERSION,
    name,
    components,
    wires,
  });
  const serialized = JSON.stringify(project, null, 2);
  if (new TextEncoder().encode(serialized).byteLength > MAX_PROJECT_BYTES) {
    throw new Error("O projeto excede o limite de 1 MiB.");
  }
  return serialized;
}

export function parseProject(source: string): CircuitProject {
  if (new TextEncoder().encode(source).byteLength > MAX_PROJECT_BYTES) {
    throw new Error("O arquivo excede o limite de 1 MiB.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error("JSON inválido ou truncado.");
  }
  return validateProject(parsed);
}
