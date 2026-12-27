using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public interface ICategoryRepository
{
    Task<List<Category>> GetAllAsync();
    Task<Category?> GetByIdAsync(int id);
    Task<bool> NameExistsAsync(string name, int exceptId);
    Task AddAsync(Category category);
    Task DeleteAsync(Category category);
    Task SaveAsync();
}

public class CategoryRepository : ICategoryRepository
{
    private readonly AppDbContext _db;
    public CategoryRepository(AppDbContext db) => _db = db;

    public Task<List<Category>> GetAllAsync() => _db.Categories.ToListAsync();
    public async Task<Category?> GetByIdAsync(int id) => await _db.Categories.FindAsync(id);
    public Task<bool> NameExistsAsync(string name, int exceptId) =>
        _db.Categories.AnyAsync(c => c.Name == name && c.Id != exceptId);
    public async Task AddAsync(Category category) { _db.Categories.Add(category); await SaveAsync(); }
    public async Task DeleteAsync(Category category) { _db.Categories.Remove(category); await SaveAsync(); }
    public Task SaveAsync() => _db.SaveChangesAsync();
}