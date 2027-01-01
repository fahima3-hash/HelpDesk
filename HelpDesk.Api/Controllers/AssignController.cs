using HelpDesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.Api.Controllers;

public record AssignRequest(int? AgentId);

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/tickets/{ticketId}/assign")]
public class AssignController : ControllerBase
{
    private readonly IAssignService _service;
    public AssignController(IAssignService service) => _service = service;

    [HttpPut]
    public async Task<IActionResult> Assign(int ticketId, AssignRequest request) =>
        await _service.AssignAsync(ticketId, request.AgentId)
            ? NoContent() : BadRequest(new { message = "Ticket ba Agent pawa jayni" });
}