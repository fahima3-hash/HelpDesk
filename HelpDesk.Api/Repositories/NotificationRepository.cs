using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public interface INotificationRepository
{
    Task<List<Ticket>> GetAsync(int userId, string role);
}

public class NotificationRepository : INotificationRepository
{
    private readonly AppDbContext _db;
    public NotificationRepository(AppDbContext db) => _db = db;

    public Task<List<Ticket>> GetAsync(int userId, string role) =>
        _db.Tickets
            .Where(t => role == "Admin"
                || (role == "Agent" && t.AssignedToUserId == userId)
                || (role == "Employee" && t.CreatedByUserId == userId))
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
}