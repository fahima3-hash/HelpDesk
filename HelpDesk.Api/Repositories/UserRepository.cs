using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public interface IUserRepository
{
    Task<List<User>> GetAllAsync();
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByIdAsync(int id);
    Task AddAsync(User user);
    Task SaveAsync();
}

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _db;
    public UserRepository(AppDbContext db) => _db = db;

    public Task<List<User>> GetAllAsync() => _db.Users.OrderBy(u => u.FullName).ToListAsync();
    public Task<User?> GetByEmailAsync(string email) => _db.Users.FirstOrDefaultAsync(u => u.Email == email);
    public async Task<User?> GetByIdAsync(int id) => await _db.Users.FindAsync(id);
    public async Task AddAsync(User user) { _db.Users.Add(user); await SaveAsync(); }
    public Task SaveAsync() => _db.SaveChangesAsync();
}