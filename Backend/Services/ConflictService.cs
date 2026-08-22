using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Services;

public class ConflictService : IConflictService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public ConflictService(ApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<PagedResult<ConflictDeclarationResponseDto>> GetAllAsync(PaginationParams pagination)
    {
        var query = _context.ConflictDeclarations
            .Include(c => c.Employee)
            .Include(c => c.ComplianceOfficer)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(c =>
                c.DeclarationId.ToLower().Contains(search) ||
                c.Subject.ToLower().Contains(search) ||
                c.Description.ToLower().Contains(search) ||
                c.ConflictType.ToLower().Contains(search) ||
                c.Employee.FullName.ToLower().Contains(search) ||
                c.Employee.UserId.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(c => c.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Type) && pagination.Type != "All")
        {
            query = query.Where(c => c.ConflictType == pagination.Type);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortBy?.ToLower() switch
        {
            "declarationid" => pagination.SortDesc ? query.OrderByDescending(c => c.DeclarationId) : query.OrderBy(c => c.DeclarationId),
            "subject" => pagination.SortDesc ? query.OrderByDescending(c => c.Subject) : query.OrderBy(c => c.Subject),
            "conflicttype" => pagination.SortDesc ? query.OrderByDescending(c => c.ConflictType) : query.OrderBy(c => c.ConflictType),
            "status" => pagination.SortDesc ? query.OrderByDescending(c => c.Status) : query.OrderBy(c => c.Status),
            _ => pagination.SortDesc ? query.OrderByDescending(c => c.CreatedAt) : query.OrderBy(c => c.CreatedAt)
        };

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(c => MapToDto(c))
            .ToListAsync();

        return new PagedResult<ConflictDeclarationResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<PagedResult<ConflictDeclarationResponseDto>> GetMyConflictsAsync(PaginationParams pagination)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var query = _context.ConflictDeclarations
            .Include(c => c.Employee)
            .Include(c => c.ComplianceOfficer)
            .Where(c => c.EmployeeId == currentUserId)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(c =>
                c.DeclarationId.ToLower().Contains(search) ||
                c.Subject.ToLower().Contains(search) ||
                c.Description.ToLower().Contains(search) ||
                c.ConflictType.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(c => c.Status == pagination.Status);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortDesc ? query.OrderByDescending(c => c.CreatedAt) : query.OrderBy(c => c.CreatedAt);

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(c => MapToDto(c))
            .ToListAsync();

        return new PagedResult<ConflictDeclarationResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<ConflictDeclarationResponseDto> GetByIdAsync(int id)
    {
        var conflict = await _context.ConflictDeclarations
            .Include(c => c.Employee)
            .Include(c => c.ComplianceOfficer)
            .FirstOrDefaultAsync(c => c.Id == id)
            ?? throw new KeyNotFoundException($"Conflict declaration with ID {id} not found.");

        var currentUserId = _currentUserService.UserId;
        var role = _currentUserService.Role;

        if (!_currentUserService.IsAdmin && role != "Compliance Officer" && conflict.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to view this conflict declaration.");
        }

        return MapToDto(conflict);
    }

    public async Task<ConflictDeclarationResponseDto> CreateAsync(CreateConflictDeclarationDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var count = await _context.ConflictDeclarations.CountAsync();
        var declarationId = $"DEC-{DateTime.UtcNow.Year}-{(count + 1):D3}";

        var conflict = new ConflictDeclaration
        {
            DeclarationId = declarationId,
            Subject = dto.Subject.Trim(),
            Description = dto.Description.Trim(),
            ConflictType = dto.ConflictType.Trim(),
            EmployeeId = currentUserId,
            Status = "Pending",
            SupportingDocument = dto.SupportingDocument,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _context.ConflictDeclarations.AddAsync(conflict);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(conflict.Id);
    }

    public async Task<ConflictDeclarationResponseDto> ReviewAsync(int id, ReviewConflictDeclarationDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var conflict = await _context.ConflictDeclarations.FindAsync(id)
            ?? throw new KeyNotFoundException($"Conflict declaration with ID {id} not found.");

        conflict.Status = dto.Status.Trim();
        conflict.Decision = dto.Decision.Trim();
        conflict.ComplianceOfficerId = currentUserId;
        conflict.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(conflict.Id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var conflict = await _context.ConflictDeclarations.FindAsync(id)
            ?? throw new KeyNotFoundException($"Conflict declaration with ID {id} not found.");

        if (!_currentUserService.IsAdmin && conflict.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to delete this conflict declaration.");
        }

        if (conflict.Status != "Pending" && !_currentUserService.IsAdmin)
        {
            throw new InvalidOperationException("Cannot delete a conflict declaration that has been formally reviewed.");
        }

        _context.ConflictDeclarations.Remove(conflict);
        await _context.SaveChangesAsync();
        return true;
    }

    private static ConflictDeclarationResponseDto MapToDto(ConflictDeclaration c) => new()
    {
        Id = c.Id,
        DeclarationId = c.DeclarationId,
        Subject = c.Subject,
        Description = c.Description,
        ConflictType = c.ConflictType,
        EmployeeId = c.EmployeeId,
        EmployeeName = c.Employee?.FullName ?? string.Empty,
        EmployeeUserId = c.Employee?.UserId ?? string.Empty,
        EmployeeEmail = c.Employee?.Email ?? string.Empty,
        EmployeeDepartment = c.Employee?.Department ?? string.Empty,
        ComplianceOfficerId = c.ComplianceOfficerId,
        ComplianceOfficerName = c.ComplianceOfficer?.FullName,
        Decision = c.Decision,
        Status = c.Status,
        SupportingDocument = c.SupportingDocument,
        CreatedAt = c.CreatedAt,
        UpdatedAt = c.UpdatedAt
    };
}
