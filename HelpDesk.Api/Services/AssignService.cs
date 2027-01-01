using HelpDesk.Api.Repositories;

namespace HelpDesk.Api.Services;

public interface IAssignService
{
    Task<bool> AssignAsync(int ticketId, int? agentId);
}

public class AssignService : IAssignService
{
    private readonly ITicketRepository _tickets;
    private readonly IUserRepository _users;
    public AssignService(ITicketRepository tickets, IUserRepository users)
    {
        _tickets = tickets;
        _users = users;
    }

    public async Task<bool> AssignAsync(int ticketId, int? agentId)
    {
        var ticket = await _tickets.GetByIdAsync(ticketId);
        if (ticket == null) return false;
        if (agentId != null && (await _users.GetByIdAsync(agentId.Value))?.Role != "Agent") return false;

        ticket.AssignedToUserId = agentId;
        await _tickets.SaveAsync();
        return true;
    }
}