# Blazor TanStack Table Usage

This document tracks the public API as it exists today. The project is intentionally early: the Blazor components are the Razor-facing API, and `@tanstack/table-core` is used through the TypeScript adapter in the Razor Class Library.

## Build Pipeline

The RCL builds its TypeScript adapter before the .NET project builds:

```bash
cd src/BlazorTanstackTable
npm install
npm run build
```

The adapter source is:

```text
src/BlazorTanstackTable/ts/blazorTanstackTable.ts
```

The browser-served bundle is:

```text
src/BlazorTanstackTable/wwwroot/blazorTanstackTable.js
```

The .NET build also runs the npm build target:

```bash
dotnet build BlazorTanstackTable.slnx
```

## Basic Table

Use `TanStackTable` with a row type and child `TanStackColumn` definitions.

```razor
<TanStackTable TItem="Person"
               Items="@people"
               Class="sample-table"
               HeaderClass="sample-table__head">
    <TanStackColumn TItem="Person"
                    Id="name"
                    Header="Name"
                    Value="@(person => person.Name)" />

    <TanStackColumn TItem="Person"
                    Id="role"
                    Header="Role"
                    Value="@(person => person.Role)" />
</TanStackTable>
```

## Column Definitions

`TanStackColumn` currently supports:

- `Id`: required unique column ID. This is the ID passed into TanStack Table.
- `Header`: simple text header.
- `HeaderTemplate`: custom header markup.
- `FilterTemplate`: custom filter markup rendered inside the column header.
- `Value`: value used for display and default search value.
- `SearchValue`: value passed to the TanStack global filter for this column.
- `Searchable`: whether the column participates in global search.
- `Filterable`: whether the column can be filtered with column filter state.
- `FilterMode`: how the column filter matches values. Current options are `Contains` and `Equals`.
- `CellTemplate`: custom Razor cell rendering.
- `HeaderClass`, `HeaderStyle`, `CellClass`, `CellStyle`, `Class`, `Style`: styling hooks.
- `CellClassSelector`, `CellStyleSelector`: per-row cell styling hooks.

Template example:

```razor
<TanStackColumn TItem="Incident"
                Id="severity"
                Header="Severity"
                Value="@(incident => incident.Severity)">
    <CellTemplate Context="incident">
        <span class="status-pill">@incident.Severity</span>
    </CellTemplate>
</TanStackColumn>
```

## Search

Search is backed by TanStack Table global filtering.

The simplest option renders search outside the table:

```razor
<TanStackTable TItem="Incident"
               Items="@incidents"
               ShowSearch="true"
               @bind-SearchText="@searchText"
               SearchPlaceholder="Search title or owner"
               SearchableColumns="@searchableColumns">
    ...
</TanStackTable>
```

Search-related table parameters:

- `ShowSearch`: renders the default `TanStackSearch` component outside the table.
- `SearchText` / `SearchTextChanged`: controlled search state.
- `SearchPlaceholder`: default placeholder for search components.
- `SearchableColumns`: optional list of column IDs that search should include.
- `SearchCaseSensitive`: switches the adapter to case-sensitive filtering.
- `SearchContainerClass`, `SearchContainerStyle`, `SearchInputClass`, `SearchInputStyle`: default styling for `TanStackSearch`.

Column-level search parameters:

- `Searchable`: opt a column in or out.
- `SearchValue`: provide a search-specific value when display rendering differs from filter text.

## Toolbar

`TanStackToolbar` renders as a toolbar row inside the table header, above the column header row.

```razor
<TanStackTable TItem="Deployment" Items="@deployments">
    <TanStackToolbar Class="table-toolbar">
        <div class="table-toolbar-content">
            <strong>Deployments</strong>
            <TanStackSearch />
        </div>
    </TanStackToolbar>

    <TanStackColumn TItem="Deployment"
                    Id="service"
                    Header="Service"
                    Value="@(deployment => deployment.Service)" />
</TanStackTable>
```

Toolbar parameters:

- `ChildContent`: toolbar content.
- `Class`: class applied to the toolbar `<th>`.
- `Style`: inline style applied to the toolbar `<th>`.

The toolbar spans all currently registered columns.

## Column Filtering

Column filters are backed by TanStack Table column filtering. Place `TanStackColumnFilter` inside the table, often in a toolbar.

