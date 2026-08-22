namespace RiskCompliance.Api.Interfaces;

public interface ICurrentUserService
{
    int? UserId { get; }
    string? UserCode { get; }
    string? Email { get; }
    string? FullName { get; }
    string? Role { get; }
    string? Department { get; }
    bool IsAuthenticated { get; }
    bool IsAdmin { get; }
    bool IsInRole(string role);
}
