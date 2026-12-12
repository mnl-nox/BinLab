import { CircuitBoard } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type LabId = "logic";

export type LabDefinition = {
  id: LabId;
  title: string;
  description: string;
  icon: LucideIcon;
  status: "Em desenvolvimento";
};

export const labs: LabDefinition[] = [
  {
    id: "logic",
    title: "Digital Logic Simulator",
    description: "Construa e investigue circuitos digitais",
    icon: CircuitBoard,
    status: "Em desenvolvimento"
  }
];