```razor
<TanStackTable TItem="Incident" Items="@incidents">
    <TanStackToolbar>
        <TanStackColumnFilter ColumnId="service"
                              Placeholder="Filter service" />

        <TanStackColumnFilter ColumnId="status"
                              Placeholder="Filter status" />
    </TanStackToolbar>

    <TanStackColumn TItem="Incident"
                    Id="service"
                    Header="Service"
                    Value="@(incident => incident.Service)" />

    <TanStackColumn TItem="Incident"
                    Id="owner"
                    Header="Owner"
                    Value="@(incident => incident.Owner)"
                    Filterable="false" />
</TanStackTable>
```

Table-level column filter parameter:

- `Filterable`: enables or disables column filtering for the table.

Column-level filter parameter:

- `Filterable`: enables or disables column filtering for an individual column.
- `FilterMode`: controls how filter values match the column. Use `TanStackFilterMode.Contains` for search-style filters and `TanStackFilterMode.Equals` for exact value filters.

`TanStackColumnFilter` parameters:

- `ColumnId`: required column ID to filter.
- `Placeholder`: input placeholder.
- `Class`: filter container class.
- `Style`: filter container style.
- `InputClass`: input class.
- `InputStyle`: input style.
- unmatched attributes are passed to the `<input>`.

If the table or target column is not filterable, `TanStackColumnFilter` renders disabled.

Exact-value filters can be rendered as a select dropdown generated from the column values:

```razor
<TanStackColumnValueFilter ColumnId="environment"
                           SelectClass="value-filter-select" />

<TanStackColumn TItem="Incident"
                Id="environment"
                Header="Environment"
                Value="@(incident => incident.Environment)"
                FilterMode="TanStackFilterMode.Equals" />
```

`TanStackColumnValueFilter` parameters:

- `ColumnId`: required column ID to filter.
- `ShowAllOption`: shows an option that clears the filter.
- `AllText`: text for the clear option.
- `Class`: container class.
- `Style`: container style.
- `SelectClass`: select element class.
- `SelectStyle`: select element style.
- unmatched attributes are passed to the `<select>`.

Column filters can also be embedded directly in headers with `FilterTemplate`:

```razor
<TanStackColumn TItem="Incident"
                Id="status"
                Header="Status"
                Value="@(incident => incident.Status)">
    <FilterTemplate>
        <TanStackColumnFilter ColumnId="status"
                              Placeholder="Filter status" />
    </FilterTemplate>
</TanStackColumn>
```

Column filters can also be driven from Blazor code with a table reference:

```razor
<button type="button" @onclick="ShowErrors">Errors</button>
<button type="button" @onclick="ClearFilters">Clear</button>

<TanStackTable @ref="_table" TItem="Incident" Items="@incidents">
    <TanStackColumn TItem="Incident"
                    Id="status"
                    Header="Status"
                    Value="@(incident => incident.Status)"
                    FilterMode="TanStackFilterMode.Equals" />
</TanStackTable>

@code {
    private TanStackTable<Incident>? _table;

    private async Task ShowErrors()
    {
        if (_table is not null)
        {
            await _table.ClearFiltersAsync();
            await _table.SetFilterAsync("status", "Error");
        }
    }

    private async Task ClearFilters()
    {
        if (_table is not null)
        {
            await _table.ClearFiltersAsync();
        }
    }
}
```

Imperative filter methods:

- `SetFilterAsync(columnId, value)`: sets or clears one column filter.
- `ClearFilterAsync(columnId)`: clears one column filter.
- `ClearFiltersAsync()`: clears all column filters.

Filter state can be read directly from a table reference:

- `Filters`: active column filters.
- `FilteredItems`: current visible item instances.
- `FilteredRows`: current visible rows with visible index and original source index.

You can also subscribe to state changes:

```razor
<TanStackTable TItem="Incident"
               Items="@incidents"
               FiltersChanged="OnFiltersChanged"
               FilteredRowsChanged="OnFilteredRowsChanged">
    ...
</TanStackTable>

@code {
    private IReadOnlyDictionary<string, string> filters = new Dictionary<string, string>();
    private IReadOnlyList<TanStackTableRow<Incident>> rows = [];

    private Task OnFiltersChanged(IReadOnlyDictionary<string, string> nextFilters)
    {
        filters = nextFilters;
        return Task.CompletedTask;
    }

    private Task OnFilteredRowsChanged(IReadOnlyList<TanStackTableRow<Incident>> nextRows)
    {
        rows = nextRows;
        return Task.CompletedTask;
    }
}
```

