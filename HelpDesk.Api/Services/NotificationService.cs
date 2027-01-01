using HelpDesk.Api.Models;
using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public interface INotificationService
{
    Task<List<Ticket>> GetAsync(int userId, string role);
}

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _repo;
    public NotificationService(INotificationRepository repo) => _repo = repo;
    public Task<List<Ticket>> GetAsync(int userId, string role) => _repo.GetAsync(userId, role);
}