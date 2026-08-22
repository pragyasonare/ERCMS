using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Services;

public class IncidentService : IIncidentService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public IncidentService(ApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<PagedResult<IncidentResponseDto>> GetAllAsync(PaginationParams pagination)
    {
        var query = _context.IncidentReports
            .Include(i => i.Employee)
            .Include(i => i.InvestigatedByUser)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(i =>
                i.Subject.ToLower().Contains(search) ||
                i.Description.ToLower().Contains(search) ||
                i.IncidentType.ToLower().Contains(search) ||
                i.Severity.ToLower().Contains(search) ||
                i.Employee.FullName.ToLower().Contains(search) ||
                i.Employee.UserId.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(i => i.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Severity) && pagination.Severity != "All")
        {
            query = query.Where(i => i.Severity == pagination.Severity);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Type) && pagination.Type != "All")
        {
            query = query.Where(i => i.IncidentType == pagination.Type);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortBy?.ToLower() switch
        {
            "subject" => pagination.SortDesc ? query.OrderByDescending(i => i.Subject) : query.OrderBy(i => i.Subject),
            "severity" => pagination.SortDesc ? query.OrderByDescending(i => i.Severity) : query.OrderBy(i => i.Severity),
            "incidenttype" => pagination.SortDesc ? query.OrderByDescending(i => i.IncidentType) : query.OrderBy(i => i.IncidentType),
            "status" => pagination.SortDesc ? query.OrderByDescending(i => i.Status) : query.OrderBy(i => i.Status),
            _ => pagination.SortDesc ? query.OrderByDescending(i => i.CreatedAt) : query.OrderBy(i => i.CreatedAt)
        };

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(i => MapToDto(i))
            .ToListAsync();

        return new PagedResult<IncidentResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<PagedResult<IncidentResponseDto>> GetMyIncidentsAsync(PaginationParams pagination)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var query = _context.IncidentReports
            .Include(i => i.Employee)
            .Include(i => i.InvestigatedByUser)
            .Where(i => i.EmployeeId == currentUserId)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(i =>
                i.Subject.ToLower().Contains(search) ||
                i.Description.ToLower().Contains(search) ||
                i.IncidentType.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(i => i.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Severity) && pagination.Severity != "All")
        {
            query = query.Where(i => i.Severity == pagination.Severity);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortDesc ? query.OrderByDescending(i => i.CreatedAt) : query.OrderBy(i => i.CreatedAt);

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(i => MapToDto(i))
            .ToListAsync();

        return new PagedResult<IncidentResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<IncidentResponseDto> GetByIdAsync(int id)
    {
        var incident = await _context.IncidentReports
            .Include(i => i.Employee)
            .Include(i => i.InvestigatedByUser)
            .FirstOrDefaultAsync(i => i.Id == id)
            ?? throw new KeyNotFoundException($"Incident report with ID {id} not found.");

        var currentUserId = _currentUserService.UserId;
        var role = _currentUserService.Role;

        if (!_currentUserService.IsAdmin && role != "Safety Officer" && incident.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to view this incident report.");
        }

        return MapToDto(incident);
    }

    public async Task<IncidentResponseDto> CreateAsync(CreateIncidentDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var incident = new IncidentReport
        {
            Subject = dto.Subject.Trim(),
            Description = dto.Description.Trim(),
            IncidentType = dto.IncidentType.Trim(),
            Severity = dto.Severity.Trim(),
            EmployeeId = currentUserId,
            Status = "Pending",
            Evidence = dto.Evidence,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _context.IncidentReports.AddAsync(incident);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(incident.Id);
    }

    public async Task<IncidentResponseDto> ReviewAsync(int id, ReviewIncidentDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var incident = await _context.IncidentReports.FindAsync(id)
            ?? throw new KeyNotFoundException($"Incident report with ID {id} not found.");

        incident.Status = dto.Status.Trim();
        incident.InvestigationResult = dto.InvestigationResult.Trim();
        incident.ActionTaken = dto.ActionTaken.Trim();
        incident.InvestigatedByUserId = currentUserId;
        incident.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(incident.Id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var incident = await _context.IncidentReports.FindAsync(id)
            ?? throw new KeyNotFoundException($"Incident report with ID {id} not found.");

        if (!_currentUserService.IsAdmin && incident.EmployeeId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to delete this incident report.");
        }

        if (incident.Status != "Pending" && !_currentUserService.IsAdmin)
        {
            throw new InvalidOperationException("Cannot delete an investigated incident report.");
        }

        _context.IncidentReports.Remove(incident);
        await _context.SaveChangesAsync();
        return true;
    }

    private static IncidentResponseDto MapToDto(IncidentReport i) => new()
    {
        Id = i.Id,
        Subject = i.Subject,
        Description = i.Description,
        IncidentType = i.IncidentType,
        Severity = i.Severity,
        EmployeeId = i.EmployeeId,
        EmployeeName = i.Employee?.FullName ?? string.Empty,
        EmployeeUserId = i.Employee?.UserId ?? string.Empty,
        EmployeeEmail = i.Employee?.Email ?? string.Empty,
        EmployeeDepartment = i.Employee?.Department ?? string.Empty,
        Status = i.Status,
        InvestigationResult = i.InvestigationResult,
        ActionTaken = i.ActionTaken,
        Evidence = i.Evidence,
        InvestigatedByName = i.InvestigatedByUser?.FullName,
        CreatedAt = i.CreatedAt,
        UpdatedAt = i.UpdatedAt
    };
}
