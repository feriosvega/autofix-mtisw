// Atajos de teclado para usuarios frecuentes (heurística 7: flexibilidad y eficiencia de uso).
// Las teclas sueltas solo funcionan cuando el foco no está en un campo de texto, para no interferir al escribir.
export const NAV_SHORTCUTS = { i: "/home", v: "/vehicles", r: "/repairs", n: "/repairs/new" };

export const SHORTCUT_LIST = [
  { keys: ["I"], label: "Ir al panel de control" },
  { keys: ["V"], label: "Ir a Vehículos" },
  { keys: ["R"], label: "Ir a Reparaciones" },
  { keys: ["N"], label: "Registrar una nueva reparación" },
  { keys: ["/"], label: "Ir al buscador de la pantalla" },
  { keys: ["Ctrl", "Enter"], label: "Guardar el formulario" },
  { keys: ["?"], label: "Abrir esta ayuda" },
  { keys: ["Esc"], label: "Cerrar ayuda o diálogos" },
];

const EDITABLE = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export const isEditable = (el) => Boolean(el) && (EDITABLE.has(el.tagName) || el.isContentEditable);

export const modalOpen = () => Boolean(document.querySelector(".MuiModal-root:not(.MuiModal-hidden)"));

// Envía el formulario donde está el foco o, si no hay foco en uno, el formulario principal de la pantalla
export const submitCurrentForm = (active) => {
  const form = active?.closest?.("form") || document.querySelector("main form");
  if (!form) return false;
  form.requestSubmit();
  return true;
};
