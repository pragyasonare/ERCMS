using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Services;

public class DashboardService : IDashboardService
{
    private readonly ApplicationDbContext _context;

    public DashboardService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        // 1. Grievance Stats
        var grievances = await _context.Grievances.AsNoTracking().ToListAsync();
        var gStats = new ModuleStatsDto
        {
            ModuleName = "Grievances",
            Total = grievances.Count,
            Pending = grievances.Count(g => g.Status == "Pending"),
            InProgress = grievances.Count(g => g.Status == "In Progress"),
            ResolvedOrApproved = grievances.Count(g => g.Status == "Resolved"),
            Rejected = grievances.Count(g => g.Status == "Rejected")
        };

        // 2. Fraud Stats
        var frauds = await _context.FraudCases.AsNoTracking().ToListAsync();
        var fStats = new ModuleStatsDto
        {
            ModuleName = "Fraud Cases",
            Total = frauds.Count,
            Pending = frauds.Count(f => f.Status == "Pending"),
            InProgress = frauds.Count(f => f.Status == "In Progress"),
            ResolvedOrApproved = frauds.Count(f => f.Status == "Resolved"),
            Rejected = frauds.Count(f => f.Status == "Rejected")
        };

        // 3. Incident Stats
        var incidents = await _context.IncidentReports.AsNoTracking().ToListAsync();
        var iStats = new ModuleStatsDto
        {
            ModuleName = "Incident Reports",
            Total = incidents.Count,
            Pending = incidents.Count(i => i.Status == "Pending"),
            InProgress = incidents.Count(i => i.Status == "In Progress"),
            ResolvedOrApproved = incidents.Count(i => i.Status == "Resolved"),
            Rejected = incidents.Count(i => i.Status == "Rejected")
        };

        // 4. Conflict Stats
        var conflicts = await _context.ConflictDeclarations.AsNoTracking().ToListAsync();
        var cStats = new ModuleStatsDto
        {
            ModuleName = "Conflict Declarations",
            Total = conflicts.Count,
            Pending = conflicts.Count(c => c.Status == "Pending"),
            InProgress = 0,
            ResolvedOrApproved = conflicts.Count(c => c.Status == "Approved"),
            Rejected = conflicts.Count(c => c.Status == "Rejected")
        };

        // 5. Vendor Stats
        var vendors = await _context.Vendors.AsNoTracking().ToListAsync();
        var vStats = new ModuleStatsDto
        {
            ModuleName = "Vendors",
            Total = vendors.Count,
            Pending = vendors.Count(v => v.Status == "Pending"),
            InProgress = vendors.Count(v => v.Status == "Under Review"),
            ResolvedOrApproved = vendors.Count(v => v.Status == "Approved"),
            Rejected = vendors.Count(v => v.Status == "Rejected" || v.Status == "Suspended")
        };

        var totalCases = gStats.Total + fStats.Total + iStats.Total + cStats.Total + vStats.Total;
        var totalPending = gStats.Pending + fStats.Pending + iStats.Pending + cStats.Pending + vStats.Pending;
        var totalInProgress = gStats.InProgress + fStats.InProgress + iStats.InProgress + cStats.InProgress + vStats.InProgress;
        var totalResolvedOrApproved = gStats.ResolvedOrApproved + fStats.ResolvedOrApproved + iStats.ResolvedOrApproved + cStats.ResolvedOrApproved + vStats.ResolvedOrApproved;
        var totalRejected = gStats.Rejected + fStats.Rejected + iStats.Rejected + cStats.Rejected + vStats.Rejected;

        var resolutionRate = totalCases > 0
            ? Math.Round(((double)(totalResolvedOrApproved + totalRejected) / totalCases) * 100, 1)
            : 100.0;

        // Recent activities across all 5 modules
        var recentActivities = new List<RecentActivityDto>();

        var recentGrievances = await _context.Grievances
            .Include(g => g.Employee)
            .OrderByDescending(g => g.CreatedAt)
            .Take(3)
            .Select(g => new RecentActivityDto
            {
                Id = g.Id,
                Module = "Grievance",
                Title = g.Subject,
                SubmitterName = g.Employee.FullName,
                SubmitterDepartment = g.Employee.Department,
                Status = g.Status,
                CreatedAt = g.CreatedAt,
                TypeOrCategory = g.Category
            })
            .ToListAsync();
        recentActivities.AddRange(recentGrievances);

        var recentFrauds = await _context.FraudCases
            .Include(f => f.Employee)
            .OrderByDescending(f => f.CreatedAt)
            .Take(3)
            .Select(f => new RecentActivityDto
            {
                Id = f.Id,
                Module = "Fraud",
                Title = f.Subject,
                SubmitterName = f.Employee.FullName,
                SubmitterDepartment = f.Employee.Department,
                Status = f.Status,
                CreatedAt = f.CreatedAt,
                TypeOrCategory = f.FraudType
            })
            .ToListAsync();
        recentActivities.AddRange(recentFrauds);

        var recentIncidents = await _context.IncidentReports
            .Include(i => i.Employee)
            .OrderByDescending(i => i.CreatedAt)
            .Take(3)
            .Select(i => new RecentActivityDto
            {
                Id = i.Id,
                Module = "Incident",
                Title = i.Subject,
                SubmitterName = i.Employee.FullName,
                SubmitterDepartment = i.Employee.Department,
                Status = i.Status,
                CreatedAt = i.CreatedAt,
                TypeOrCategory = $"{i.IncidentType} ({i.Severity})"
            })
            .ToListAsync();
        recentActivities.AddRange(recentIncidents);

        var recentConflicts = await _context.ConflictDeclarations
            .Include(c => c.Employee)
            .OrderByDescending(c => c.CreatedAt)
            .Take(3)
            .Select(c => new RecentActivityDto
            {
                Id = c.Id,
                Module = "Conflict of Interest",
                Title = c.Subject,
                SubmitterName = c.Employee.FullName,
                SubmitterDepartment = c.Employee.Department,
                Status = c.Status,
                CreatedAt = c.CreatedAt,
                TypeOrCategory = c.ConflictType
            })
            .ToListAsync();
        recentActivities.AddRange(recentConflicts);

        var recentVendors = await _context.Vendors
            .Include(v => v.CreatedByUser)
            .OrderByDescending(v => v.CreatedAt)
            .Take(3)
            .Select(v => new RecentActivityDto
            {
                Id = v.Id,
                Module = "Vendor",
                Title = v.VendorName,
                SubmitterName = v.CreatedByUser != null ? v.CreatedByUser.FullName : "Vendor Manager",
                SubmitterDepartment = "Vendor Mgmt",
                Status = v.Status,
                CreatedAt = v.CreatedAt,
                TypeOrCategory = v.VendorType
            })
            .ToListAsync();
        recentActivities.AddRange(recentVendors);

        return new DashboardSummaryDto
        {
            TotalCases = totalCases,
            TotalPending = totalPending,
            TotalInProgress = totalInProgress,
            TotalResolvedOrApproved = totalResolvedOrApproved,
            TotalRejected = totalRejected,
            ResolutionRate = resolutionRate,
            Grievances = gStats,
            Fraud = fStats,
            Incidents = iStats,
            Conflicts = cStats,
            Vendors = vStats,
            RecentActivities = recentActivities.OrderByDescending(a => a.CreatedAt).Take(8).ToList()
        };
    }
}
