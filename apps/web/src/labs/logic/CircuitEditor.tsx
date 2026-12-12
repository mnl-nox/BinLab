import { useEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Cable, Download, FileImage, FileCode, Play, Plus, Redo2, RotateCcw, Save, Trash2, Undo2, Upload } from "lucide-react";
import {
  evaluateCircuit,
  gateInputCount,
  type CircuitComponent,
  type CircuitWire,
  type GateKind,
  type LogicValue,
} from "./circuit";
import { parseProject, serializeProject } from "./project";
import { circuitTemplates, loadCircuitTemplate } from "./templates";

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
  const [history, setHistory] = useState<Array<{ components: CircuitComponent[]; wires: CircuitWire[] }>>([]);
  const [future, setFuture] = useState<Array<{ components: CircuitComponent[]; wires: CircuitWire[] }>>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ id: number; offsetX: number; offsetY: number; originalComponents: CircuitComponent[]; originalWires: CircuitWire[]; moved: boolean } | null>(null);
  const desktop = isTauri();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("binlab:circuit:v1");
      if (!saved) return;
      const project = parseProject(saved);
      setComponents(project.components);
      setWires(project.wires);
      setStatus("Projeto local restaurado · " + project.name);
    } catch {
      setError("O projeto salvo localmente não pôde ser carregado. O circuito inicial foi preservado.");
    }
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  });

  const stageHeight = useMemo(
    () => Math.max(470, ...components.map((component) => component.y + 150)),
    [components],
  );
  const stageWidth = useMemo(
    () => Math.max(940, ...components.map((component) => component.x + 220)),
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

  function commitCircuit(nextComponents: CircuitComponent[], nextWires: CircuitWire[], message: string) {
    setHistory((current) => [...current.slice(-49), { components, wires }]);
    setFuture([]);
    setComponents(nextComponents);
    setWires(nextWires);
    invalidateSimulation(message);
  }

  function startDrag(event: PointerEvent<HTMLElement>, componentId: number) {
    if ((event.target as HTMLElement).closest("button")) return;
    const stage = stageRef.current;
    const component = componentById.get(componentId);
    if (!stage || !component) return;
    const rect = stage.getBoundingClientRect();
    const scrollLeft = stage.parentElement?.scrollLeft ?? 0;
    const scrollTop = stage.parentElement?.scrollTop ?? 0;
    dragState.current = {
      id: componentId,
      offsetX: event.clientX - rect.left + scrollLeft - component.x,
      offsetY: event.clientY - rect.top + scrollTop - component.y,
      originalComponents: components,
      originalWires: wires,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const rect = stage.getBoundingClientRect();
    const scrollLeft = stage.parentElement?.scrollLeft ?? 0;
    const scrollTop = stage.parentElement?.scrollTop ?? 0;
    const rawX = event.clientX - rect.left + scrollLeft - drag.offsetX;
    const rawY = event.clientY - rect.top + scrollTop - drag.offsetY;
    const x = Math.max(0, Math.min(stageWidth - 178, Math.round(rawX / 10) * 10));
    const y = Math.max(0, Math.min(10000, Math.round(rawY / 10) * 10));
    if (!drag.moved && Math.abs(rawX - (components.find((item) => item.id === drag.id)?.x ?? x)) < 2 &&
        Math.abs(rawY - (components.find((item) => item.id === drag.id)?.y ?? y)) < 2) return;
    drag.moved = true;
    setComponents((current) => current.map((component) =>
      component.id === drag.id ? { ...component, x, y } : component,
    ));
  }

  function endDrag() {
    const drag = dragState.current;
    if (!drag) return;
    dragState.current = null;
    if (!drag.moved) return;
    setHistory((current) => [...current.slice(-49), {
      components: drag.originalComponents,
      wires: drag.originalWires,
    }]);
    setFuture([]);
    setResult(null);
    setActiveWireIds([]);
    setError(null);
    setStatus("Componente reposicionado · execute novamente");
  }

  function undo() {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((current) => current.slice(0, -1));
    setFuture((current) => [...current, { components, wires }]);
    setComponents(previous.components);
    setWires(previous.wires);
    setSelectedSource(null);
    invalidateSimulation("Alteração desfeita");
  }

  function redo() {
    if (future.length === 0) return;
    const next = future[future.length - 1];
    setFuture((current) => current.slice(0, -1));
    setHistory((current) => [...current, { components, wires }]);
    setComponents(next.components);
    setWires(next.wires);
    setSelectedSource(null);
    invalidateSimulation("Alteração refeita");
  }

  function saveProjectLocally() {
    try {
      const serialized = serializeProject("BinLab Circuit", components, wires);
      window.localStorage.setItem("binlab:circuit:v1", serialized);
      setError(null);
      setStatus("Projeto salvo neste dispositivo");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError));
    }
  }

  function exportProject() {
    try {
      const serialized = serializeProject("BinLab Circuit", components, wires);
      const blob = new Blob([serialized], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "binlab-circuit.binlab.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus("Projeto exportado como JSON");
      setError(null);
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : String(exportError));
    }
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildCircuitSvg(): string {
    const width = stageWidth;
    const height = stageHeight;
    const nodes = components.map((component) => {
      const value = result?.[component.id] ?? component.value;
      const label = component.kind === "INPUT" ? signalLabel(value) :
        component.kind === "OUTPUT" ? signalLabel(result?.[component.id]) : component.kind;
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

  function exportProjectSvg() {
    try {
      downloadBlob(new Blob([buildCircuitSvg()], { type: "image/svg+xml;charset=utf-8" }), "binlab-circuit.svg");
      setStatus("Diagrama exportado como SVG vetorial");
      setError(null);
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : String(exportError));
    }
  }

  async function exportProjectPng() {
    let objectUrl: string | null = null;
    try {
      const svgBlob = new Blob([buildCircuitSvg()], { type: "image/svg+xml;charset=utf-8" });
      objectUrl = URL.createObjectURL(svgBlob);
      const image = new Image();
      image.decoding = "async";
      image.src = objectUrl;
      await image.decode();
      const scale = Math.min(2, 4096 / stageWidth, 4096 / stageHeight);
      const canvas = document.createElement("canvas");
      canvas.width = stageWidth * scale;
      canvas.height = stageHeight * scale;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Não foi possível inicializar o canvas para exportação PNG.");
      context.scale(scale, scale);
      context.drawImage(image, 0, 0);
      const png = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Falha ao codificar a imagem PNG.")), "image/png");
      });
      downloadBlob(png, "binlab-circuit.png");
      setStatus("Diagrama exportado como PNG · resolução otimizada");
      setError(null);
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : String(exportError));
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error("O arquivo excede o limite de 1 MiB.");
      const project = parseProject(await file.text());
      commitCircuit(project.components, project.wires, "Projeto importado · " + project.name);
      setSelectedSource(null);
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : String(importError));
      setStatus("Falha ao importar projeto");
    }
  }

  function loadReferenceTemplate(id: string) {
    const template = loadCircuitTemplate(id);
    if (!template) return;
    commitCircuit(template.components, template.wires, "Circuito de referência carregado · " + template.name);
    setSelectedSource(null);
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
    commitCircuit([...components, component], wires, kind + " adicionado · conecte os pinos para simular");
  }

  function removeComponent(id: number) {
    const nextComponents = components.filter((component) => component.id !== id);
    const nextWires = wires.filter((wire) => wire.sourceId !== id && wire.destinationId !== id);
    if (selectedSource === id) setSelectedSource(null);
    commitCircuit(nextComponents, nextWires, "Componente removido · topologia alterada");
  }

  function toggleInput(id: number) {
    const nextComponents: CircuitComponent[] = components.map((component) =>
      component.id === id
        ? { ...component, value: (component.value === 0 ? 1 : component.value === 1 ? 2 : 0) as LogicValue }
        : component,
    );
    commitCircuit(nextComponents, wires, "Entrada alterada · execute novamente");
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
    setSelectedSource(null);
    commitCircuit(components, [...wires, wire], "Conexão criada · execute para avaliar o circuito");
  }

  function removeWire(wireToRemove: CircuitWire) {
    commitCircuit(components, wires.filter((wire) => wireKey(wire) !== wireKey(wireToRemove)), "Conexão removida · topologia alterada");
  }

  function resetCircuit() {
    commitCircuit(initialComponents, initialWires, "Exemplo inicial · A AND B");
    setSelectedSource(null);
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
      <input ref={fileInput} type="file" accept=".binlab.json,.json,application/json" hidden onChange={importProject} />
      <div className="circuit-toolbar">
        <div>
          <span className="eyebrow">BINLAB / CIRCUIT DESIGN</span>
          <h3>Combinational circuit builder</h3>
          <p>Selecione uma saída e depois um pino de entrada para criar um fio. O desktop executa o grafo no motor C17.</p>
        </div>
        <div className="circuit-actions">
          <button className="secondary-action" onClick={undo} disabled={history.length === 0} title="Ctrl+Z"><Undo2 size={14}/> Desfazer</button>
          <button className="secondary-action" onClick={redo} disabled={future.length === 0} title="Ctrl+Y"><Redo2 size={14}/> Refazer</button>
          <button className="secondary-action" onClick={saveProjectLocally}><Save size={14}/> Salvar</button>
          <button className="secondary-action" onClick={exportProject}><Download size={14}/> Projeto</button>\n          <button className="secondary-action" onClick={exportProjectSvg}><FileCode size={14}/> SVG</button>\n          <button className="secondary-action" onClick={() => void exportProjectPng()}><FileImage size={14}/> PNG</button>
          <button className="secondary-action" onClick={() => fileInput.current?.click()}><Upload size={14}/> Importar</button>
          <button className="primary-action" onClick={runSimulation}><Play size={15}/> Simular</button>
          <button className="secondary-action" onClick={resetCircuit}><RotateCcw size={14}/> Restaurar</button>
        </div>
      </div>

      <div className="circuit-template-row">
        <span className="field-label">Circuitos de referência</span>
        <div className="template-buttons">
          {circuitTemplates.map((template) => (
            <button key={template.id} onClick={() => loadReferenceTemplate(template.id)}>{template.name}</button>
          ))}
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
        <div ref={stageRef} className="circuit-stage" style={{ height: stageHeight, width: stageWidth }} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
          <svg className="circuit-wires" width={stageWidth} height={stageHeight} aria-label="Conexões do circuito">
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
              <header onPointerDown={(event) => startDrag(event, component.id)} title="Arraste para mover o componente">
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
