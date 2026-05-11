import {
  createTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from "@tanstack/table-core";
import type {
  ColumnDef,
  FilterFn,
  SortingFn,
  Table
} from "@tanstack/table-core";

interface TanStackOptions {
  rows?: TanStackRow[];
  columns?: TanStackColumnOptions[];
  columnFilters?: TanStackColumnFilter[];
  columnVisibility?: Record<string, boolean>;
  sorting?: TanStackSort[];
  enablePagination?: boolean;
  pageIndex?: number;
  pageSize?: number;
  globalFilter?: string | null;
  searchCaseSensitive?: boolean;
}

interface TanStackRow {
  index: number;
  values?: Record<string, unknown>;
  sortValues?: Record<string, unknown>;
}

interface TanStackColumnOptions {
  id: string;
  enableGlobalFilter: boolean;
  enableColumnFilter: boolean;
  enableSorting: boolean;
  enableHiding: boolean;
  filterMode?: "Contains" | "Equals";
}

interface TanStackColumnFilter {
  id: string;
  value: string;
}

interface TanStackSort {
  id: string;
  desc: boolean;
}

interface TanStackCreateResult {
  id: string;
  rowIndexes: number[];
  filteredRowIndexes: number[];
  visibleColumnIds: string[];
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  rowCount: number;
}

const tableInstances = new Map<string, Table<TanStackRow>>();
let nextTableId = 1;

export function createTableInstance(options: TanStackOptions): TanStackCreateResult {
  const id = `table-${nextTableId++}`;
  tableInstances.set(id, buildTable(options));

  return getTableResult(id);
}

export function updateTableInstance(id: string, options: TanStackOptions): TanStackCreateResult {
  tableInstances.set(id, buildTable(options));

  return getTableResult(id);
}

export function disposeTableInstance(id: string): void {
  tableInstances.delete(id);
}

function buildTable(options: TanStackOptions): Table<TanStackRow> {
  const table = createConfiguredTable(options, normalizePageIndex(options));

  if (!options.enablePagination) {
    return table;
  }

  const pageCount = table.getPageCount();
  const requestedPageIndex = table.getState().pagination.pageIndex;

  if (pageCount > 0 && requestedPageIndex >= pageCount) {
    return createConfiguredTable(options, pageCount - 1);
  }

  return table;
}

function createConfiguredTable(options: TanStackOptions, pageIndex: number): Table<TanStackRow> {
  const globalFilterFn = options.searchCaseSensitive ? includesStringSensitive : includesString;

  return createTable<TanStackRow>({
    data: options.rows ?? [],
    columns: buildColumns(options.columns ?? [], globalFilterFn),
    state: {
      columnFilters: normalizeColumnFilters(options),
      columnVisibility: options.columnVisibility ?? {},
      sorting: normalizeSorting(options),
      pagination: {
        pageIndex,
        pageSize: normalizePageSize(options)
      },
      globalFilter: options.globalFilter ?? ""
    },
    onStateChange: () => {},
    renderFallbackValue: null,
    globalFilterFn,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(options.enablePagination ? { getPaginationRowModel: getPaginationRowModel() } : {})
  });
}

function normalizePageIndex(options: TanStackOptions): number {
  return Math.max(0, Math.trunc(options.pageIndex ?? 0));
}

function normalizePageSize(options: TanStackOptions): number {
  return Math.max(1, Math.trunc(options.pageSize ?? 10));
}

function buildColumns(columns: TanStackColumnOptions[], globalFilterFn: FilterFn<TanStackRow>): ColumnDef<TanStackRow>[] {
  return columns.map(column => ({
    id: column.id,
    accessorFn: row => row.values?.[column.id],
    enableColumnFilter: column.enableColumnFilter,
    enableHiding: column.enableHiding,
    enableGlobalFilter: column.enableGlobalFilter,
    enableSorting: column.enableSorting,
    filterFn: getColumnFilterFn(column, globalFilterFn),
    sortingFn: compareColumnValues
  }));
}

function getColumnFilterFn(column: TanStackColumnOptions, fallbackFilterFn: FilterFn<TanStackRow>): FilterFn<TanStackRow> {
  if (column.filterMode === "Equals") {
    return equalsString;
  }

  return fallbackFilterFn;
}

function normalizeColumnFilters(options: TanStackOptions): TanStackColumnFilter[] {
  const filterableColumns = new Set(
    (options.columns ?? [])
      .filter(column => column.enableColumnFilter)
      .map(column => column.id)
  );

  return (options.columnFilters ?? [])
    .filter(filter => filterableColumns.has(filter.id))
    .filter(filter => String(filter.value ?? "").trim().length > 0);
}

function normalizeSorting(options: TanStackOptions): TanStackSort[] {
  const sortableColumns = new Set(
    (options.columns ?? [])
      .filter(column => column.enableSorting)
      .map(column => column.id)
  );

  return (options.sorting ?? [])
    .filter(sort => sortableColumns.has(sort.id));
}

const includesString: FilterFn<TanStackRow> = (row, columnId, filterValue) => {
  const searchText = String(filterValue ?? "").trim();

  if (!searchText) {
    return true;
  }

  const rowValue = row.getValue(columnId);

  if (rowValue === null || rowValue === undefined) {
    return false;
  }

  return String(rowValue).toLocaleLowerCase().includes(searchText.toLocaleLowerCase());
};

const includesStringSensitive: FilterFn<TanStackRow> = (row, columnId, filterValue) => {
  const searchText = String(filterValue ?? "").trim();

  if (!searchText) {
    return true;
  }

  const rowValue = row.getValue(columnId);

  if (rowValue === null || rowValue === undefined) {
    return false;
  }

  return String(rowValue).includes(searchText);
};

const equalsString: FilterFn<TanStackRow> = (row, columnId, filterValue) => {
  const selectedValue = String(filterValue ?? "").trim();

  if (!selectedValue) {
    return true;
  }

  const rowValue = row.getValue(columnId);

  if (rowValue === null || rowValue === undefined) {
    return false;
  }

  return String(rowValue) === selectedValue;
};

const compareColumnValues: SortingFn<TanStackRow> = (rowA, rowB, columnId) => {
  const a = getSortValue(rowA.original, columnId);
  const b = getSortValue(rowB.original, columnId);

  if (a === b) {
    return 0;
  }

  if (a === null || a === undefined) {
    return -1;
  }

  if (b === null || b === undefined) {
    return 1;
  }

  if (typeof a === "number" && typeof b === "number") {
    return a > b ? 1 : -1;
  }

  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base"
  });
};

function getSortValue(row: TanStackRow, columnId: string): unknown {
  return row.sortValues?.[columnId] ?? row.values?.[columnId];
}

function getRowIndexes(id: string): number[] {
  const table = tableInstances.get(id);

  if (!table) {
    return [];
  }

  return table.getRowModel().rows.map(row => row.original.index);
}

function getVisibleColumnIds(id: string): string[] {
  const table = tableInstances.get(id);

  if (!table) {
    return [];
  }

  return table.getVisibleLeafColumns().map(column => column.id);
}

function getFilteredRowIndexes(id: string): number[] {
  const table = tableInstances.get(id);

  if (!table) {
    return [];
  }

  return table.getPrePaginationRowModel().rows.map(row => row.original.index);
}

function getTableResult(id: string): TanStackCreateResult {
  const table = tableInstances.get(id);
  const pagination = table?.getState().pagination ?? { pageIndex: 0, pageSize: 10 };
  const rowCount = getFilteredRowIndexes(id).length;

  return {
    id,
    rowIndexes: getRowIndexes(id),
    filteredRowIndexes: getFilteredRowIndexes(id),
    visibleColumnIds: getVisibleColumnIds(id),
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    pageCount: table?.getPageCount() ?? 0,
    rowCount
  };
}
