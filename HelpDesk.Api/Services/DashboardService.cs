using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public interface IDashboardService
{
    Task<object> GetAsync();
}

public class DashboardService : IDashboardService
{
    private readonly IDashboardRepository _repo;
    public DashboardService(IDashboardRepository repo) => _repo = repo;

    public async Task<object> GetAsync() => new
    {
        summary = await _repo.GetSummaryAsync(),
        byCategory = await _repo.GetByCategoryAsync(),
        recentActivities = await _repo.GetRecentAsync()
    };
}