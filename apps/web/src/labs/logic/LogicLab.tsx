import { useMemo, useState } from "react";
import { Activity, BookOpen, CircuitBoard, RotateCcw } from "lucide-react";

type Gate = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR" | "XNOR";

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
  const [gate, setGate] = useState<Gate>("AND");
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const output = useMemo(() => evaluate(gate, a, b), [gate, a, b]);
  const unary = gate === "NOT";

  return (
    <div className="lab-content">
      <div className="section-heading">
        <div>
          <span className="eyebrow">BINLAB / DIGITAL SYSTEMS</span>
          <h2>Logic gate workbench</h2>
          <p>Explore os níveis lógicos e a tabela verdade das portas fundamentais. Esta bancada é uma prévia de interação; a simulação de circuitos conectados será habilitada pelo motor C17.</p>
        </div>
        <span className="live-indicator"><i /> Prévia interativa</span>
      </div>

      <div className="tool-grid">
        <section className="panel">
          <div className="panel-heading">
            <div className="panel-icon"><CircuitBoard size={18} /></div>
            <div><h3>Porta lógica</h3><p>Selecione a função booleana</p></div>
          </div>
          <label className="field-label" htmlFor="gate-select">Componente</label>
          <select id="gate-select" className="full-input" value={gate} onChange={(event) => setGate(event.target.value as Gate)}>
            {gates.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <div className="logic-stage" aria-label="Visualização lógica">
            <div className="signal-column">
              <button className={a ? "signal-switch signal-on" : "signal-switch"} onClick={() => setA((value) => !value)} aria-pressed={a}>
                <span> A </span><strong>{a ? "1 · HIGH" : "0 · LOW"}</strong>
              </button>
              {!unary && <button className={b ? "signal-switch signal-on" : "signal-switch"} onClick={() => setB((value) => !value)} aria-pressed={b}>
                <span> B </span><strong>{b ? "1 · HIGH" : "0 · LOW"}</strong>
              </button>}
            </div>
            <div className="logic-wire" aria-hidden="true"><i className={a ? "wire-active" : ""}/><i className={!unary && b ? "wire-active" : ""}/></div>
            <div className="gate-symbol" aria-label={`Porta ${gate}`}>
              <span>{gate}</span>
              <svg viewBox="0 0 112 76" role="img" aria-label={`Símbolo da porta ${gate}`}>
                {gate === "NOT" ? <><path d="M22 10 L22 66 L78 38 Z" /><circle cx="85" cy="38" r="6" /></> :
                  gate === "AND" || gate === "NAND" ? <><path d="M20 10 H48 A28 28 0 0 1 48 66 H20 Z" />{gate === "NAND" && <circle cx="83" cy="38" r="6" />}</> :
                  gate === "OR" || gate === "NOR" ? <><path d="M18 10 Q45 38 18 66 Q57 66 82 38 Q57 10 18 10 Z" />{gate === "NOR" && <circle cx="88" cy="38" r="6" />}</> :
                  <><path d="M18 10 Q45 38 18 66 Q57 66 82 38 Q57 10 18 10 Z" /><path d="M7 10 Q34 38 7 66" />{gate === "XNOR" && <circle cx="88" cy="38" r="6" />}</>}
              </svg>
            </div>
            <div className="logic-wire output-wire" aria-hidden="true"><i className={output ? "wire-active" : ""}/></div>
            <div className={output ? "output-indicator output-high" : "output-indicator"}>
              <span>Y</span><strong>{output ? "1" : "0"}</strong><small>{output ? "HIGH" : "LOW"}</small>
            </div>
          </div>
          <div className="logic-result"><span>Saída calculada</span><code>{output ? "1 · HIGH" : "0 · LOW"}</code></div>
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
                  return <tr key={`${Number(x)}-${Number(y)}`} className={active ? "truth-active" : ""}>
                    <td>{Number(x)}</td>{!unary && <td>{Number(y)}</td>}<td><strong>{Number(evaluate(gate, x, y))}</strong></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <p className="helper-text">A linha destacada corresponde aos níveis lógicos selecionados. LOW representa 0 V lógico e HIGH representa 1 lógico; tensões elétricas reais dependem da família lógica e do circuito físico.</p>
          <div className="note-panel">
            <BookOpen size={18}/>
            <div><strong>Semântica de três estados no motor</strong><p>O motor C17 já está sendo estruturado para representar LOW, HIGH e UNKNOWN. Esta prévia visual usa entradas binárias; valores desconhecidos, propagação entre componentes e temporização serão integrados nas próximas etapas.</p></div>
          </div>
        </section>
      </div>
    </div>
  );
}
