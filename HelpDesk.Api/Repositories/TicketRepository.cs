using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public interface ITicketRepository
{
    Task<List<Ticket>> GetAllAsync();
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

    public Task<List<Ticket>> GetAllAsync() => _db.Tickets.ToListAsync();
    public async Task<Ticket?> GetByIdAsync(int id) => await _db.Tickets.FindAsync(id);
    public Task<bool> CategoryExistsAsync(int id) => _db.Categories.AnyAsync(c => c.Id == id);
    public async Task AddAsync(Ticket ticket) { _db.Tickets.Add(ticket); await SaveAsync(); }
    public async Task DeleteAsync(Ticket ticket) { _db.Tickets.Remove(ticket); await SaveAsync(); }
    public Task SaveAsync() => _db.SaveChangesAsync();
}