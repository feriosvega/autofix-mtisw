import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { NAV_SHORTCUTS, isEditable, modalOpen, submitCurrentForm } from "./shortcuts";

export default function useKeyboardShortcuts({ onHelp }) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.defaultPrevented || e.altKey) return;
      const active = document.activeElement;

      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        if (submitCurrentForm(active)) e.preventDefault();
        return;
      }
      if (e.ctrlKey || e.metaKey || isEditable(active) || modalOpen()) return;

      if (e.key === "?") {
        e.preventDefault();
        onHelp();
      } else if (e.key === "/") {
        const search = document.querySelector('[data-shortcut="search"]');
        if (search) {
          e.preventDefault();
          search.focus();
        }
      } else {
        const path = NAV_SHORTCUTS[e.key.toLowerCase()];
        if (path) {
          e.preventDefault();
          navigate(path);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, onHelp]);
}
