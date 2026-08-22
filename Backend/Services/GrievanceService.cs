using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Services;

public class GrievanceService : IGrievanceService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GrievanceService(ApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<PagedResult<GrievanceResponseDto>> GetAllAsync(PaginationParams pagination)
    {
        var query = _context.Grievances
            .Include(g => g.Employee)
            .Include(g => g.ReviewedByUser)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(g =>
                g.Subject.ToLower().Contains(search) ||
                g.Description.ToLower().Contains(search) ||
                g.Category.ToLower().Contains(search) ||
                g.Employee.FullName.ToLower().Contains(search) ||
                g.Employee.UserId.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(g => g.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Category) && pagination.Category != "All")
        {
            query = query.Where(g => g.Category == pagination.Category);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortBy?.ToLower() switch
        {
            "subject" => pagination.SortDesc ? query.OrderByDescending(g => g.Subject) : query.OrderBy(g => g.Subject),
            "category" => pagination.SortDesc ? query.OrderByDescending(g => g.Category) : query.OrderBy(g => g.Category),
            "status" => pagination.SortDesc ? query.OrderByDescending(g => g.Status) : query.OrderBy(g => g.Status),
            "employee" => pagination.SortDesc ? query.OrderByDescending(g => g.Employee.FullName) : query.OrderBy(g => g.Employee.FullName),
            _ => pagination.SortDesc ? query.OrderByDescending(g => g.CreatedAt) : query.OrderBy(g => g.CreatedAt)
        };

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(g => MapToDto(g))
            .ToListAsync();

        return new PagedResult<GrievanceResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<PagedResult<GrievanceResponseDto>> GetMyGrievancesAsync(PaginationParams pagination)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var query = _context.Grievances
            .Include(g => g.Employee)
            .Include(g => g.ReviewedByUser)
            .Where(g => g.EmployeeId == currentUserId)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(g =>
                g.Subject.ToLower().Contains(search) ||
                g.Description.ToLower().Contains(search) ||
                g.Category.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(g => g.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Category) && pagination.Category != "All")
        {
            query = query.Where(g => g.Category == pagination.Category);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortDesc ? query.OrderByDescending(g => g.CreatedAt) : query.OrderBy(g => g.CreatedAt);

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(g => MapToDto(g))
            .ToListAsync();

        return new PagedResult<GrievanceResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<GrievanceResponseDto> GetByIdAsync(int id)
    {
        var grievance = await _context.Grievances
            .Include(g => g.Employee)
            .Include(g => g.ReviewedByUser)
            .FirstOrDefaultAsync(g => g.Id == id)
            ?? throw new KeyNotFoundException($"Grievance with ID {id} not found.");

        var currentUserId = _currentUserService.UserId;
        var role = _currentUserService.Role;

        // Employees can only view their own records unless they are HR or Admin
        if (!_currentUserService.IsAdmin && role != "HR" && grievance.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to view this grievance.");
        }

        return MapToDto(grievance);
    }

    public async Task<GrievanceResponseDto> CreateAsync(CreateGrievanceDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var grievance = new Grievance
        {
            Subject = dto.Subject.Trim(),
            Description = dto.Description.Trim(),
            Category = dto.Category.Trim(),
            EmployeeId = currentUserId,
            Status = "Pending",
            SupportingDocument = dto.SupportingDocument,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _context.Grievances.AddAsync(grievance);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(grievance.Id);
    }

    public async Task<GrievanceResponseDto> UpdateAsync(int id, UpdateGrievanceDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var grievance = await _context.Grievances.FindAsync(id)
            ?? throw new KeyNotFoundException($"Grievance with ID {id} not found.");

        if (!_currentUserService.IsAdmin && grievance.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to edit this grievance.");
        }

        if (grievance.Status != "Pending" && !_currentUserService.IsAdmin)
        {
            throw new InvalidOperationException("Only grievances with 'Pending' status can be modified.");
        }

        grievance.Subject = dto.Subject.Trim();
        grievance.Description = dto.Description.Trim();
        grievance.Category = dto.Category.Trim();
        if (!string.IsNullOrEmpty(dto.SupportingDocument))
        {
            grievance.SupportingDocument = dto.SupportingDocument;
        }
        grievance.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(grievance.Id);
    }

    public async Task<GrievanceResponseDto> ReviewAsync(int id, ReviewGrievanceDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var grievance = await _context.Grievances.FindAsync(id)
            ?? throw new KeyNotFoundException($"Grievance with ID {id} not found.");

        grievance.Status = dto.Status.Trim();
        grievance.HRRemarks = dto.HRRemarks.Trim();
        grievance.ReviewedByUserId = currentUserId;
        grievance.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(grievance.Id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var grievance = await _context.Grievances.FindAsync(id)
            ?? throw new KeyNotFoundException($"Grievance with ID {id} not found.");

        if (!_currentUserService.IsAdmin && grievance.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to delete this grievance.");
        }

        if (grievance.Status != "Pending" && !_currentUserService.IsAdmin)
        {
            throw new InvalidOperationException("Cannot delete a grievance that has already been reviewed.");
        }

        _context.Grievances.Remove(grievance);
        await _context.SaveChangesAsync();
        return true;
    }

    private static GrievanceResponseDto MapToDto(Grievance g) => new()
    {
        Id = g.Id,
        Subject = g.Subject,
        Description = g.Description,
        Category = g.Category,
        EmployeeId = g.EmployeeId,
        EmployeeName = g.Employee?.FullName ?? string.Empty,
        EmployeeUserId = g.Employee?.UserId ?? string.Empty,
        EmployeeEmail = g.Employee?.Email ?? string.Empty,
        EmployeeDepartment = g.Employee?.Department ?? string.Empty,
        Status = g.Status,
        HRRemarks = g.HRRemarks,
        SupportingDocument = g.SupportingDocument,
        ReviewedByName = g.ReviewedByUser?.FullName,
        CreatedAt = g.CreatedAt,
        UpdatedAt = g.UpdatedAt
    };
}
