import { clsx, type ClassValue } from "clsx"
import { cn } from "./utils"

/** Combina receitas reutilizáveis e preserva as classes de estado dos seletores. */
export function createStyles(recipes: Record<string, string | string[]>) {
  return (...values: ClassValue[]) => {
    const names = clsx(values).split(/\s+/).filter(Boolean)
    return cn(names, names.map((name) => recipes[name]))
  }
}
