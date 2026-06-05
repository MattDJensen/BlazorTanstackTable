# Blazor TanStack Table

A Blazor/Razor component wrapper around `@tanstack/table-core`.

The goal is to let Razor components define table columns, templates, toolbar content, and interaction points while TanStack Table owns table state and row-model work such as filtering, sorting, pagination, grouping, and selection as those features are added.

## Current Samples

- `/` - Basic table
- `/search` - Local search outside the table
- `/toolbar` - Toolbar row with search placed inside the table header
- `/column-filtering` - TanStack-backed column filters with per-column opt-out
- `/filter-actions` - Blazor buttons that drive TanStack filters through `@ref`
- `/filter-state` - active filters and filtered row state callbacks
- `/sorting` - TanStack-backed sorting with clickable headers
- `/column-visibility` - column helper panel, hidden columns, and non-hideable columns
- `/pagination` - TanStack-backed client-side pagination with page size options
- `/server-side-pagination` - server data callback with paging, search, filters, and sorting state
- `/excel-export` - Excel-compatible export for filtered/current/all rows
- `/grouping` - TanStack-backed grouping with Razor group header templates
- `/large-dataset` - 5,000-row performance baseline

## Docs

See [docs/USAGE.md](docs/USAGE.md) for the current component API and examples.
