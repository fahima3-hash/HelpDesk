using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public record ProfileResponse(int Id, string FullName, string Email, string Role);

public interface IProfileService
{
    Task<ProfileResponse?> GetAsync(int userId);
    Task<bool> UpdateAsync(int userId, string fullName);
}

public class ProfileService : IProfileService
{
    private readonly IUserRepository _repo;
    public ProfileService(IUserRepository repo) => _repo = repo;

    public async Task<ProfileResponse?> GetAsync(int userId)
    {
        var u = await _repo.GetByIdAsync(userId);
        return u == null ? null : new ProfileResponse(u.Id, u.FullName, u.Email, u.Role);
    }

    public async Task<bool> UpdateAsync(int userId, string fullName)
    {
        var user = await _repo.GetByIdAsync(userId);
        if (user == null) return false;
        user.FullName = fullName;
        await _repo.SaveAsync();
        return true;
    }
}