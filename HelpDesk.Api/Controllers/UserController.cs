using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using HelpDesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.Api.Controllers;

public class RoleRequest
{
    [Required, RegularExpression("Admin|Agent|Employee")] public string Role { get; set; } = "";
}

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _service;
    public UsersController(IUserService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpPut("{id}")]
    public async Task<IActionResult> ChangeRole(int id, RoleRequest request)
    {
        if (User.FindFirstValue(ClaimTypes.NameIdentifier) == id.ToString())
            return BadRequest(new { message = "Nijer role bodlano jabe na" });
        return await _service.ChangeRoleAsync(id, request.Role) ? NoContent() : NotFound();
    }
}