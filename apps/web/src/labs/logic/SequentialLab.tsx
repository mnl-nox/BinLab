import { useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Activity, RotateCcw, Zap } from "lucide-react";

type Logic = 0 | 1 | 2;
type DffResult = { q: Logic; previousClock: Logic };
type Sample = { tick: number; d: Logic; clock: Logic; reset: Logic; q: Logic };

function label(value: Logic): string {
  return value === 0 ? "0 · LOW" : value === 1 ? "1 · HIGH" : "X · UNKNOWN";
}

function previewStep(q: Logic, previousClock: Logic, data: Logic, clock: Logic, reset: Logic): DffResult {
  let nextQ = q;
  if (reset === 1) nextQ = 0;
  else if (reset === 2) nextQ = 2;
  else if (clock === 2 || previousClock === 2) nextQ = 2;
  else if (previousClock === 0 && clock === 1) nextQ = data;
  return { q: nextQ, previousClock: clock };
}

export default function SequentialLab() {
  const desktop = isTauri();
  const [data, setData] = useState<Logic>(1);
  const [clock, setClock] = useState<Logic>(0);
  const [reset, setReset] = useState<Logic>(0);
  const [q, setQ] = useState<Logic>(0);
  const [previousClock, setPreviousClock] = useState<Logic>(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(desktop ? "Motor C17 · aguardando borda de clock" : "Prévia Web · modelo discreto de borda");
  const [error, setError] = useState<string | null>(null);
  const [trace, setTrace] = useState<Sample[]>([]);

  async function apply(nextClock: Logic, nextReset: Logic = reset) {
    setBusy(true);
    setError(null);
    try {
      let result: DffResult;
      if (desktop) {
        result = await invoke<DffResult>("step_d_flip_flop", {
          q,
          previousClock,
          data,
          clock: nextClock,
          reset: nextReset,
        });
      } else {
        result = previewStep(q, previousClock, data, nextClock, nextReset);
      }
      setClock(nextClock);
      setReset(nextReset);
      setQ(result.q);
      setPreviousClock(result.previousClock);
      setTrace((current) => [
        ...current.slice(-11),
        { tick: (current[current.length - 1]?.tick ?? 0) + 1, d: data, clock: nextClock, reset: nextReset, q: result.q },
      ]);
      setStatus(desktop ? "C17 · transição calculada pela ABI nativa" : "Prévia Web · transição calculada");
    } catch (stepError) {
      setError(stepError instanceof Error ? stepError.message : String(stepError));
      setStatus("Falha ao avançar o estado");
    } finally {
      setBusy(false);
    }
  }

  function toggleClock() {
    void apply(clock === 0 ? 1 : 0);
  }

  function toggleReset() {
    void apply(clock, reset === 1 ? 0 : 1);
  }

  function restore() {
    setData(1);
    setClock(0);
    setReset(0);
    setQ(0);
    setPreviousClock(0);
    setTrace([]);
    setError(null);
    setStatus(desktop ? "Motor C17 · estado inicial restaurado" : "Prévia Web · estado inicial restaurado");
  }

  return (
    <section className="sequential-lab">
      <div className="section-heading">
        <div>
          <span className="eyebrow">BINLAB / SEQUENTIAL LOGIC</span>
          <h2>D flip-flop <span>·</span> borda positiva</h2>
          <p>Um elemento de memória de 1 bit. O valor D é amostrado na transição LOW → HIGH do clock. Reset ativo em HIGH tem prioridade assíncrona.</p>
        </div>
        <span className="live-indicator"><i /> {desktop ? "C17 nativo" : "Prévia Web"}</span>
      </div>

      <div className="sequential-grid">
        <article className="panel sequential-panel">
          <div className="panel-heading"><div className="panel-icon"><Zap size={18}/></div><div><h3>Entradas e estado</h3><p>{status}</p></div></div>
          <div className="seq-input-row">
            <span>DATA · D</span>
            <button className={data === 1 ? "signal-switch signal-on" : "signal-switch"} onClick={() => setData(data === 1 ? 0 : 1)} aria-pressed={data === 1} disabled={busy}>{label(data)}</button>
          </div>
          <div className="seq-input-row">
            <span>CLOCK · CLK</span>
            <button className={clock === 1 ? "signal-switch signal-on" : "signal-switch"} onClick={toggleClock} disabled={busy}><Activity size={14}/>{label(clock)} · Alternar</button>
          </div>
          <div className="seq-input-row">
            <span>RESET · R</span>
            <button className={reset === 1 ? "signal-switch signal-on" : "signal-switch"} onClick={toggleReset} disabled={busy}>{reset === 1 ? "1 · RESET ATIVO" : "0 · RESET INATIVO"}</button>
          </div>
          <div className="seq-state">
            <div><span>Q · ESTADO ARMAZENADO</span><strong>{q === 2 ? "X" : String(q)}</strong><small>{label(q)}</small></div>
            <div className="seq-qbar" data-value={q}><i/></div>
          </div>
          <button className="reset-button" onClick={restore} disabled={busy}><RotateCcw size={14}/> Restaurar estado</button>
          {error && <p className="engine-error" role="alert">{error}</p>}
        </article>

        <article className="panel sequential-panel">
          <div className="panel-heading"><div className="panel-icon"><Activity size={18}/></div><div><h3>Amostras de clock</h3><p>Histórico discreto das transições aplicadas</p></div></div>
          <div className="seq-rules">
            <div><b>↑</b><span>Na borda de subida, Q recebe D.</span></div>
            <div><b>—</b><span>Sem borda, Q mantém o estado anterior.</span></div>
            <div><b>R</b><span>Reset HIGH força Q = 0 imediatamente.</span></div>
          </div>
          <div className="seq-trace-wrap">
            <table className="seq-trace">
              <thead><tr><th>#</th><th>D</th><th>CLK</th><th>R</th><th>Q</th></tr></thead>
              <tbody>
                {trace.length === 0 ? <tr><td colSpan={5}>Nenhuma transição registrada.</td></tr> : trace.map((sample) => (
                  <tr key={sample.tick}><td>{sample.tick}</td><td>{sample.d}</td><td>{sample.clock}</td><td>{sample.reset}</td><td><strong>{sample.q === 2 ? "X" : sample.q}</strong></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="helper-text">Modelo lógico discreto. Não representa metastabilidade, setup/hold, jitter, atrasos físicos ou características elétricas de uma família de flip-flops.</p>
        </article>
      </div>
    </section>
  );
}
