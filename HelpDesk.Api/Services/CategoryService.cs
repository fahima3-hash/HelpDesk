using HelpDesk.Api.Models;
using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public interface ICategoryService
{
    Task<List<Category>> GetAllAsync();
    Task<Category?> CreateAsync(string name);
    Task<bool?> UpdateAsync(int id, string name);
    Task<bool> DeleteAsync(int id);
}

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _repo;
    public CategoryService(ICategoryRepository repo) => _repo = repo;

    public Task<List<Category>> GetAllAsync() => _repo.GetAllAsync();

    public async Task<Category?> CreateAsync(string name)
    {
        if (await _repo.NameExistsAsync(name, 0)) return null;
        var category = new Category { Name = name };
        await _repo.AddAsync(category);
        return category;
    }

    // null = pawa jayni, false = naam age thekei ache
    public async Task<bool?> UpdateAsync(int id, string name)
    {
        var category = await _repo.GetByIdAsync(id);
        if (category == null) return null;
        if (await _repo.NameExistsAsync(name, id)) return false;
        category.Name = name;
        await _repo.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var category = await _repo.GetByIdAsync(id);
        if (category == null) return false;
        await _repo.DeleteAsync(category);
        return true;
    }
}