using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public interface ICommentRepository
{
    Task<List<Comment>> GetByTicketAsync(int ticketId);
    Task<Comment?> GetByIdAsync(int id);
    Task<bool> TicketExistsAsync(int ticketId);
    Task AddAsync(Comment comment);
    Task DeleteAsync(Comment comment);
    Task SaveAsync();
}

public class CommentRepository : ICommentRepository
{
    private readonly AppDbContext _db;
    public CommentRepository(AppDbContext db) => _db = db;

    public Task<List<Comment>> GetByTicketAsync(int ticketId) =>
        _db.Comments.Where(c => c.TicketId == ticketId).OrderBy(c => c.CreatedAt).ToListAsync();
    public async Task<Comment?> GetByIdAsync(int id) => await _db.Comments.FindAsync(id);
    public Task<bool> TicketExistsAsync(int ticketId) => _db.Tickets.AnyAsync(t => t.Id == ticketId);
    public async Task AddAsync(Comment comment) { _db.Comments.Add(comment); await SaveAsync(); }
    public async Task DeleteAsync(Comment comment) { _db.Comments.Remove(comment); await SaveAsync(); }
    public Task SaveAsync() => _db.SaveChangesAsync();
}