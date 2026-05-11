namespace BlazorTanstackTable;

public sealed record TanStackTableRow<TItem>(TItem Item, int Index, int SourceIndex);
