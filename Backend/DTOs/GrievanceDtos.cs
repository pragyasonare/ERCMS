using System.ComponentModel.DataAnnotations;

namespace RiskCompliance.Api.DTOs;

public class CreateGrievanceDto
{
    [Required(ErrorMessage = "Subject is required.")]
    [MaxLength(200, ErrorMessage = "Subject cannot exceed 200 characters.")]
    public string Subject { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Category is required.")]
    [MaxLength(100)]
    public string Category { get; set; } = string.Empty;

    public string? SupportingDocument { get; set; }
}

public class UpdateGrievanceDto
{
    [Required]
    [MaxLength(200)]
    public string Subject { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Category { get; set; } = string.Empty;

    public string? SupportingDocument { get; set; }
}

public class ReviewGrievanceDto
{
    [Required(ErrorMessage = "Status is required.")]
    [RegularExpression("^(In Progress|Resolved|Rejected)$", ErrorMessage = "Status must be 'In Progress', 'Resolved', or 'Rejected'.")]
    public string Status { get; set; } = string.Empty;

    [Required(ErrorMessage = "HR remarks are required.")]
    [MaxLength(1000)]
    public string HRRemarks { get; set; } = string.Empty;
}

public class GrievanceResponseDto
{
    public int Id { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeUserId { get; set; } = string.Empty;
    public string EmployeeEmail { get; set; } = string.Empty;
    public string EmployeeDepartment { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? HRRemarks { get; set; }
    public string? SupportingDocument { get; set; }
    public string? ReviewedByName { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
