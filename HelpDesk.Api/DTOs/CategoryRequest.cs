using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.DTOs;

public class CategoryRequest
{
    [Required, MaxLength(100)] public string Name { get; set; } = string.Empty;
}