Filter state callbacks:

- `FiltersChanged`
- `FilteredItemsChanged`
- `FilteredRowsChanged`

## Sorting

Sorting is backed by TanStack Table sorting state and `getSortedRowModel()`. Header labels are clickable when sorting is enabled.

```razor
<TanStackTable TItem="Deployment"
               Items="@deployments"
               SortMode="TanStackSortMode.Multiple"
               SortsChanged="OnSortsChanged">
    <TanStackColumn TItem="Deployment"
                    Id="service"
                    Header="Service"
                    Value="@(deployment => deployment.Service)" />

    <TanStackColumn TItem="Deployment"
                    Id="duration"
                    Header="Duration"
                    Value="@(deployment => deployment.DurationMs)" />

    <TanStackColumn TItem="Deployment"
                    Id="owner"
                    Header="Owner"
                    Value="@(deployment => deployment.Owner)"
                    Sortable="false" />
</TanStackTable>
```

Table-level sorting parameters:

- `Sortable`: enables or disables sorting for the table.
- `SortMode`: `Single` or `Multiple`. In multiple mode, shift-click appends header sorts.
- `SortsChanged`: raised when the sorting state changes.

Column-level sorting parameters:

- `Sortable`: enables or disables sorting for an individual column.
- `SortValue`: value passed to TanStack sorting when it differs from the displayed value.

Sorting can also be driven from Blazor code with a table reference:

```razor
<button type="button" @onclick="SortByDuration">Duration desc</button>

<TanStackTable @ref="_table" TItem="Deployment" Items="@deployments">
    ...
</TanStackTable>

@code {
    private TanStackTable<Deployment>? _table;

    private async Task SortByDuration()
    {
        if (_table is not null)
        {
            await _table.SetSortAsync("duration", desc: true);
        }
    }
}
```

Sorting methods:

- `SetSortAsync(columnId, desc, append)`: sets one sort. `append` is honored when `SortMode` is `Multiple`.
- `ClearSortAsync(columnId)`: clears one sort.
- `ClearSortsAsync()`: clears all sorts.

## Column Visibility

Column visibility is backed by TanStack Table column visibility state. Use `TanStackColumnPanel` to render a helper panel of hideable columns.

```razor
<TanStackTable TItem="ServiceRow" Items="@rows">
    <TanStackToolbar>
        <TanStackColumnPanel />
    </TanStackToolbar>

    <TanStackColumn TItem="ServiceRow"
                    Id="service"
                    Header="Service"
                    Value="@(row => row.Service)"
                    Hideable="false" />

    <TanStackColumn TItem="ServiceRow"
                    Id="region"
                    Header="Region"
                    Value="@(row => row.Region)"
                    Hidden="true" />
</TanStackTable>
```

Table-level visibility parameters:

- `Hideable`: enables or disables user hiding for the table.
- `ColumnVisibilityChanged`: raised when visible columns change.

Column-level visibility parameters:

- `Hidden`: column starts hidden.
- `Hideable`: column appears in the helper panel and can be toggled.

`TanStackColumnPanel` parameters:

- `Class`: panel container class.
- `Style`: panel container style.
- `OptionClass`: class for each checkbox label.
- unmatched attributes are passed to the panel container.

Visibility can also be driven from Blazor code with a table reference:

```razor
<TanStackTable @ref="_table" TItem="ServiceRow" Items="@rows">
    ...
</TanStackTable>

@code {
    private TanStackTable<ServiceRow>? _table;

    private async Task HideRegion()
    {
        if (_table is not null)
        {
            await _table.SetColumnVisibleAsync("region", false);
        }
    }
}
```

Visibility state:

- `ColumnVisibility`: current visible/hidden state by column ID.
- `SetColumnVisibleAsync(columnId, visible)`: sets one column visibility value.

## Pagination

Client-side pagination is backed by TanStack Table pagination state and `getPaginationRowModel()`.

