using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Helpers;
using RiskCompliance.Api.Interfaces;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Services;

public class AuthService : IAuthService
{
    private readonly ApplicationDbContext _context;
    private readonly JwtHelper _jwtHelper;
    private readonly ICurrentUserService _currentUserService;

    public AuthService(ApplicationDbContext context, JwtHelper jwtHelper, ICurrentUserService currentUserService)
    {
        _context = context;
        _jwtHelper = jwtHelper;
        _currentUserService = currentUserService;
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower().Trim());

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Invalid email or password.");
        }

        if (user.Status != "Active")
        {
            throw new UnauthorizedAccessException("User account is inactive. Please contact your system administrator.");
        }

        var (token, expiresAt) = _jwtHelper.GenerateToken(user);

        return new AuthResponseDto
        {
            Token = token,
            ExpiresAt = expiresAt,
            User = MapToProfileDto(user)
        };
    }

    public async Task<UserProfileDto> GetCurrentUserProfileAsync()
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var user = await _context.Users.FindAsync(currentUserId)
            ?? throw new KeyNotFoundException("User profile not found.");

        return MapToProfileDto(user);
    }

    public async Task<IEnumerable<DemoUserDto>> GetDemoUsersAsync()
    {
        var users = await _context.Users
            .OrderBy(u => u.Role == UserRoles.Admin ? 0 :
                          u.Role == UserRoles.Employee ? 1 :
                          u.Role == UserRoles.HR ? 2 :
                          u.Role == UserRoles.ComplianceOfficer ? 3 :
                          u.Role == UserRoles.SafetyOfficer ? 4 :
                          u.Role == UserRoles.VendorManager ? 5 : 6)
            .ToListAsync();

        return users.Select(u => new DemoUserDto
        {
            Role = u.Role,
            Email = u.Email,
            Password = "Password123!",
            FullName = u.FullName,
            Department = u.Department,
            Description = GetRoleDescription(u.Role)
        });
    }

    private static UserProfileDto MapToProfileDto(User user) => new()
    {
        Id = user.Id,
        UserId = user.UserId,
        FullName = user.FullName,
        Email = user.Email,
        Role = user.Role,
        Department = user.Department,
        Status = user.Status,
        CreatedAt = user.CreatedAt
    };

    private static string GetRoleDescription(string role) => role switch
    {
        UserRoles.Admin => "Full enterprise access across all compliance modules and review workflows.",
        UserRoles.Employee => "Can report grievances, fraud, safety incidents, and declare conflicts of interest.",
        UserRoles.HR => "Reviews, investigates, and resolves employee grievances.",
        UserRoles.ComplianceOfficer => "Reviews and investigates fraud cases and conflict of interest declarations.",
        UserRoles.SafetyOfficer => "Investigates workplace incidents, hazards, and safety violations.",
        UserRoles.VendorManager => "Creates, updates, and manages organizational vendor records.",
        UserRoles.ProcurementOfficer => "Performs procurement vetting, compliance reviews, and approves vendors.",
        _ => "Standard organizational user."
    };
}
