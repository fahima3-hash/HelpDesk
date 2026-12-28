using HelpDesk.Api.Data;
using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Repositories;

public record DashboardSummary(int Total, int OpenCount, int InProgressCount, int ResolvedCount, int ClosedCount);
public record CategoryCount(string Category, int Total);

public interface IDashboardRepository
{
    Task<DashboardSummary> GetSummaryAsync();
    Task<List<CategoryCount>> GetByCategoryAsync();
    Task<List<ActivityLog>> GetRecentAsync();
}

public class DashboardRepository : IDashboardRepository
{
    private readonly AppDbContext _db;
    public DashboardRepository(AppDbContext db) => _db = db;

    public async Task<DashboardSummary> GetSummaryAsync()
    {
        var rows = await _db.Database
            .SqlQueryRaw<DashboardSummary>("EXEC sp_GetDashboardSummary")
            .ToListAsync();
        return rows.First();
    }

    public Task<List<CategoryCount>> GetByCategoryAsync()
    {
        return _db.Database
            .SqlQueryRaw<CategoryCount>("EXEC sp_GetTicketsByCategory")
            .ToListAsync();
    }

    public Task<List<ActivityLog>> GetRecentAsync()
    {
        return _db.ActivityLogs
            .OrderByDescending(a => a.CreatedAt)
            .Take(5)
            .ToListAsync();
    }
}