```razor
<TanStackTable TItem="JobRun"
               Items="@runs"
               ShowPager="true"
               @bind-PageIndex="@pageIndex"
               @bind-PageSize="@pageSize"
               PageSizeOptions="@pageSizeOptions">
    <TanStackColumn TItem="JobRun"
                    Id="name"
                    Header="Run"
                    Value="@(run => run.Name)" />
</TanStackTable>
```

Pagination parameters:

- `Paginated`: enables pagination without rendering the built-in pager.
- `ShowPager`: enables pagination and renders the built-in pager.
- `PageIndex` / `PageIndexChanged`: zero-based current page state.
- `PageSize` / `PageSizeChanged`: current row count per page.
- `PageSizeOptions`: values shown in the built-in page size selector.
- `RowsPerPageText`: label text for the built-in page size selector.
- `PagerClass`, `PagerStyle`, `PagerButtonClass`, `PagerSelectClass`: built-in pager styling hooks.

Pagination state and methods:

- `PageCount`: current number of pages after search, filters, and sorting.
- `TotalRowCount`: current row count after search, filters, and sorting.
- `SetPageIndexAsync(pageIndex)`: moves to a specific zero-based page.
- `SetPageSizeAsync(pageSize)`: changes page size and returns to the first page.
- `FirstPageAsync()`, `PreviousPageAsync()`, `NextPageAsync()`, `LastPageAsync()`.

`FilteredItems` and `FilteredRows` remain the full filtered/sorted row set. The table body renders the current page rows when pagination is enabled.

## Server-Side Data

Use `ServerData` when the table should request only the current page from application code. The callback receives the current table state and returns items plus the total item count after server-side search, filters, and sorting.

```razor
<TanStackTable TItem="OrderRow"
               ServerData="LoadOrders"
               ShowPager="true"
               PageSizeOptions="@pageSizeOptions">
    <ChildContent>
        <TanStackToolbar>
            <TanStackSearch Placeholder="Search orders" />
            <TanStackColumnFilter ColumnId="status"
                                  Placeholder="Filter status" />
        </TanStackToolbar>

        <TanStackColumn TItem="OrderRow"
                        Id="order"
                        Header="Order"
                        Value="@(order => order.OrderNumber)" />
    </ChildContent>

    <LoadingTemplate>
        <span>Loading orders...</span>
    </LoadingTemplate>
</TanStackTable>

@code {
    private static Task<TanStackTableData<OrderRow>> LoadOrders(TanStackTableState state)
    {
        var query = Orders.AsEnumerable();

        var total = query.Count();
        var page = query
            .Skip(state.PageIndex * state.PageSize)
            .Take(state.PageSize)
            .ToArray();

        return Task.FromResult(new TanStackTableData<OrderRow>(page, total));
    }
}
```

Server data parameters:

- `ServerData`: callback used to load table data from application code.
- `ManualPagination`, `ManualSorting`, `ManualFiltering`: disable client-side row-model work for the matching feature. These are automatically treated as enabled when `ServerData` is set.
- `Loading`: externally controlled loading flag.
- `LoadingTemplate`: custom content rendered in the table body while loading.

`TanStackTableState` includes:

- `PageIndex`
- `PageSize`
- `Sorts`
- `Filters`
- `SearchText`
- `GroupBy`
- `CancellationToken`

`TanStackTableData<TItem>` includes:

- `Items`: rows for the current page.
- `TotalItemCount`: total rows after server-side search, filters, and sorting.

## Excel Export

Call `ExportToExcelAsync` on a table reference to download an Excel-compatible `.xls` file. By default, export uses filtered/sorted rows and currently visible/exportable columns.

```razor
<button type="button" @onclick="ExportInvoices">Export</button>

<TanStackTable @ref="_table" TItem="Invoice" Items="@invoices">
    <TanStackColumn TItem="Invoice"
                    Id="number"
                    Header="Invoice"
                    Value="@(invoice => invoice.Number)" />

    <TanStackColumn TItem="Invoice"
                    Id="amount"
                    Header="Amount"
                    Value="@(invoice => invoice.Amount)"
                    ExportValue='@(invoice => invoice.Amount.ToString("C"))' />

    <TanStackColumn TItem="Invoice"
                    Id="actions"
                    Header="Actions"
                    Value="@(invoice => string.Empty)"
                    Exportable="false" />
</TanStackTable>

@code {
    private TanStackTable<Invoice>? _table;

    private async Task ExportInvoices()
    {
        if (_table is not null)
        {
            await _table.ExportToExcelAsync(new()
            {
                FileName = "invoices.xls",
                WorksheetName = "Invoices"
            });
        }
    }
}
```

