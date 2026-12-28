"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function UnsavedChangesGuard() {
  const pathname = usePathname();
  const isDirtyRef = useRef(false);
  const hasPushedGuardRef = useRef(false);

  // Reset dirty state when navigating to a new route
  useEffect(() => {
    isDirtyRef.current = false;
    hasPushedGuardRef.current = false;
  }, [pathname]);

  useEffect(() => {
    const setDirty = () => {
      if (!isDirtyRef.current) {
        isDirtyRef.current = true;
        if (!hasPushedGuardRef.current) {
          window.history.pushState({ __unsavedGuard: true }, "", window.location.href);
          hasPushedGuardRef.current = true;
        }
      }
    };

    const clearDirty = () => {
      isDirtyRef.current = false;
    };

    const markDirtyIfFormField = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return;
      const main = document.querySelector("main");
      if (!main || !main.contains(target)) return;
      if (target.closest("form")) {
        setDirty();
      }
    };

    const handleInput = (e: Event) => markDirtyIfFormField(e.target);
    const handleChange = (e: Event) => markDirtyIfFormField(e.target);

    const handleSubmit = () => {
      clearDirty();
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirtyRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };

    const handlePopState = () => {
      if (!isDirtyRef.current) return;
      const confirmed = window.confirm(
        "You have unsaved changes! Please save your changes first.\n\nAre you sure you want to leave this page without saving?"
      );
      if (!confirmed) {
        window.history.pushState({ __unsavedGuard: true }, "", window.location.href);
      } else {
        clearDirty();
        hasPushedGuardRef.current = false;
        window.history.back();
      }
    };

    const handleLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const btn = target.closest("button");
      if (btn) {
        const text = (btn.textContent || "").toLowerCase();
        if (btn.getAttribute("type") === "submit" || text.includes("save")) {
          clearDirty();
          return;
        }
        if (btn.closest("form") && (text.includes("add") || text.includes("remove") || text.includes("delete"))) {
          setDirty();
        }
        return;
      }

      if (!isDirtyRef.current) return;

      const anchor = target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || anchor.getAttribute("target") === "_blank") return;
      if (href === pathname) return;

      const confirmed = window.confirm(
        "You have unsaved changes! Please save your changes first.\n\nAre you sure you want to leave this page without saving?"
      );
      if (!confirmed) {
        e.preventDefault();
        e.stopPropagation();
      } else {
        clearDirty();
      }
    };

    document.addEventListener("input", handleInput, true);
    document.addEventListener("change", handleChange, true);
    document.addEventListener("submit", handleSubmit, true);
    document.addEventListener("click", handleLinkClick, true);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("input", handleInput, true);
      document.removeEventListener("change", handleChange, true);
      document.removeEventListener("submit", handleSubmit, true);
      document.removeEventListener("click", handleLinkClick, true);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [pathname]);

  return null;
}
