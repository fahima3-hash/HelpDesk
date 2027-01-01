using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.DTOs;

public class TicketQuery
{
    public string? Search { get; set; }
    public string? Status { get; set; }
    public string? Priority { get; set; }
    public int? CategoryId { get; set; }
    public bool Unassigned { get; set; }
    public int? AssignedTo { get; set; }
    public string SortBy { get; set; } = "date";
    public bool Desc { get; set; } = true;
    [Range(1, 100000)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int PageSize { get; set; } = 10;
}

public record PagedResult<T>(List<T> Items, int TotalCount, int Page, int PageSize);