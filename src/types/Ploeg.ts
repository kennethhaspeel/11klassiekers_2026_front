import type { Renner } from "./Renner";

export type Ploeg = {
  id: number;
  naam: string;
  renners: Renner[];
}