using System.ComponentModel.DataAnnotations;

namespace RiskCompliance.Api.DTOs;

public class CreateIncidentDto
{
    [Required(ErrorMessage = "Subject is required.")]
    [MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Incident Type is required.")]
    [MaxLength(100)]
    public string IncidentType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Severity is required.")]
    [RegularExpression("^(Low|Medium|High|Critical)$", ErrorMessage = "Severity must be 'Low', 'Medium', 'High', or 'Critical'.")]
    public string Severity { get; set; } = "Medium";

    public string? Evidence { get; set; }
}

public class ReviewIncidentDto
{
    [Required(ErrorMessage = "Status is required.")]
    [RegularExpression("^(In Progress|Resolved|Rejected)$", ErrorMessage = "Status must be 'In Progress', 'Resolved', or 'Rejected'.")]
    public string Status { get; set; } = string.Empty;

    [Required(ErrorMessage = "Investigation result is required.")]
    public string InvestigationResult { get; set; } = string.Empty;

    [Required(ErrorMessage = "Action taken is required.")]
    public string ActionTaken { get; set; } = string.Empty;
}

public class IncidentResponseDto
{
    public int Id { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string IncidentType { get; set; } = string.Empty;
    public string Severity { get; set; } = string.Empty;
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeUserId { get; set; } = string.Empty;
    public string EmployeeEmail { get; set; } = string.Empty;
    public string EmployeeDepartment { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? InvestigationResult { get; set; }
    public string? ActionTaken { get; set; }
    public string? Evidence { get; set; }
    public string? InvestigatedByName { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
