using HelpDesk.Api.Models;
using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public interface ICommentService
{
    Task<List<Comment>> GetByTicketAsync(int ticketId);
    Task<Comment?> CreateAsync(int ticketId, int userId, string message);
    Task<bool> UpdateAsync(int id, int userId, bool isAdmin, string message);
    Task<bool> DeleteAsync(int id, int userId, bool isAdmin);
}

public class CommentService : ICommentService
{
    private readonly ICommentRepository _repo;
    public CommentService(ICommentRepository repo) => _repo = repo;

    public Task<List<Comment>> GetByTicketAsync(int ticketId) => _repo.GetByTicketAsync(ticketId);

    public async Task<Comment?> CreateAsync(int ticketId, int userId, string message)
    {
        if (!await _repo.TicketExistsAsync(ticketId)) return null;
        var comment = new Comment { TicketId = ticketId, UserId = userId, Message = message };
        await _repo.AddAsync(comment);
        return comment;
    }

    public async Task<bool> UpdateAsync(int id, int userId, bool isAdmin, string message)
    {
        var comment = await _repo.GetByIdAsync(id);
        if (comment == null || (comment.UserId != userId && !isAdmin)) return false;
        comment.Message = message;
        await _repo.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id, int userId, bool isAdmin)
    {
        var comment = await _repo.GetByIdAsync(id);
        if (comment == null || (comment.UserId != userId && !isAdmin)) return false;
        await _repo.DeleteAsync(comment);
        return true;
    }
}