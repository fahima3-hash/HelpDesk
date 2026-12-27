using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.DTOs;

public class CreateTicketRequest
{
    [Required] public string Title { get; set; } = string.Empty;
    [Required] public string Description { get; set; } = string.Empty;
    [RegularExpression("Low|Medium|High")] public string Priority { get; set; } = "Medium";
    public int? CategoryId { get; set; }
}

public class UpdateTicketRequest : CreateTicketRequest
{
    [Required, RegularExpression("Open|In Progress|Resolved|Closed")]
    public string Status { get; set; } = "Open";
}