import type { CircuitComponent, CircuitWire, LogicValue } from "./circuit";

export type CircuitSvgOptions = {
  components: CircuitComponent[];
  wires: CircuitWire[];
  values?: Record<number, LogicValue> | null;
  activeWireIds?: string[];
  width: number;
  height: number;
};

function signalLabel(value: LogicValue | undefined): string {
  if (value === 0) return "0 · LOW";
  if (value === 1) return "1 · HIGH";
  return "X · UNKNOWN";
}

function portY(component: CircuitComponent, pin: number): number {
  return component.y + 64 + pin * 24;
}

function wireKey(wire: CircuitWire): string {
  return wire.sourceId + ":" + wire.destinationId + ":" + wire.destinationPin;
}

/** Produce a deterministic, self-contained SVG diagram from a validated circuit snapshot. */
export function buildCircuitSvg({
  components,
  wires,
  values = null,
  activeWireIds = [],
  width,
  height,
}: CircuitSvgOptions): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1 ||
      width > 16384 || height > 16384) {
    throw new Error("Dimensões SVG fora dos limites permitidos.");
  }

  const componentById = new Map(components.map((component) => [component.id, component]));
  const activeSet = new Set(activeWireIds);
  const nodes = components.map((component) => {
    const value = values?.[component.id] ?? component.value;
    const label = component.kind === "INPUT" ? signalLabel(value) :
      component.kind === "OUTPUT" ? signalLabel(values?.[component.id]) : component.kind;
    return `
        <g transform="translate(${component.x} ${component.y})">
          <rect x="0" y="0" width="178" height="128" rx="10" fill="#111827" stroke="#64748b" stroke-width="1.5"/>
          <path d="M0 34 H178" stroke="#475569"/>
          <text x="12" y="23" fill="#f8fafc" font-family="sans-serif" font-size="13" font-weight="700">${component.kind}</text>
          <text x="166" y="23" text-anchor="end" fill="#cbd5e1" font-family="sans-serif" font-size="11">#${component.id}</text>
          <text x="12" y="62" fill="#e2e8f0" font-family="sans-serif" font-size="12">${label}</text>
          <text x="12" y="108" fill="#94a3b8" font-family="sans-serif" font-size="10">${component.inputCount} entrada(s)</text>
        </g>`;
  }).join("");

  const wiresMarkup = wires.map((wire) => {
    const source = componentById.get(wire.sourceId);
    const destination = componentById.get(wire.destinationId);
    if (!source || !destination) return "";
    const sx = source.x + 178;
    const sy = source.y + 103;
    const dx = destination.x;
    const dy = portY(destination, wire.destinationPin);
    const curve = Math.max(44, (dx - sx) * 0.42);
    const active = activeSet.has(wireKey(wire));
    return `<path d="M ${sx} ${sy} C ${sx + curve} ${sy}, ${dx - curve} ${dy}, ${dx} ${dy}" fill="none" stroke="${active ? "#22c55e" : "#64748b"}" stroke-width="3" stroke-linecap="round"/>`;
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <title>BinLab circuit analysis</title>
  <desc>Digital logic circuit exported from BinLab. Components: ${components.length}; connections: ${wires.length}.</desc>
  <rect width="100%" height="100%" fill="#0b1220"/>
  <g>${wiresMarkup}</g>
  <g>${nodes}</g>
  <text x="18" y="${height - 18}" fill="#94a3b8" font-family="sans-serif" font-size="11">BinLab · Digital Logic Simulator · ${components.length} components · ${wires.length} wires</text>
</svg>`;
}