Export options:

- `FileName`: downloaded file name.
- `WorksheetName`: Excel worksheet name.
- `RowScope`: `Filtered`, `CurrentPage`, or `All`.
- `IncludeHiddenColumns`: includes hidden but exportable columns.
- `IncludeColumnHeaders`: includes the header row.

Column export parameters:

- `Exportable`: excludes a column from export when `false`.
- `ExportValue`: custom value used for export.

## Grouping

Grouping is backed by TanStack Table grouping and expanded row models. Use `GroupBy` for initial/controlled grouping or a table reference for imperative grouping.

```razor
<button type="button" @onclick="GroupByStatus">Group by status</button>
<button type="button" @onclick="ClearGrouping">Clear</button>

<TanStackTable @ref="_table"
               TItem="Deployment"
               Items="@deployments"
               GroupByChanged="OnGroupByChanged"
               GroupRowClass="group-row"
               GroupCellClass="group-cell">
    <ChildContent>
        <TanStackColumn TItem="Deployment"
                        Id="service"
                        Header="Service"
                        Value="@(deployment => deployment.Service)"
                        Groupable="false" />

        <TanStackColumn TItem="Deployment"
                        Id="status"
                        Header="Status"
                        Value="@(deployment => deployment.Status)" />
    </ChildContent>

    <GroupHeaderTemplate Context="group">
        <strong>@group.Header: @group.Value</strong>
        <span>@group.Count rows</span>
    </GroupHeaderTemplate>
</TanStackTable>

@code {
    private TanStackTable<Deployment>? _table;

    private async Task GroupByStatus()
    {
        if (_table is not null)
        {
            await _table.SetGroupByAsync("status");
        }
    }

    private async Task ClearGrouping()
    {
        if (_table is not null)
        {
            await _table.ClearGroupingAsync();
        }
    }
}
```

Grouping parameters:

- `Groupable`: enables or disables grouping at the table level.
- `GroupBy` / `GroupByChanged`: current grouped column IDs.
- `GroupHeaderTemplate`: custom group header row content.
- `GroupRowClass`, `GroupRowStyle`, `GroupCellClass`, `GroupCellStyle`: group row styling hooks.

Column grouping parameter:

- `Groupable`: enables or disables grouping for an individual column.

Grouping methods:

- `SetGroupByAsync(columnIds)`: groups by one or more column IDs.
- `ClearGroupingAsync()`: removes grouping.
- `ExpandAllGroupsAsync()`: expands all grouped rows.
- `CollapseAllGroupsAsync()`: collapses all grouped rows.

## Placeable Search

`TanStackSearch` can be placed manually anywhere inside a `TanStackTable`, including inside `TanStackToolbar`.

```razor
<TanStackToolbar>
    <TanStackSearch Placeholder="Search deployments"
                    Class="toolbar-search"
                    InputClass="search-input" />
</TanStackToolbar>
```

`TanStackSearch` parameters:

- `Placeholder`: overrides the table placeholder.
- `Class`: search container class.
- `Style`: search container style.
- `InputClass`: input class.
- `InputStyle`: input style.
- unmatched attributes are passed to the `<input>`.

## Row Styling

Table-level row styling hooks:

```razor
<TanStackTable TItem="Person"
               Items="@people"
               RowClassSelector="GetRowClass"
               RowStyleSelector="GetRowStyle">
    ...
</TanStackTable>
```

```csharp
private static string GetRowClass(Person person, int index)
{
    return index % 2 == 0 ? "row" : "row row-alt";
}
```



## Current Architecture

Blazor owns:

- Razor component API
- column declaration
- cell/header/toolbar/search templates
- final HTML rendering

TanStack Table owns:

- row model creation
- global filtering
- future sorting, pagination, grouping, visibility, selection, expansion, and virtualization integration

The TypeScript adapter returns row indexes to Blazor. Blazor uses those indexes to render the original `TItem` instances with Razor templates.
