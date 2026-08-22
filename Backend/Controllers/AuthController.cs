using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<AuthResponseDto>>> Login([FromBody] LoginRequestDto request)
    {
        var result = await _authService.LoginAsync(request);
        return Ok(ApiResponse<AuthResponseDto>.Ok(result, "Login successful."));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<UserProfileDto>>> GetMe()
    {
        var result = await _authService.GetCurrentUserProfileAsync();
        return Ok(ApiResponse<UserProfileDto>.Ok(result, "Profile retrieved."));
    }

    [HttpGet("demo-users")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<IEnumerable<DemoUserDto>>>> GetDemoUsers()
    {
        var result = await _authService.GetDemoUsersAsync();
        return Ok(ApiResponse<IEnumerable<DemoUserDto>>.Ok(result, "Demo users retrieved."));
    }
}
