"use client";

import { cn } from "@/lib/cn";

export type DataColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => React.ReactNode;
};

type DataTableProps<Row extends { id: string }> = {
  columns: DataColumn<Row>[];
  rows: Row[];
  selectedId?: string;
  onSelect?: (row: Row) => void;
};

export function DataTable<Row extends { id: string }>({
  columns,
  rows,
  selectedId,
  onSelect,
}: DataTableProps<Row>) {
  return (
    <table className="w-full border-collapse text-[14px]">
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              className="border-b border-line px-3 py-2.5 text-left text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted"
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.id}
            className={cn("opt cursor-pointer", selectedId === row.id && "bg-paper")}
            onClick={() => onSelect?.(row)}
          >
            {columns.map((column) => (
              <td key={column.key} className="border-b border-line px-3 py-3 align-middle">
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
