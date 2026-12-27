using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.DTOs;

public class CreateTicketRequest
{
    [Required] public string Title { get; set; } = string.Empty;
    [Required] public string Description { get; set; } = string.Empty;
    public string Priority { get; set; } = "Medium";
}