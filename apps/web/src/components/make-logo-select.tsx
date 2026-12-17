"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Eye, Search, X } from "lucide-react";

export type MakeLogoOption = {
  /** قيمة الفلترة (إنجليزي ثابتاً) */
  name: string;
  /** الاسم المعروض بحسب اللغة */
  label?: string;
  logo?: string | null;
};

function optionLabel(option: MakeLogoOption) {
  return option.label?.trim() || option.name;
}

export function MakeLogoSelect({
  value,
  options,
  allLabel,
  allOptionLabel,
  searchLabel,
  emptyLabel,
  onChange,
}: {
  value: string;
  options: MakeLogoOption[];
  allLabel: string;
  allOptionLabel: string;
  searchLabel: string;
  emptyLabel: string;
  onChange: (value: string) => void;
}) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find((option) => option.name === value);
  const isArabic = allLabel.includes("ال");

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return options;
    return options.filter((option) => {
      const label = optionLabel(option).toLocaleLowerCase();
      const name = option.name.toLocaleLowerCase();
      return label.includes(q) || name.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function select(name: string) {
    setOpen(false);
    setQuery("");
    onChange(name);
  }

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center gap-2 rounded-xl border border-accent/20 bg-black/20 px-3 py-2.5 text-sm text-foreground outline-none backdrop-blur-sm transition hover:border-accent/40 focus:border-accent/55 focus:bg-black/30"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white p-1">
          {selected?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selected.logo}
              alt=""
              className="h-full w-full object-contain"
            />
          ) : (
            <Eye className="h-4 w-4 text-accent" aria-hidden />
          )}
        </span>
        <span className="min-w-0 flex-1 truncate text-start">
          {selected ? optionLabel(selected) : allLabel}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-accent transition ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {mounted && open
        ? createPortal(
            <div
              className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={
                  isArabic ? "اختيار ماركة السيارة" : "Choose a car make"
                }
                className="flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-accent/30 bg-[#04121a] shadow-2xl shadow-black/80 sm:max-w-2xl sm:rounded-3xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5">
                  <div>
                    <h2 className="text-base font-bold text-foreground sm:text-lg">
                      {isArabic ? "اختر ماركة السيارة" : "Choose a car make"}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-foreground/50">
                      {isArabic
                        ? `${options.length} ماركة متوفرة في المخزون`
                        : `${options.length} makes available`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label={isArabic ? "إغلاق" : "Close"}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-foreground/60 transition hover:border-accent/40 hover:bg-white/5 hover:text-accent"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-3 sm:px-5 sm:pt-4">
                  <div className="flex items-center gap-2 rounded-xl border border-accent/20 bg-black/35 px-3 focus-within:border-accent/55">
                    <Search className="h-4 w-4 text-accent" />
                    <input
                      autoFocus={
                        typeof window !== "undefined" &&
                        window.matchMedia("(pointer: fine)").matches
                      }
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder={searchLabel}
                      className="min-w-0 flex-1 bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-foreground/40"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label={isArabic ? "مسح البحث" : "Clear search"}
                        className="text-foreground/45 hover:text-accent"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div
                  role="listbox"
                  className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto px-3 pb-5 sm:grid-cols-3 sm:px-5"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={!value}
                    onClick={() => select("")}
                    className={`relative flex min-h-20 items-center gap-3 rounded-2xl border p-3 text-start transition ${
                      !value
                        ? "border-accent/60 bg-accent/15 text-accent"
                        : "border-white/10 bg-white/[0.025] text-foreground/80 hover:border-accent/35 hover:bg-white/5"
                    }`}
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5">
                      <Eye className="h-5 w-5 text-accent" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold">
                      {allOptionLabel}
                    </span>
                    {!value && (
                      <Check className="absolute end-2 top-2 h-4 w-4" />
                    )}
                  </button>

                  {filtered.map((option) => {
                    const active = option.name === value;
                    return (
                      <button
                        key={option.name}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => select(option.name)}
                        className={`relative flex min-h-20 items-center gap-3 rounded-2xl border p-3 text-start transition ${
                          active
                            ? "border-accent/60 bg-accent/15 text-accent"
                            : "border-white/10 bg-white/[0.025] text-foreground/85 hover:border-accent/35 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white p-1.5">
                          {option.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={option.logo}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-[10px] font-black text-slate-500">
                              {optionLabel(option).slice(0, 2)}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {optionLabel(option)}
                        </span>
                        {active && (
                          <Check className="absolute end-2 top-2 h-4 w-4" />
                        )}
                      </button>
                    );
                  })}

                  {!filtered.length && (
                    <p className="col-span-2 px-3 py-10 text-center text-sm text-foreground/50 sm:col-span-3">
                      {emptyLabel}
                    </p>
                  )}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
