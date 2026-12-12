import { useState } from "react";
import { CircuitBoard } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import { labs, type LabId } from "./data/labs";
import LogicLab from "./labs/logic/LogicLab";

export default function App() {
  const [activeLab, setActiveLab] = useState<LabId>("logic");
  const [dark, setDark] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentLab = labs.find((lab) => lab.id === activeLab) ?? labs[0];

  return (
    <div className={dark ? "app-shell theme-dark" : "app-shell theme-light"}>
      <Sidebar
        labs={labs}
        activeLab={activeLab}
        mobileOpen={mobileOpen}
        onSelect={(id) => { setActiveLab(id); setMobileOpen(false); }}
        onClose={() => setMobileOpen(false)}
      />
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Fechar navegação" />}
      <main className="main-area">
        <Topbar
          title={currentLab.title}
          dark={dark}
          onToggleTheme={() => setDark((value) => !value)}
          onOpenMenu={() => setMobileOpen(true)}
        />
        <div className="page-wrap">
          <LogicLab />
          <footer className="app-footer">
            <span>BINLAB <b>·</b> DIGITAL LOGIC SIMULATOR</span>
            <span><CircuitBoard size={13} /> C17 · combinacional + DFF isolado</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
