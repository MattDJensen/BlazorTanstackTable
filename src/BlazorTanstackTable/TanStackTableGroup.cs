namespace BlazorTanstackTable;

public sealed record TanStackTableGroup(
    string ColumnId,
    string Header,
    string Value,
    int Count,
    int Depth);
