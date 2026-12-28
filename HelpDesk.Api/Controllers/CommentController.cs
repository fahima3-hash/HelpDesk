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
    private readonly ITicketService _tickets;

    public CommentsController(ICommentService service, ITicketService tickets)
    {
        _service = service;
        _tickets = tickets;
    }

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private async Task<bool> CanAccess(int ticketId)
    {
        var t = await _tickets.GetByIdAsync(ticketId);
        return t != null && (User.IsInRole("Admin") || User.IsInRole("Agent") || t.CreatedByUserId == UserId);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(int ticketId) =>
        await CanAccess(ticketId) ? Ok(await _service.GetByTicketAsync(ticketId)) : NotFound();

    [HttpPost]
    public async Task<IActionResult> Create(int ticketId, CommentRequest request)
    {
        if (!await CanAccess(ticketId)) return NotFound();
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