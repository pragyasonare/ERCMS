using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request);
    Task<UserProfileDto> GetCurrentUserProfileAsync();
    Task<IEnumerable<DemoUserDto>> GetDemoUsersAsync();
}
