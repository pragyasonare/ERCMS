using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RiskCompliance.Api.Models;

public class IncidentReport
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string IncidentType { get; set; } = string.Empty; // Safety Hazard, Physical Injury, Security Breach, Equipment Failure, Environmental Spill, Operational Disruption

    [Required]
    [MaxLength(50)]
    public string Severity { get; set; } = "Medium"; // Low, Medium, High, Critical

    [Required]
    public int EmployeeId { get; set; }

    [ForeignKey(nameof(EmployeeId))]
    public virtual User Employee { get; set; } = null!;

    [Required]
    [MaxLength(50)]
    public string Status { get; set; } = "Pending"; // Pending, In Progress, Resolved, Rejected

    public string? InvestigationResult { get; set; }

    public string? ActionTaken { get; set; }

    public string? Evidence { get; set; }

    public int? InvestigatedByUserId { get; set; }

    [ForeignKey(nameof(InvestigatedByUserId))]
    public virtual User? InvestigatedByUser { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
