using Microsoft.AspNetCore.Components;

namespace BlazorTanstackTable;

public interface ITanStackTableContext
{
    string? SearchText { get; }

    string SearchPlaceholder { get; }

    string? SearchContainerClass { get; }

    string? SearchContainerStyle { get; }

    string? SearchInputClass { get; }

    string? SearchInputStyle { get; }

    Task SetSearchTextAsync(string? searchText);

    string? GetColumnFilterValue(string columnId);

    bool IsColumnFilterable(string columnId);

    IReadOnlyList<string> GetColumnFilterOptions(string columnId);

    Task SetColumnFilterValueAsync(string columnId, string? filterValue);

    IReadOnlyList<TanStackColumnVisibilityOption> GetColumnVisibilityOptions();

    Task SetColumnVisibleAsync(string columnId, bool visible);

    void RegisterToolbar(TanStackToolbar toolbar, RenderFragment? content, string? className, string? style);

    void UnregisterToolbar(TanStackToolbar toolbar);
}
