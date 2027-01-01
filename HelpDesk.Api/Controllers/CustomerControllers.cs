using HelpDesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.Api.Controllers;

[Authorize(Roles = "Admin,Agent")]
[ApiController]
[Route("api/customers")]
public class CustomersController : ControllerBase
{
    private readonly IUserService _service;
    public CustomersController(IUserService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _service.GetAllAsync()); 
}