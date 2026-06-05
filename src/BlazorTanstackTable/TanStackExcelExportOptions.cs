namespace BlazorTanstackTable;

public sealed class TanStackExcelExportOptions
{
    public string FileName { get; init; } = "tanstack-table-export.xls";

    public string WorksheetName { get; init; } = "Export";

    public TanStackExcelExportRowScope RowScope { get; init; } = TanStackExcelExportRowScope.Filtered;

    public bool IncludeHiddenColumns { get; init; }

    public bool IncludeColumnHeaders { get; init; } = true;
}
