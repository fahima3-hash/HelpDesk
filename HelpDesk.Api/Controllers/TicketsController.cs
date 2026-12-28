using System.Security.Claims;
using HelpDesk.Api.DTOs;
using HelpDesk.Api.Models;
using HelpDesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TicketsController : ControllerBase
{
    private readonly ITicketService _service;
    public TicketsController(ITicketService service) => _service = service;

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsStaff => User.IsInRole("Admin") || User.IsInRole("Agent");

    [HttpGet]
    public async Task<ActionResult<PagedResult<Ticket>>> GetAll([FromQuery] TicketQuery query) =>
        await _service.GetAllAsync(query, IsStaff ? null : UserId);

    [HttpGet("{id}")]
    public async Task<ActionResult<Ticket>> GetById(int id)
    {
        var ticket = await _service.GetByIdAsync(id);
        if (ticket == null || (!IsStaff && ticket.CreatedByUserId != UserId)) return NotFound();
        return ticket;
    }

    [HttpPost]
    public async Task<ActionResult<Ticket>> Create(CreateTicketRequest request)
    {
        var ticket = await _service.CreateAsync(request, UserId);
        if (ticket == null) return BadRequest(new { message = "Category pawa jayni" });
        return CreatedAtAction(nameof(GetById), new { id = ticket.Id }, ticket);
    }

    [Authorize(Roles = "Admin,Agent")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, UpdateTicketRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        if (result == null) return NotFound();
        return result == true ? NoContent() : BadRequest(new { message = "Category pawa jayni" });
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id) =>
        await _service.DeleteAsync(id) ? NoContent() : NotFound();
}