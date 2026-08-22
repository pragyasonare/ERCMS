using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RiskCompliance.Api.Models;

public class ConflictDeclaration
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string DeclarationId { get; set; } = string.Empty; // e.g., DEC-2026-001

    [Required]
    [MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string ConflictType { get; set; } = string.Empty; // Financial Interest, Relationship with Vendor, Outside Employment, Gifts & Hospitality, Personal Relationship

    [Required]
    public int EmployeeId { get; set; }

    [ForeignKey(nameof(EmployeeId))]
    public virtual User Employee { get; set; } = null!;

    public int? ComplianceOfficerId { get; set; }

    [ForeignKey(nameof(ComplianceOfficerId))]
    public virtual User? ComplianceOfficer { get; set; }

    public string? Decision { get; set; }

    [Required]
    [MaxLength(50)]
    public string Status { get; set; } = "Pending"; // Pending, Approved, Rejected

    public string? SupportingDocument { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
