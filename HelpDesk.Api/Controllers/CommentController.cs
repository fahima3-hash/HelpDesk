using System.Security.Claims;
using HelpDesk.Api.DTOs;
using HelpDesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/tickets/{ticketId}/comments")]
public class CommentsController : ControllerBase
{
    private readonly ICommentService _service;
    public CommentsController(ICommentService service) => _service = service;

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> GetAll(int ticketId) =>
        Ok(await _service.GetByTicketAsync(ticketId));

    [HttpPost]
    public async Task<IActionResult> Create(int ticketId, CommentRequest request)
    {
        var comment = await _service.CreateAsync(ticketId, UserId, request.Message);
        return comment == null ? NotFound() : Ok(comment);
    }

    [HttpPut("/api/comments/{id}")]
    public async Task<IActionResult> Update(int id, CommentRequest request) =>
        await _service.UpdateAsync(id, UserId, User.IsInRole("Admin"), request.Message)
            ? NoContent() : NotFound();

    [HttpDelete("/api/comments/{id}")]
    public async Task<IActionResult> Delete(int id) =>
        await _service.DeleteAsync(id, UserId, User.IsInRole("Admin"))
            ? NoContent() : NotFound();
}