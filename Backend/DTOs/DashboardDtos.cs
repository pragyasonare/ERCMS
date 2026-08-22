namespace RiskCompliance.Api.DTOs;

public class ModuleStatsDto
{
    public string ModuleName { get; set; } = string.Empty;
    public int Total { get; set; }
    public int Pending { get; set; }
    public int InProgress { get; set; }
    public int ResolvedOrApproved { get; set; }
    public int Rejected { get; set; }
}

public class RecentActivityDto
{
    public int Id { get; set; }
    public string Module { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string SubmitterName { get; set; } = string.Empty;
    public string SubmitterDepartment { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public string TypeOrCategory { get; set; } = string.Empty;
}

public class DashboardSummaryDto
{
    public int TotalCases { get; set; }
    public int TotalPending { get; set; }
    public int TotalInProgress { get; set; }
    public int TotalResolvedOrApproved { get; set; }
    public int TotalRejected { get; set; }
    public double ResolutionRate { get; set; }

    public ModuleStatsDto Grievances { get; set; } = new();
    public ModuleStatsDto Fraud { get; set; } = new();
    public ModuleStatsDto Incidents { get; set; } = new();
    public ModuleStatsDto Conflicts { get; set; } = new();
    public ModuleStatsDto Vendors { get; set; } = new();

    public List<RecentActivityDto> RecentActivities { get; set; } = new();
}
