"use client";

import { Plus, Trash2 } from "lucide-react";

type Props = {
  archived: { id: string; label: string }[];
  onRestore: (id: string) => void;
  onPurge?: (id: string) => void;
};

export function AdminRestoreSectionsDrawer({ archived, onRestore, onPurge }: Props) {
  if (!archived.length) return null;

  return (
    <div className="rounded-2xl border border-dashed border-gold/35 bg-emerald/10 p-5">
      <p className="font-royal text-[10px] uppercase tracking-[0.24em] text-gold">Deleted sections</p>
      <p className="mt-1 text-xs text-mist">Restore to the live layout, or remove permanently from this page.</p>
      <ul className="mt-4 flex flex-col gap-2">
        {archived.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onRestore(item.id)}
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-[#F8F7EF] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-champagne hover:border-gold"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Restore {item.label}
            </button>
            {onPurge ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Permanently remove “${item.label}” from this page? This cannot be undone.`)) {
                    onPurge(item.id);
                  }
                }}
                className="inline-flex items-center gap-2 rounded-full border border-red-400/40 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-red-300 hover:bg-red-950/20"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Delete forever
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}