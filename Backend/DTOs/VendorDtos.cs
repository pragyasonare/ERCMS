using System.ComponentModel.DataAnnotations;

namespace RiskCompliance.Api.DTOs;

public class CreateVendorDto
{
    [Required(ErrorMessage = "Vendor name is required.")]
    [MaxLength(150)]
    public string VendorName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vendor type is required.")]
    [MaxLength(100)]
    public string VendorType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Contact person is required.")]
    [MaxLength(150)]
    public string ContactPerson { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Invalid email address format.")]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone is required.")]
    [MaxLength(50)]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Address is required.")]
    public string Address { get; set; } = string.Empty;

    public string? SupportingDocument { get; set; }
}

public class UpdateVendorDto
{
    [Required]
    [MaxLength(150)]
    public string VendorName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string VendorType { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string ContactPerson { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Phone { get; set; } = string.Empty;

    [Required]
    public string Address { get; set; } = string.Empty;

    public string? SupportingDocument { get; set; }
}

public class ReviewVendorDto
{
    [Required(ErrorMessage = "Status is required.")]
    [RegularExpression("^(Approved|Rejected|Under Review|Suspended)$", ErrorMessage = "Status must be 'Approved', 'Rejected', 'Under Review', or 'Suspended'.")]
    public string Status { get; set; } = string.Empty;

    [Required(ErrorMessage = "Procurement remarks are required.")]
    [MaxLength(1000)]
    public string ProcurementRemarks { get; set; } = string.Empty;
}

public class VendorResponseDto
{
    public int Id { get; set; }
    public string VendorName { get; set; } = string.Empty;
    public string VendorType { get; set; } = string.Empty;
    public string ContactPerson { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ProcurementRemarks { get; set; }
    public string? SupportingDocument { get; set; }
    public string? CreatedByName { get; set; }
    public string? ReviewedByName { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
