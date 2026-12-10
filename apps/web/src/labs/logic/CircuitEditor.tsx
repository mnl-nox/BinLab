import { useMemo, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Cable, Play, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  evaluateCircuit,
  gateInputCount,
  type CircuitComponent,
  type CircuitWire,
  type GateKind,
  type LogicValue,
} from "./circuit";

type NativeSimulationResult = {
  engineAbiVersion: number;
  values: Array<{ id: number; value: LogicValue }>;
};

const initialComponents: CircuitComponent[] = [
  { id: 1, kind: "INPUT", inputCount: 0, value: 1, x: 42, y: 78 },
  { id: 2, kind: "INPUT", inputCount: 0, value: 0, x: 42, y: 238 },
  { id: 3, kind: "AND", inputCount: 2, value: 2, x: 360, y: 158 },
  { id: 4, kind: "OUTPUT", inputCount: 1, value: 2, x: 700, y: 158 },
];

const initialWires: CircuitWire[] = [
  { sourceId: 1, destinationId: 3, destinationPin: 0 },
  { sourceId: 2, destinationId: 3, destinationPin: 1 },
  { sourceId: 3, destinationId: 4, destinationPin: 0 },
];

const palette: GateKind[] = ["INPUT", "AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR", "OUTPUT"];

function wireKey(wire: CircuitWire): string {
  return wire.sourceId + ":" + wire.destinationId + ":" + wire.destinationPin;
}

function signalLabel(value: LogicValue | undefined): string {
  if (value === 0) return "0 · LOW";
  if (value === 1) return "1 · HIGH";
  return "X · UNKNOWN";
}

function portY(component: CircuitComponent, pin: number): number {
  return component.y + 64 + pin * 24;
}

