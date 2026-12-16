import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export interface TableProps extends React.ComponentProps<"table"> {}

/**
 * Tabular data with hairline rows and no zebra striping. Scrolls horizontally
 * on narrow screens. Compose with TableHeader, TableBody, TableRow, TableHead, TableCell.
 *
 * @example
 * <Table><TableHeader><TableRow><TableHead>Employee</TableHead></TableRow></TableHeader>
 *   <TableBody><TableRow><TableCell>Priya Nair</TableCell></TableRow></TableBody></Table>
 */
export function Table({ className, ...props }: TableProps) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className={cn("w-full border-collapse text-left text-ui", className)} {...props} />
    </div>
  );
}

export interface TableHeaderProps extends React.ComponentProps<"thead"> {}
/** The table's header group. */
export function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead className={cn("border-b border-border", className)} {...props} />;
}

export interface TableBodyProps extends React.ComponentProps<"tbody"> {}
/** The table's body group. */
export function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

export interface TableRowProps extends React.ComponentProps<"tr"> {}
/** One row; highlights subtly on hover. */
export function TableRow({ className, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        "border-b border-border transition-colors hover:bg-muted/60 data-[state=selected]:bg-brand-subtle/50",
        className,
      )}
      {...props}
    />
  );
}

export const tableCellVariants = cva("px-3 first:pl-0 last:pr-0 whitespace-nowrap", {
  variants: {
    align: { left: "text-left", right: "text-right tabular-nums", center: "text-center" },
  },
  defaultVariants: { align: "left" },
});

export interface TableHeadProps
  extends Omit<React.ComponentProps<"th">, "align">,
    VariantProps<typeof tableCellVariants> {}
/** A column heading. Use `align="right"` for numeric columns. */
export function TableHead({ className, align, ...props }: TableHeadProps) {
  return (
    <th
      scope="col"
      className={cn(
        tableCellVariants({ align }),
        "h-9 text-caption font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps
  extends Omit<React.ComponentProps<"td">, "align">,
    VariantProps<typeof tableCellVariants> {}
/** A data cell. Use `align="right"` for numbers so they line up. */
export function TableCell({ className, align, ...props }: TableCellProps) {
  return <td className={cn(tableCellVariants({ align }), "h-12", className)} {...props} />;
}
