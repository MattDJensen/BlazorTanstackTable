namespace BlazorTanstackTable;

public sealed record TanStackTableData<TItem>(
    IReadOnlyList<TItem> Items,
    int TotalItemCount);
