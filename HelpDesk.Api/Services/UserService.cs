using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public record UserRow(int Id, string FullName, string Email, string Role);

public interface IUserService
{
    Task<List<UserRow>> GetAllAsync();
    Task<bool> ChangeRoleAsync(int id, string role);
}

public class UserService : IUserService
{
    private readonly IUserRepository _repo;
    public UserService(IUserRepository repo) => _repo = repo;

    public async Task<List<UserRow>> GetAllAsync() =>
        (await _repo.GetAllAsync()).Select(u => new UserRow(u.Id, u.FullName, u.Email, u.Role)).ToList();

    public async Task<bool> ChangeRoleAsync(int id, string role)
    {
        var user = await _repo.GetByIdAsync(id);
        if (user == null) return false;
        user.Role = role;
        await _repo.SaveAsync();
        return true;
    }
}