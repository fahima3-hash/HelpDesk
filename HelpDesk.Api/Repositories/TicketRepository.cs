using HelpDesk.Api.Data;
using HelpDesk.Api.DTOs;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public interface ITicketRepository
{
    Task<PagedResult<Ticket>> GetAllAsync(TicketQuery q, int? ownerId);
    Task<Ticket?> GetByIdAsync(int id);
    Task<bool> CategoryExistsAsync(int id);
    Task AddAsync(Ticket ticket);
    Task DeleteAsync(Ticket ticket);
    Task SaveAsync();
}

public class TicketRepository : ITicketRepository
{
    private readonly AppDbContext _db;
    public TicketRepository(AppDbContext db) => _db = db;

    public async Task<PagedResult<Ticket>> GetAllAsync(TicketQuery q, int? ownerId)
    {
        var query = _db.Tickets.AsQueryable();
        if (q.Unassigned) query = query.Where(t => t.AssignedToUserId == null);
        if (q.AssignedTo != null) query = query.Where(t => t.AssignedToUserId == q.AssignedTo);

        if (ownerId != null)
            query = query.Where(t => t.CreatedByUserId == ownerId);
        if (!string.IsNullOrWhiteSpace(q.Search))
            query = query.Where(t => t.Title.Contains(q.Search) || t.Description.Contains(q.Search));
        if (!string.IsNullOrWhiteSpace(q.Status))
            query = query.Where(t => t.Status == q.Status);
        if (!string.IsNullOrWhiteSpace(q.Priority))
            query = query.Where(t => t.Priority == q.Priority);
        if (q.CategoryId != null)
            query = query.Where(t => t.CategoryId == q.CategoryId);

        query = q.SortBy.ToLower() switch
        {
            "title" => q.Desc ? query.OrderByDescending(t => t.Title) : query.OrderBy(t => t.Title),
            _ => q.Desc ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt)
        };

        var total = await query.CountAsync();
        var items = await query.Skip((q.Page - 1) * q.PageSize).Take(q.PageSize).ToListAsync();
        return new PagedResult<Ticket>(items, total, q.Page, q.PageSize);
    }

    public async Task<Ticket?> GetByIdAsync(int id) => await _db.Tickets.FindAsync(id);
    public Task<bool> CategoryExistsAsync(int id) => _db.Categories.AnyAsync(c => c.Id == id);
    public async Task AddAsync(Ticket ticket) { _db.Tickets.Add(ticket); await SaveAsync(); }
    public async Task DeleteAsync(Ticket ticket) { _db.Tickets.Remove(ticket); await SaveAsync(); }
    public Task SaveAsync() => _db.SaveChangesAsync();
}