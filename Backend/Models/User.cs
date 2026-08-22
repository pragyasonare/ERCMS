using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RiskCompliance.Api.Models;

public class User
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string UserId { get; set; } = string.Empty; // e.g., EMP001, HR001

    [Required]
    [MaxLength(150)]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Role { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Department { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string Status { get; set; } = "Active"; // Active, Inactive

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ICollection<Grievance> Grievances { get; set; } = new List<Grievance>();
    public virtual ICollection<FraudCase> FraudCases { get; set; } = new List<FraudCase>();
    public virtual ICollection<IncidentReport> IncidentReports { get; set; } = new List<IncidentReport>();
    public virtual ICollection<ConflictDeclaration> ConflictDeclarations { get; set; } = new List<ConflictDeclaration>();
    public virtual ICollection<ConflictDeclaration> ReviewedConflicts { get; set; } = new List<ConflictDeclaration>();
    public virtual ICollection<Vendor> CreatedVendors { get; set; } = new List<Vendor>();
}
