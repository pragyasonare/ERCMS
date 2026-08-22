using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Services;

public class FraudService : IFraudService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public FraudService(ApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<PagedResult<FraudCaseResponseDto>> GetAllAsync(PaginationParams pagination)
    {
        var query = _context.FraudCases
            .Include(f => f.Employee)
            .Include(f => f.InvestigatedByUser)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(f =>
                f.Subject.ToLower().Contains(search) ||
                f.Description.ToLower().Contains(search) ||
                f.FraudType.ToLower().Contains(search) ||
                f.Employee.FullName.ToLower().Contains(search) ||
                f.Employee.UserId.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(f => f.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Type) && pagination.Type != "All")
        {
            query = query.Where(f => f.FraudType == pagination.Type);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortBy?.ToLower() switch
        {
            "subject" => pagination.SortDesc ? query.OrderByDescending(f => f.Subject) : query.OrderBy(f => f.Subject),
            "fraudtype" => pagination.SortDesc ? query.OrderByDescending(f => f.FraudType) : query.OrderBy(f => f.FraudType),
            "status" => pagination.SortDesc ? query.OrderByDescending(f => f.Status) : query.OrderBy(f => f.Status),
            _ => pagination.SortDesc ? query.OrderByDescending(f => f.CreatedAt) : query.OrderBy(f => f.CreatedAt)
        };

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(f => MapToDto(f))
            .ToListAsync();

        return new PagedResult<FraudCaseResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<PagedResult<FraudCaseResponseDto>> GetMyFraudsAsync(PaginationParams pagination)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var query = _context.FraudCases
            .Include(f => f.Employee)
            .Include(f => f.InvestigatedByUser)
            .Where(f => f.EmployeeId == currentUserId)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(f =>
                f.Subject.ToLower().Contains(search) ||
                f.Description.ToLower().Contains(search) ||
                f.FraudType.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(f => f.Status == pagination.Status);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortDesc ? query.OrderByDescending(f => f.CreatedAt) : query.OrderBy(f => f.CreatedAt);

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(f => MapToDto(f))
            .ToListAsync();

        return new PagedResult<FraudCaseResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<FraudCaseResponseDto> GetByIdAsync(int id)
    {
        var fraudCase = await _context.FraudCases
            .Include(f => f.Employee)
            .Include(f => f.InvestigatedByUser)
            .FirstOrDefaultAsync(f => f.Id == id)
            ?? throw new KeyNotFoundException($"Fraud case with ID {id} not found.");

        var currentUserId = _currentUserService.UserId;
        var role = _currentUserService.Role;

        if (!_currentUserService.IsAdmin && role != "Compliance Officer" && fraudCase.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to view this fraud case.");
        }

        return MapToDto(fraudCase);
    }

    public async Task<FraudCaseResponseDto> CreateAsync(CreateFraudCaseDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var fraudCase = new FraudCase
        {
            Subject = dto.Subject.Trim(),
            Description = dto.Description.Trim(),
            FraudType = dto.FraudType.Trim(),
            EmployeeId = currentUserId,
            Status = "Pending",
            Evidence = dto.Evidence,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _context.FraudCases.AddAsync(fraudCase);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(fraudCase.Id);
    }

    public async Task<FraudCaseResponseDto> ReviewAsync(int id, ReviewFraudCaseDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var fraudCase = await _context.FraudCases.FindAsync(id)
            ?? throw new KeyNotFoundException($"Fraud case with ID {id} not found.");

        fraudCase.Status = dto.Status.Trim();
        fraudCase.InvestigationResult = dto.InvestigationResult.Trim();
        fraudCase.ActionTaken = dto.ActionTaken.Trim();
        fraudCase.StatusReason = dto.StatusReason?.Trim();
        fraudCase.InvestigatedByUserId = currentUserId;
        fraudCase.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(fraudCase.Id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var fraudCase = await _context.FraudCases.FindAsync(id)
            ?? throw new KeyNotFoundException($"Fraud case with ID {id} not found.");

        if (!_currentUserService.IsAdmin && fraudCase.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to delete this fraud case.");
        }

        if (fraudCase.Status != "Pending" && !_currentUserService.IsAdmin)
        {
            throw new InvalidOperationException("Cannot delete an investigated fraud case.");
        }

        _context.FraudCases.Remove(fraudCase);
        await _context.SaveChangesAsync();
        return true;
    }

    private static FraudCaseResponseDto MapToDto(FraudCase f) => new()
    {
        Id = f.Id,
        Subject = f.Subject,
        Description = f.Description,
        FraudType = f.FraudType,
        EmployeeId = f.EmployeeId,
        EmployeeName = f.Employee?.FullName ?? string.Empty,
        EmployeeUserId = f.Employee?.UserId ?? string.Empty,
        EmployeeEmail = f.Employee?.Email ?? string.Empty,
        EmployeeDepartment = f.Employee?.Department ?? string.Empty,
        Status = f.Status,
        StatusReason = f.StatusReason,
        ActionTaken = f.ActionTaken,
        InvestigationResult = f.InvestigationResult,
        Evidence = f.Evidence,
        InvestigatedByName = f.InvestigatedByUser?.FullName,
        CreatedAt = f.CreatedAt,
        UpdatedAt = f.UpdatedAt
    };
}
