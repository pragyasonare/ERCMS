using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(ApplicationDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        if (await context.Users.AnyAsync())
        {
            return; // DB has already been seeded
        }

        var defaultPasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!");

        // 1. Seed Users (One for each of the 7 roles + additional employees)
        var users = new List<User>
        {
            new()
            {
                UserId = "ADMIN001",
                FullName = "Alexander Vance",
                Email = "admin@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.Admin,
                Department = "Executive Leadership",
                Status = "Active"
            },
            new()
            {
                UserId = "EMP001",
                FullName = "Sarah Jenkins",
                Email = "employee@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.Employee,
                Department = "Product & Engineering",
                Status = "Active"
            },
            new()
            {
                UserId = "EMP002",
                FullName = "David Chen",
                Email = "david.chen@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.Employee,
                Department = "Sales & Marketing",
                Status = "Active"
            },
            new()
            {
                UserId = "HR001",
                FullName = "Eleanor Hughes",
                Email = "hr@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.HR,
                Department = "Human Resources",
                Status = "Active"
            },
            new()
            {
                UserId = "COMP001",
                FullName = "Marcus Sterling",
                Email = "compliance@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.ComplianceOfficer,
                Department = "Legal & Compliance",
                Status = "Active"
            },
            new()
            {
                UserId = "SAFE001",
                FullName = "Rachel Adams",
                Email = "safety@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.SafetyOfficer,
                Department = "EHS & Workplace Safety",
                Status = "Active"
            },
            new()
            {
                UserId = "VM001",
                FullName = "Jonathan Reed",
                Email = "vendor@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.VendorManager,
                Department = "Vendor Management Office",
                Status = "Active"
            },
            new()
            {
                UserId = "PROC001",
                FullName = "Victoria Bell",
                Email = "procurement@enterprise.com",
                PasswordHash = defaultPasswordHash,
                Role = UserRoles.ProcurementOfficer,
                Department = "Global Procurement",
                Status = "Active"
            }
        };

        await context.Users.AddRangeAsync(users);
        await context.SaveChangesAsync();

        var emp1 = users.First(u => u.Email == "employee@enterprise.com");
        var emp2 = users.First(u => u.Email == "david.chen@enterprise.com");
        var hr = users.First(u => u.Role == UserRoles.HR);
        var comp = users.First(u => u.Role == UserRoles.ComplianceOfficer);
        var safety = users.First(u => u.Role == UserRoles.SafetyOfficer);
        var vm = users.First(u => u.Role == UserRoles.VendorManager);
        var proc = users.First(u => u.Role == UserRoles.ProcurementOfficer);

        // 2. Seed Grievances
        var grievances = new List<Grievance>
        {
            new()
            {
                Subject = "Inappropriate overtime allocation without compensation",
                Description = "Engineering sprint rotations consistently require 15+ unpaid weekend hours without documented shift allowance or compensatory offs.",
                Category = "Compensation",
                EmployeeId = emp1.Id,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow.AddDays(-6),
                UpdatedAt = DateTime.UtcNow.AddDays(-6)
            },
            new()
            {
                Subject = "Unfair performance appraisal and promotion blockage",
                Description = "My annual review scores were downgraded without measurable objective justification after I requested a team transfer.",
                Category = "Management Conflict",
                EmployeeId = emp1.Id,
                Status = "In Progress",
                HRRemarks = "Initial HR inquiry opened. Interview scheduled with department lead on Monday.",
                ReviewedByUserId = hr.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-14),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            },
            new()
            {
                Subject = "Severe HVAC air quality issue on 4th floor engineering wing",
                Description = "Persistent chemical odors and lack of fresh ventilation causing continuous headaches and respiratory irritation across the row.",
                Category = "Working Conditions",
                EmployeeId = emp2.Id,
                Status = "Resolved",
                HRRemarks = "Facilities team replaced central HEPA filters and recalibrated airflow dampers on Aug 18.",
                ReviewedByUserId = hr.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-20),
                UpdatedAt = DateTime.UtcNow.AddDays(-3)
            }
        };
        await context.Grievances.AddRangeAsync(grievances);

        // 3. Seed Fraud Cases
        var frauds = new List<FraudCase>
        {
            new()
            {
                Subject = "Suspected double-billing by external digital agency",
                Description = "Q2 invoice ledger shows identical line item invoices submitted and marked paid across two different project cost centers totaling $48,500.",
                FraudType = "Procurement Fraud",
                EmployeeId = emp1.Id,
                Status = "Pending",
                Evidence = "Invoice_Q2_Audit_Spreadsheet.pdf",
                CreatedAt = DateTime.UtcNow.AddDays(-4),
                UpdatedAt = DateTime.UtcNow.AddDays(-4)
            },
            new()
            {
                Subject = "Unauthorized software license reselling and kickbacks",
                Description = "Regional sales executive instructed clients to channel enterprise maintenance fees through an unapproved third-party shell entity.",
                FraudType = "Bribery & Corruption",
                EmployeeId = emp2.Id,
                Status = "In Progress",
                StatusReason = "Internal audit forensic investigation underway",
                InvestigationResult = "Forensic team verified bank routing discrepancies. Subpoenaed email communications.",
                ActionTaken = "Suspended employee system access pending formal tribunal hearing.",
                Evidence = "Email_Threads_Wire_Receipts.zip",
                InvestigatedByUserId = comp.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-18),
                UpdatedAt = DateTime.UtcNow.AddDays(-1)
            },
            new()
            {
                Subject = "Fictitious travel expense reimbursement claims",
                Description = "Multiple duplicate hotel vouchers and forged receipt numbers claimed for non-existent client roadshows.",
                FraudType = "Financial Embezzlement",
                EmployeeId = emp1.Id,
                Status = "Resolved",
                StatusReason = "Claimant repaid embezzled funds",
                InvestigationResult = "Confirmed $3,400 in unauthorized fraudulent reimbursement claims.",
                ActionTaken = "Full restitution recovered via payroll adjustment. Formal written reprimand issued.",
                Evidence = "Expense_Audit_Report.pdf",
                InvestigatedByUserId = comp.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-30),
                UpdatedAt = DateTime.UtcNow.AddDays(-10)
            }
        };
        await context.FraudCases.AddRangeAsync(frauds);

        // 4. Seed Incident Reports
        var incidents = new List<IncidentReport>
        {
            new()
            {
                Subject = "Server room cooling unit refrigerant leak",
                Description = "Secondary HVAC coolant line ruptured in Data Hall B, triggering localized sensor alarm and minor vapor condensation near rack 14.",
                IncidentType = "Equipment Failure",
                Severity = "High",
                EmployeeId = emp1.Id,
                Status = "Pending",
                Evidence = "datacenter_sensor_log.log",
                CreatedAt = DateTime.UtcNow.AddDays(-2),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            },
            new()
            {
                Subject = "Wet floor slip hazard near cafeteria main stairs",
                Description = "Janitorial cleaning without hazard signage resulted in contractor slip with minor wrist sprain.",
                IncidentType = "Physical Injury",
                Severity = "Medium",
                EmployeeId = emp2.Id,
                Status = "In Progress",
                InvestigationResult = "Reviewed CCTV footage. Warning cones were missing from the transition threshold.",
                ActionTaken = "Mandatory safety refresher completed with contractor cleaning staff. First aid provided.",
                InvestigatedByUserId = safety.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-8),
                UpdatedAt = DateTime.UtcNow.AddDays(-3)
            },
            new()
            {
                Subject = "Phishing campaign targeted at executive assistants",
                Description = "Sophisticated credential harvesting spoof email imitating CEO calendar invite detected and neutralized by SOC.",
                IncidentType = "Security Breach",
                Severity = "Critical",
                EmployeeId = emp1.Id,
                Status = "Resolved",
                InvestigationResult = "All malicious domains blacklisted on perimeter firewall. Zero credential leakage.",
                ActionTaken = "Revoked and rotated OAuth tokens. Rolled out mandatory phishing simulation module.",
                InvestigatedByUserId = safety.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-25),
                UpdatedAt = DateTime.UtcNow.AddDays(-12)
            }
        };
        await context.IncidentReports.AddRangeAsync(incidents);

        // 5. Seed Conflict Declarations
        var conflicts = new List<ConflictDeclaration>
        {
            new()
            {
                DeclarationId = "DEC-2026-001",
                Subject = "Spouse owns 30% equity in shortlisted cloud monitoring vendor",
                Description = "My spouse is co-founder of 'Apex Cloud Systems LLC', which has submitted an RFP bid for our infrastructure telemetry tender.",
                ConflictType = "Relationship with Vendor",
                EmployeeId = emp1.Id,
                Status = "Pending",
                SupportingDocument = "Equity_Disclosure_Statement.pdf",
                CreatedAt = DateTime.UtcNow.AddDays(-5),
                UpdatedAt = DateTime.UtcNow.AddDays(-5)
            },
            new()
            {
                DeclarationId = "DEC-2026-002",
                Subject = "Invited as unpaid advisory board member for Fintech ThinkTank",
                Description = "Invited to deliver quarterly keynote lectures and participate in open-source API standards committee on weekends.",
                ConflictType = "Outside Employment / Directorship",
                EmployeeId = emp2.Id,
                ComplianceOfficerId = comp.Id,
                Decision = "Approved with condition: Employee must strictly recuse from any discussions involving proprietary algorithms or commercial patent filings.",
                Status = "Approved",
                SupportingDocument = "Advisory_Invitation_Charter.pdf",
                CreatedAt = DateTime.UtcNow.AddDays(-15),
                UpdatedAt = DateTime.UtcNow.AddDays(-7)
            },
            new()
            {
                DeclarationId = "DEC-2026-003",
                Subject = "Holding $150k publicly traded shares in tier-1 telecom supplier",
                Description = "Portfolio contains personal equity holding in Horizon Telecom prior to company contract award.",
                ConflictType = "Financial Interest",
                EmployeeId = emp1.Id,
                ComplianceOfficerId = comp.Id,
                Decision = "Approved. Holding constitutes less than 0.001% of market cap; does not compromise RFP neutrality.",
                Status = "Approved",
                SupportingDocument = "Brokerage_Holding_Summary.pdf",
                CreatedAt = DateTime.UtcNow.AddDays(-40),
                UpdatedAt = DateTime.UtcNow.AddDays(-30)
            }
        };
        await context.ConflictDeclarations.AddRangeAsync(conflicts);

        // 6. Seed Vendors
        var vendors = new List<Vendor>
        {
            new()
            {
                VendorName = "Nexus Cyber Solutions Inc.",
                VendorType = "IT Services",
                ContactPerson = "Alexander Moore",
                Email = "alex.moore@nexuscyber.io",
                Phone = "+1 (555) 234-5678",
                Address = "700 Silicon Boulevard, Suite 400, San Jose, CA",
                Status = "Pending",
                CreatedByUserId = vm.Id,
                SupportingDocument = "SOC2_Compliance_Certification.pdf",
                CreatedAt = DateTime.UtcNow.AddDays(-3),
                UpdatedAt = DateTime.UtcNow.AddDays(-3)
            },
            new()
            {
                VendorName = "Global Logistics Express Corp",
                VendorType = "Logistics & Supply",
                ContactPerson = "Maria Rodriguez",
                Email = "mrodriguez@globallogistics.com",
                Phone = "+1 (555) 876-5432",
                Address = "1200 Industrial Parkway, Chicago, IL",
                Status = "Approved",
                ProcurementRemarks = "Procurement vetting completed. Insurance liability certificates verified ($10M aggregate). Contract approved.",
                CreatedByUserId = vm.Id,
                ReviewedByUserId = proc.Id,
                SupportingDocument = "Master_Services_Agreement_Signed.pdf",
                CreatedAt = DateTime.UtcNow.AddDays(-22),
                UpdatedAt = DateTime.UtcNow.AddDays(-10)
            },
            new()
            {
                VendorName = "Vertex Facility Innovations",
                VendorType = "Facility Management",
                ContactPerson = "Brian O'Connor",
                Email = "brian@vertexfacilities.com",
                Phone = "+1 (555) 345-9876",
                Address = "450 Commerce Square, Dallas, TX",
                Status = "Under Review",
                ProcurementRemarks = "Environmental sustainability compliance questionnaire pending response from vendor legal team.",
                CreatedByUserId = vm.Id,
                ReviewedByUserId = proc.Id,
                CreatedAt = DateTime.UtcNow.AddDays(-12),
                UpdatedAt = DateTime.UtcNow.AddDays(-2)
            }
        };
        await context.Vendors.AddRangeAsync(vendors);

        await context.SaveChangesAsync();
    }
}
