using System.ComponentModel.DataAnnotations;

namespace RiskCompliance.Api.DTOs;

public class CreateConflictDeclarationDto
{
    [Required(ErrorMessage = "Subject is required.")]
    [MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Conflict Type is required.")]
    [MaxLength(100)]
    public string ConflictType { get; set; } = string.Empty;

    public string? SupportingDocument { get; set; }
}

public class ReviewConflictDeclarationDto
{
    [Required(ErrorMessage = "Status is required.")]
    [RegularExpression("^(Approved|Rejected)$", ErrorMessage = "Status must be 'Approved' or 'Rejected'.")]
    public string Status { get; set; } = string.Empty;

    [Required(ErrorMessage = "Decision is required.")]
    [MaxLength(1000)]
    public string Decision { get; set; } = string.Empty;
}

public class ConflictDeclarationResponseDto
{
    public int Id { get; set; }
    public string DeclarationId { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ConflictType { get; set; } = string.Empty;
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeUserId { get; set; } = string.Empty;
    public string EmployeeEmail { get; set; } = string.Empty;
    public string EmployeeDepartment { get; set; } = string.Empty;
    public int? ComplianceOfficerId { get; set; }
    public string? ComplianceOfficerName { get; set; }
    public string? Decision { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? SupportingDocument { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
