using System.ComponentModel.DataAnnotations;

namespace HelpDesk.Api.DTOs;

public class CommentRequest
{
    [Required, MaxLength(1000)] public string Message { get; set; } = string.Empty;
}