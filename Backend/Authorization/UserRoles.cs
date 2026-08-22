namespace RiskCompliance.Api.Authorization;

public static class UserRoles
{
    public const string Employee = "Employee";
    public const string HR = "HR";
    public const string ComplianceOfficer = "Compliance Officer";
    public const string SafetyOfficer = "Safety Officer";
    public const string VendorManager = "Vendor Manager";
    public const string ProcurementOfficer = "Procurement Officer";
    public const string Admin = "Admin";

    public static readonly string[] AllRoles = 
    [
        Employee,
        HR,
        ComplianceOfficer,
        SafetyOfficer,
        VendorManager,
        ProcurementOfficer,
        Admin
    ];
}
