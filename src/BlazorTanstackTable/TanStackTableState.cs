namespace BlazorTanstackTable;

public sealed record TanStackTableState(
    int PageIndex,
    int PageSize,
    IReadOnlyList<TanStackSort> Sorts,
    IReadOnlyDictionary<string, string> Filters,
    string? SearchText,
    IReadOnlyList<string> GroupBy,
    CancellationToken CancellationToken);