export default function CircuitEditor() {
  const [components, setComponents] = useState<CircuitComponent[]>(initialComponents);
  const [wires, setWires] = useState<CircuitWire[]>(initialWires);
  const [selectedSource, setSelectedSource] = useState<number | null>(null);
  const [result, setResult] = useState<Record<number, LogicValue> | null>(null);
  const [activeWireIds, setActiveWireIds] = useState<string[]>([]);
  const [status, setStatus] = useState("Exemplo inicial · A AND B");
  const [error, setError] = useState<string | null>(null);
  const desktop = isTauri();

  const stageHeight = useMemo(
    () => Math.max(470, ...components.map((component) => component.y + 150)),
    [components],
  );
  const componentById = useMemo(
    () => new Map(components.map((component) => [component.id, component])),
    [components],
  );
  const connectedPins = useMemo(
    () => new Set(wires.map((wire) => wire.destinationId + ":" + wire.destinationPin)),
    [wires],
  );
  const activeSet = useMemo(() => new Set(activeWireIds), [activeWireIds]);

  function invalidateSimulation(message: string) {
    setResult(null);
    setActiveWireIds([]);
    setError(null);
    setStatus(message);
  }

  function addComponent(kind: GateKind) {
    if (components.length >= 128) {
      setError("A bancada visual limita o exemplo a 128 componentes.");
      return;
    }
    const columnCount = components.filter((component) => {
      if (kind === "INPUT") return component.kind === "INPUT";
      if (kind === "OUTPUT") return component.kind === "OUTPUT";
      return component.kind !== "INPUT" && component.kind !== "OUTPUT";
    }).length;
    const x = kind === "INPUT" ? 42 : kind === "OUTPUT" ? 700 : 360;
    const y = 58 + columnCount * 142;
    const id = Math.max(0, ...components.map((component) => component.id)) + 1;
    const component: CircuitComponent = {
      id,
      kind,
      inputCount: gateInputCount(kind),
      value: kind === "INPUT" ? 0 : 2,
      x,
      y,
    };
    setComponents((current) => [...current, component]);
    invalidateSimulation(kind + " adicionado · conecte os pinos para simular");
  }

  function removeComponent(id: number) {
    setComponents((current) => current.filter((component) => component.id !== id));
    setWires((current) => current.filter(
      (wire) => wire.sourceId !== id && wire.destinationId !== id,
    ));
    if (selectedSource === id) setSelectedSource(null);
    invalidateSimulation("Componente removido · topologia alterada");
  }

  function toggleInput(id: number) {
    setComponents((current) => current.map((component) =>
      component.id === id
        ? { ...component, value: component.value === 0 ? 1 : component.value === 1 ? 2 : 0 }
        : component,
    ));
    invalidateSimulation("Entrada alterada · execute novamente");
  }

  function selectOutput(id: number) {
    setSelectedSource(id);
    setError(null);
    setStatus("Saída #" + id + " selecionada · escolha um pino de entrada");
  }

  function connectInput(destinationId: number, destinationPin: number) {
    if (selectedSource === null) {
      setError("Selecione primeiro a saída de um componente.");
      return;
    }
    if (wires.some((wire) =>
      wire.destinationId === destinationId && wire.destinationPin === destinationPin,
    )) {
      setError("Esse pino já possui um driver. Remova a conexão existente primeiro.");
      return;
    }
    const wire = { sourceId: selectedSource, destinationId, destinationPin };
    setWires((current) => [...current, wire]);
    setSelectedSource(null);
    invalidateSimulation("Conexão criada · execute para avaliar o circuito");
  }

  function removeWire(wireToRemove: CircuitWire) {
    setWires((current) => current.filter((wire) => wireKey(wire) !== wireKey(wireToRemove)));
    invalidateSimulation("Conexão removida · topologia alterada");
  }

  function resetCircuit() {
    setComponents(initialComponents);
    setWires(initialWires);
    setSelectedSource(null);
    setResult(null);
    setActiveWireIds([]);
    setError(null);
    setStatus("Exemplo inicial · A AND B");
  }

  async function runSimulation() {
    setError(null);
    setResult(null);
    setActiveWireIds([]);
    setStatus(desktop ? "Motor C17 · avaliando grafo" : "Prévia Web · avaliando grafo");
    const nativeComponents = components.map(({ id, kind, inputCount, value }) => ({
      id,
      kind,
      inputCount,
      value,
    }));
    const nativeWires = wires.map(({ sourceId, destinationId, destinationPin }) => ({
      sourceId,
      destinationId,
      destinationPin,
    }));

    try {
      const preview = evaluateCircuit(components, wires);
      let values: Record<number, LogicValue>;
      if (desktop) {
        const native = await invoke<NativeSimulationResult>("simulate_combinational", {
          components: nativeComponents,
          wires: nativeWires,
        });
        const nativeById = new Map<number, LogicValue>();
        for (const item of native.values) nativeById.set(item.id, item.value);
        values = {};
        for (const component of components) {
          const nativeValue = nativeById.get(component.id);
          if (nativeValue === undefined || nativeValue !== preview.values[component.id]) {
            throw new Error("C17/preview mismatch at component #" + component.id);
          }
          values[component.id] = nativeValue;
        }
        setStatus("Motor C17 conectado · ABI " + native.engineAbiVersion + " · verificação cruzada OK");
      } else {
        values = preview.values;
        setStatus("Prévia Web · grafo combinacional avaliado");
      }
      const orderIndex = new Map<number, number>(preview.order.map((id, index) => [id, index] as const));
      const orderedWires = [...wires].sort(
        (left, right) => (orderIndex.get(left.sourceId) ?? 0) - (orderIndex.get(right.sourceId) ?? 0),
      );
      setResult(values);
      setActiveWireIds(orderedWires.map(wireKey));
    } catch (simulationError) {
      setError(simulationError instanceof Error ? simulationError.message : String(simulationError));
      setStatus("Falha de simulação · verifique a topologia");
    }
  }

  return (
    <div className="circuit-editor">
      <div className="circuit-toolbar">
        <div>
          <span className="eyebrow">BINLAB / CIRCUIT DESIGN</span>
          <h3>Combinational circuit builder</h3>
          <p>Selecione uma saída e depois um pino de entrada para criar um fio. O desktop executa o grafo no motor C17.</p>
        </div>
        <div className="circuit-actions">
          <button className="primary-action" onClick={runSimulation}><Play size={15}/> Simular circuito</button>
          <button className="secondary-action" onClick={resetCircuit}><RotateCcw size={14}/> Restaurar</button>
        </div>
      </div>

      <div className="circuit-palette">
        <span className="field-label">Adicionar componente</span>
        <div className="palette-buttons">
          {palette.map((kind) => (
            <button key={kind} onClick={() => addComponent(kind)}><Plus size={12}/>{kind}</button>
          ))}
        </div>
      </div>

      <div className="circuit-status">
        <span className={desktop ? "native-dot" : "preview-dot"}/>
        <span>{status}</span>
        {selectedSource !== null && <strong>Saída selecionada: #{selectedSource}</strong>}
      </div>
      {error && <div className="circuit-error" role="alert">{error}</div>}

      <div className="circuit-viewport">
        <div className="circuit-stage" style={{ height: stageHeight }}>
          <svg className="circuit-wires" width="940" height={stageHeight} aria-label="Conexões do circuito">
            {wires.map((wire) => {
              const source = componentById.get(wire.sourceId);
              const destination = componentById.get(wire.destinationId);
              if (!source || !destination) return null;
              const sx = source.x + 178;
              const sy = source.y + 103;
              const dx = destination.x;
              const dy = portY(destination, wire.destinationPin);
              const curve = Math.max(44, (dx - sx) * 0.42);
              const active = activeSet.has(wireKey(wire));
              return (
                <path
                  key={wireKey(wire)}
                  d={"M " + sx + " " + sy + " C " + (sx + curve) + " " + sy + ", " + (dx - curve) + " " + dy + ", " + dx + " " + dy}
                  className={active ? "circuit-wire circuit-wire-active" : "circuit-wire"}
                  style={{ animationDelay: (activeWireIds.indexOf(wireKey(wire)) * 90) + "ms" }}
                />
              );
            })}
          </svg>

          {components.map((component) => (
            <article
              key={component.id}
              className={"circuit-node" + (selectedSource === component.id ? " circuit-node-selected" : "")}
              style={{ left: component.x, top: component.y }}
            >
              <header>
                <span>{component.kind}</span>
                <small>#{component.id}</small>
                <button className="node-remove" onClick={() => removeComponent(component.id)} aria-label={"Remover componente " + component.id}><Trash2 size={12}/></button>
              </header>
              {component.kind === "INPUT" ? (
                <button
                  className={component.value === 1 ? "node-input-value is-high" : component.value === 2 ? "node-input-value is-unknown" : "node-input-value"}
                  onClick={() => toggleInput(component.id)}
                  aria-label={"Alternar entrada " + component.id}
                >
                  {signalLabel(component.value)}
                </button>
              ) : (
                <div className="node-input-pins">
                  {Array.from({ length: component.inputCount }, (_, pin) => {
                    const connected = connectedPins.has(component.id + ":" + pin);
                    return (
                      <button
                        key={pin}
                        className={connected ? "node-pin node-pin-connected" : "node-pin"}
                        onClick={() => connectInput(component.id, pin)}
                        aria-label={"Conectar pino " + pin + " do componente " + component.id}
                      >
                        <i/>{ "IN " + pin }
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="node-footer">
                <span>{result ? signalLabel(result[component.id]) : "—"}</span>
                {component.kind !== "OUTPUT" && (
                  <button
                    className={selectedSource === component.id ? "node-output-pin is-selected" : "node-output-pin"}
                    onClick={() => selectOutput(component.id)}
                    aria-label={"Selecionar saída do componente " + component.id}
                  >
                    OUT <i/>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="circuit-lower-grid">
        <section className="circuit-subpanel">
          <div className="subpanel-heading"><Cable size={15}/><strong>Conexões</strong><span>{wires.length}</span></div>
          {wires.length === 0 ? <p className="empty-connections">Nenhum fio conectado.</p> : (
            <ul className="connection-list">
              {wires.map((wire) => (
                <li key={wireKey(wire)}>
                  <code>#{wire.sourceId} → #{wire.destinationId} / IN {wire.destinationPin}</code>
                  <button onClick={() => removeWire(wire)} aria-label="Remover conexão"><Trash2 size={12}/></button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="circuit-subpanel">
          <div className="subpanel-heading"><ActivityIcon/><strong>Saídas</strong><span>{components.filter((component) => component.kind === "OUTPUT").length}</span></div>
          {components.filter((component) => component.kind === "OUTPUT").map((component) => (
            <div className="output-row" key={component.id}>
              <span>OUTPUT #{component.id}</span>
              <strong>{result ? signalLabel(result[component.id]) : "Não simulado"}</strong>
            </div>
          ))}
          {components.every((component) => component.kind !== "OUTPUT") && <p className="empty-connections">Adicione um componente OUTPUT para observar o resultado.</p>}
        </section>
      </div>
      <p className="circuit-footnote">Limite visual atual: 128 componentes. O motor nativo aceita até 4.096 componentes e 16.384 fios. A prévia Web é destinada a circuitos didáticos pequenos. A animação segue a ordem topológica, não representa atraso elétrico físico.</p>
    </div>
  );
}

function ActivityIcon() {
  return <span className="activity-icon">Y</span>;
}
