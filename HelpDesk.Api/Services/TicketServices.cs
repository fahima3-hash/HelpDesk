using HelpDesk.Api.DTOs;
using HelpDesk.Api.Models;
using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public interface ITicketService
{
    Task<PagedResult<Ticket>> GetAllAsync(TicketQuery q, int? ownerId);
    Task<Ticket?> GetByIdAsync(int id);
    Task<Ticket?> CreateAsync(CreateTicketRequest request, int userId);
    Task<bool?> UpdateAsync(int id, UpdateTicketRequest request);
    Task<bool> DeleteAsync(int id);
}

public class TicketService : ITicketService
{
    private readonly ITicketRepository _repo;
    public TicketService(ITicketRepository repo) => _repo = repo;

    public Task<PagedResult<Ticket>> GetAllAsync(TicketQuery q, int? ownerId) => _repo.GetAllAsync(q, ownerId);
    public Task<Ticket?> GetByIdAsync(int id) => _repo.GetByIdAsync(id);

    private async Task<bool> ValidCategory(int? id) =>
        id == null || await _repo.CategoryExistsAsync(id.Value);

    public async Task<Ticket?> CreateAsync(CreateTicketRequest r, int userId)
    {
        if (!await ValidCategory(r.CategoryId)) return null;
        var ticket = new Ticket
        {
            Title = r.Title,
            Description = r.Description,
            Priority = r.Priority,
            CategoryId = r.CategoryId,
            CreatedByUserId = userId
        };
        await _repo.AddAsync(ticket);
        return ticket;
    }

    public async Task<bool?> UpdateAsync(int id, UpdateTicketRequest r)
    {
        var ticket = await _repo.GetByIdAsync(id);
        if (ticket == null) return null;
        if (!await ValidCategory(r.CategoryId)) return false;

        ticket.Title = r.Title;
        ticket.Description = r.Description;
        ticket.Priority = r.Priority;
        ticket.CategoryId = r.CategoryId;
        ticket.Status = r.Status;
        if (r.Status is "Resolved" or "Closed") ticket.ResolvedAt ??= DateTime.UtcNow;
        else ticket.ResolvedAt = null;
        await _repo.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var ticket = await _repo.GetByIdAsync(id);
        if (ticket == null) return false;
        await _repo.DeleteAsync(ticket);
        return true;
    }
}