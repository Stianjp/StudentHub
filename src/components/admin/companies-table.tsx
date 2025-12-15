"use client";

import { useMemo, useState } from "react";
import { flexRender, getCoreRowModel, getFilteredRowModel, useReactTable, type ColumnDef, type ColumnFiltersState } from "@tanstack/react-table";
import { Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { Company, Package } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

type CompanyRow = Company & { package?: Package };

const columns: ColumnDef<CompanyRow>[] = [
  {
    header: "Bedrift",
    accessorKey: "name",
    cell: ({ row }) => (
      <div className="font-medium">
        {row.original.name}
        <p className="text-xs text-muted-foreground">{row.original.slug}</p>
      </div>
    )
  },
  {
    header: "Pakke",
    accessorKey: "package.name",
    cell: ({ row }) => {
      const label = row.original.package?.name ?? "Ikke tildelt";
      return (
        <Badge variant="secondary" className="capitalize">
          {label}
        </Badge>
      );
    }
  },
  {
    header: "Logo",
    accessorKey: "logoUrl",
    cell: ({ getValue }) => {
      const hasLogo = Boolean(getValue<string | null>());
      return <StatusPill ok={hasLogo} label={hasLogo ? "OK" : "Mangler"} />;
    }
  },
  {
    header: "Kontrakt",
    accessorKey: "contractSignedAt",
    cell: ({ getValue }) => {
      const signed = Boolean(getValue<string | null>());
      return <StatusPill ok={signed} label={signed ? "Signert" : "Pending"} />;
    }
  },
  {
    header: "Bord",
    cell: ({ row }) => {
      const limit = row.original.package?.tablesIncluded ?? 0;
      return (
        <span>
          {row.original.tablesRequested}/{limit}
        </span>
      );
    }
  },
  {
    header: "Ansatte",
    cell: ({ row }) => {
      const limit = row.original.package?.maxStaff ?? 0;
      return (
        <span>
          {row.original.staffCount}/{limit}
        </span>
      );
    }
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: ({ getValue }) => (
      <Badge className="capitalize">
        {String(getValue()).replace("_", " ")}
      </Badge>
    )
  }
];

export function CompaniesTable({ data }: { data: CompanyRow[] }) {
  const [filter, setFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const filteredData = useMemo(() => {
    if (!filter) return data;
    const lower = filter.toLowerCase();
    return data.filter((row) => row.name.toLowerCase().includes(lower));
  }, [data, filter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnFilters
    },
    onColumnFiltersChange: setColumnFilters
  });

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Søk bedrift..."
          className="pl-9"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-t border-border/60">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
        ok ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"
      )}
    >
      {label}
    </span>
  );
}
