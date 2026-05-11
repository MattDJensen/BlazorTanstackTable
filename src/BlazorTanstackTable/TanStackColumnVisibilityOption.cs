namespace BlazorTanstackTable;

public sealed record TanStackColumnVisibilityOption(
    string Id,
    string Header,
    bool Visible,
    bool Hideable);
