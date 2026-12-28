using System.Security.Claims;
using HelpDesk.Api.Data;
using HelpDesk.Api.Models;

namespace HelpDesk.Api.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled error");
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new { message = "Kichu ekta vul hoyeche, abar chesta korun" });
        }
    }
}

public class ActivityLogMiddleware
{
    private readonly RequestDelegate _next;
    public ActivityLogMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context, AppDbContext db)
    {
        await _next(context);

        // shudhu success howa poriborton log hobe
        if (HttpMethods.IsGet(context.Request.Method) || context.Response.StatusCode >= 400) return;

        var id = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
        db.ActivityLogs.Add(new ActivityLog
        {
            UserId = id == null ? null : int.Parse(id),
            Action = $"{context.Request.Method} {context.Request.Path}"
        });
        await db.SaveChangesAsync();
    }
}