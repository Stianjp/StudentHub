"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PackageTier } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

export type FloorStand = {
  id: string;
  label: string;
  status: "available" | "reserved" | "occupied";
  companyName?: string;
  packageTier?: PackageTier;
  notes?: string;
};

interface FloorPlanProps {
  stands: FloorStand[];
}

const statusCopy: Record<FloorStand["status"], string> = {
  available: "Ledig",
  reserved: "Holdt av",
  occupied: "Bekreftet"
};

const statusColors: Record<FloorStand["status"], string> = {
  available: "fill-emerald-100 stroke-emerald-400",
  reserved: "fill-amber-100 stroke-amber-400",
  occupied: "fill-primary/30 stroke-primary"
};

const tierBadges: Record<PackageTier, string> = {
  silver: "bg-slate-200 text-slate-800",
  gold: "bg-amber-200 text-amber-900",
  gold_dinner: "bg-amber-200 text-amber-900",
  platinum: "bg-indigo-200 text-indigo-900"
};

export function FloorPlan({ stands }: FloorPlanProps) {
  const [selected, setSelected] = useState<FloorStand | undefined>(stands[0]);
  const standLookup = useMemo(() => Object.fromEntries(stands.map((stand) => [stand.id, stand])), [stands]);

  useEffect(() => {
    if (!stands.length) {
      setSelected(undefined);
      return;
    }
    if (!stands.some((stand) => stand.id === selected?.id)) {
      setSelected(stands[0]);
    }
  }, [stands, selected?.id]);

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card className="p-4">
        <div className="flex items-center justify-between pb-4">
          <div>
            <p className="text-sm uppercase tracking-wide text-muted-foreground">Plantegning</p>
            <h3 className="text-lg font-semibold">Hovedsal</h3>
          </div>
          <div className="flex gap-3 text-xs text-muted-foreground">
            <LegendDot color="bg-primary/40" label="Opptatt" />
            <LegendDot color="bg-amber-300" label="Holdt av" />
            <LegendDot color="bg-emerald-200" label="Ledig" />
          </div>
        </div>
        {stands.length ? (
          <svg viewBox="0 0 480 280" className="h-auto w-full rounded-2xl border border-dashed border-border bg-muted p-4">
            {stands.map((stand, index) => {
              const col = index % 4;
              const row = Math.floor(index / 4);
              const x = 20 + col * 110;
              const y = 20 + row * 70;
              return (
                <g
                  key={stand.id}
                  className="cursor-pointer"
                  onClick={() => setSelected(standLookup[stand.id])}
                >
                  <rect
                    x={x}
                    y={y}
                    width="100"
                    height="60"
                    rx="12"
                    className={cn("stroke-[2px] transition-all", statusColors[stand.status], {
                      "stroke-foreground": selected?.id === stand.id
                    })}
                    opacity={selected?.id === stand.id ? 0.9 : 0.8}
                  />
                  <text x={x + 50} y={y + 32} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">
                    {stand.label}
                  </text>
                </g>
              );
            })}
            <rect x="370" y="10" width="90" height="260" rx="18" className="fill-accent/20 stroke-accent" />
            <text x="415" y="142" textAnchor="middle" className="fill-foreground font-semibold">
              Scene
            </text>
          </svg>
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 text-center text-sm text-muted-foreground">
            Ingen stands er koblet til denne tegningen ennå.
            <p className="mt-1 max-w-xs text-xs">
              Synkroniser stand-data fra Supabase eller importer ID-er fra SVG-filen din.
            </p>
          </div>
        )}
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Stand-info</CardTitle>
          <CardDescription>Klikk i plantegningen for detaljer.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {selected ? (
            <>
              <p className="text-sm text-muted-foreground">Stand {selected.label}</p>
              <div className="flex items-center gap-2 text-base font-semibold">
                {selected.companyName ?? "Ledig stand"}
                {selected.packageTier && <Badge className={cn("text-xs", tierBadges[selected.packageTier])}>{selected.packageTier}</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{statusCopy[selected.status]}</p>
              {selected.notes && <p className="text-sm text-muted-foreground">{selected.notes}</p>}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Ingen stand valgt.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("h-2.5 w-2.5 rounded-full", color)} />
      {label}
    </div>
  );
}
