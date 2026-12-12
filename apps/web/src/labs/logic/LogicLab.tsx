import { useEffect, useMemo, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Activity, BookOpen, CircuitBoard, RotateCcw } from "lucide-react";
import CircuitEditor from "./CircuitEditor";
import SequentialLab from "./SequentialLab";

type Gate = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR" | "XNOR";
type NativeSimulationResult = {
  engineAbiVersion: number;
  values: Array<{ id: number; value: number }>;
};

const gates: Gate[] = ["AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR"];

function evaluate(gate: Gate, a: boolean, b: boolean): boolean {
  switch (gate) {
    case "AND": return a && b;
    case "OR": return a || b;
    case "NOT": return !a;
    case "NAND": return !(a && b);
    case "NOR": return !(a || b);
    case "XOR": return a !== b;
    case "XNOR": return a === b;
  }
}

export default function LogicLab() {
  const [view, setView] = useState<"circuit" | "gate" | "sequential">("circuit");
  const [gate, setGate] = useState<Gate>("AND");
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const output = useMemo(() => evaluate(gate, a, b), [gate, a, b]);
  const unary = gate === "NOT";
  const desktop = isTauri();
  const [nativeOutput, setNativeOutput] = useState<boolean | null>(null);
  const [engineStatus, setEngineStatus] = useState("Prévia Web · cálculo local");
  const [engineError, setEngineError] = useState<string | null>(null);

  useEffect(() => {
    if (!desktop) {
      setNativeOutput(null);
      setEngineError(null);
      setEngineStatus("Prévia Web · cálculo local");
      return;
    }

    let cancelled = false;
    setNativeOutput(null);
    setEngineStatus("Motor C17 · simulando");
    setEngineError(null);

    const components = [
      { id: 1, kind: "INPUT", inputCount: 0, value: a ? 1 : 0 },
      ...(!unary ? [{ id: 2, kind: "INPUT", inputCount: 0, value: b ? 1 : 0 }] : []),
      { id: 3, kind: gate, inputCount: unary ? 1 : 2, value: null },
      { id: 4, kind: "OUTPUT", inputCount: 1, value: null }
    ];
    const wires = [
      { sourceId: 1, destinationId: 3, destinationPin: 0 },
      ...(!unary ? [{ sourceId: 2, destinationId: 3, destinationPin: 1 }] : []),
      { sourceId: 3, destinationId: 4, destinationPin: 0 }
    ];

    invoke<NativeSimulationResult>("simulate_combinational", { components, wires })
      .then((result) => {
        if (cancelled) return;
        const value = result.values.find((item) => item.id === 4)?.value;
        if (value !== 0 && value !== 1) {
          setNativeOutput(null);
          setEngineError("O motor retornou um valor não binário.");
          setEngineStatus("Motor C17 · resposta inválida");
          return;
        }
        setNativeOutput(value === 1);
        setEngineStatus("Motor C17 conectado · ABI " + result.engineAbiVersion);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setNativeOutput(null);
        setEngineError(error instanceof Error ? error.message : String(error));
        setEngineStatus("Motor C17 · falha de simulação");
      });

    return () => { cancelled = true; };
  }, [desktop, gate, a, b, unary]);

  const displayedOutput = desktop && nativeOutput !== null ? nativeOutput : output;

  return (
    <div className="lab-content">
      <div className="lab-view-tabs" role="tablist" aria-label="Modo de laboratório">
        <button role="tab" aria-selected={view === "circuit"} className={view === "circuit" ? "active" : ""} onClick={() => setView("circuit")}>Editor de circuitos</button>
        <button role="tab" aria-selected={view === "gate"} className={view === "gate" ? "active" : ""} onClick={() => setView("gate")}>Laboratório de portas</button>
        <button role="tab" aria-selected={view === "sequential"} className={view === "sequential" ? "active" : ""} onClick={() => setView("sequential")}>Flip-flop D</button>
      </div>
      {view === "circuit" ? <CircuitEditor /> : view === "sequential" ? <SequentialLab /> : (
      <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">BINLAB / DIGITAL SYSTEMS</span>
          <h2>Logic gate workbench</h2>
          <p>Explore os níveis lógicos e a tabela verdade das portas fundamentais. No desktop, a saída selecionada é calculada pelo motor C17; no navegador, a bancada funciona como prévia local.</p>
        </div>
        <span className="live-indicator"><i /> {desktop ? "Motor nativo" : "Prévia Web"}</span>
      </div>

      <div className="tool-grid">
        <section className="panel">
          <div className="panel-heading">
            <div className="panel-icon"><CircuitBoard size={18} /></div>
            <div><h3>Porta lógica</h3><p>{engineStatus}</p></div>
          </div>
          <label className="field-label" htmlFor="gate-select">Componente</label>
          <select id="gate-select" className="full-input" value={gate} onChange={(event) => setGate(event.target.value as Gate)}>
            {gates.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <div className="logic-stage" aria-label="Visualização lógica">
            <div className="signal-column">
              <button className={a ? "signal-switch signal-on" : "signal-switch"} onClick={() => setA((value) => !value)} aria-pressed={a}>
                <span>A</span><strong>{a ? "1 · HIGH" : "0 · LOW"}</strong>
              </button>
              {!unary && <button className={b ? "signal-switch signal-on" : "signal-switch"} onClick={() => setB((value) => !value)} aria-pressed={b}>
                <span>B</span><strong>{b ? "1 · HIGH" : "0 · LOW"}</strong>
              </button>}
            </div>
            <div className="logic-wire" aria-hidden="true"><i className={a ? "wire-active" : ""}/><i className={!unary && b ? "wire-active" : ""}/></div>
            <div className="gate-symbol" aria-label={"Porta " + gate}>
              <span>{gate}</span>
              <svg viewBox="0 0 112 76" role="img" aria-label={"Símbolo da porta " + gate}>
                {gate === "NOT" ? <><path d="M22 10 L22 66 L78 38 Z" /><circle cx="85" cy="38" r="6" /></> :
                  gate === "AND" || gate === "NAND" ? <><path d="M20 10 H48 A28 28 0 0 1 48 66 H20 Z" />{gate === "NAND" && <circle cx="83" cy="38" r="6" />}</> :
                  gate === "OR" || gate === "NOR" ? <><path d="M18 10 Q45 38 18 66 Q57 66 82 38 Q57 10 18 10 Z" />{gate === "NOR" && <circle cx="88" cy="38" r="6" />}</> :
                  <><path d="M18 10 Q45 38 18 66 Q57 66 82 38 Q57 10 18 10 Z" /><path d="M7 10 Q34 38 7 66" />{gate === "XNOR" && <circle cx="88" cy="38" r="6" />}</>}
              </svg>
            </div>
            <div className="logic-wire output-wire" aria-hidden="true"><i className={displayedOutput ? "wire-active" : ""}/></div>
            <div className={displayedOutput ? "output-indicator output-high" : "output-indicator"}>
              <span>Y</span><strong>{displayedOutput ? "1" : "0"}</strong><small>{displayedOutput ? "HIGH" : "LOW"}</small>
            </div>
          </div>
          <div className="logic-result"><span>{desktop && nativeOutput !== null ? "Saída do motor C17" : "Saída da prévia"}</span><code>{displayedOutput ? "1 · HIGH" : "0 · LOW"}</code></div>
          <button className="reset-button" onClick={() => { setGate("AND"); setA(true); setB(false); }}><RotateCcw size={14}/> Restaurar estado inicial</button>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div className="panel-icon"><Activity size={18} /></div>
            <div><h3>Tabela verdade</h3><p>Resultado para todas as combinações</p></div>
          </div>
          <div className="truth-table-wrap">
            <table className="truth-table">
              <thead><tr><th>A</th>{!unary && <th>B</th>}<th>Y</th></tr></thead>
              <tbody>
                {(unary ? [false, true].map((x) => [x, false] as const) : [[false,false],[false,true],[true,false],[true,true]] as const).map(([x,y]) => {
                  const active = x === a && (unary || y === b);
                  return <tr key={Number(x) + "-" + Number(y)} className={active ? "truth-active" : ""}>
                    <td>{Number(x)}</td>{!unary && <td>{Number(y)}</td>}<td><strong>{Number(evaluate(gate, x, y))}</strong></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <p className="helper-text">A linha destacada corresponde aos níveis lógicos selecionados. LOW representa 0 V lógico e HIGH representa 1 lógico; tensões elétricas reais dependem da família lógica e do circuito físico.</p>
          <div className="note-panel">
            <BookOpen size={18}/>
            <div>
              <strong>Motor C17 e prévia Web</strong>
              <p>No desktop, a bancada de porta isolada e o editor visual combinacional enviam grafos ao motor C17 pela ABI nativa. No navegador, a bancada usa cálculo local. O laboratório D flip-flop isolado está disponível; latches, registradores, integração sequencial ao grafo, clock, temporização e debugger ainda estão em desenvolvimento.</p>
              {engineError && <p className="engine-error">Falha nativa: {engineError}</p>}
            </div>
          </div>
        </section>
      </div>
      </>
      )}
    </div>
  );
}
