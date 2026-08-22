using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Grievance> Grievances => Set<Grievance>();
    public DbSet<FraudCase> FraudCases => Set<FraudCase>();
    public DbSet<IncidentReport> IncidentReports => Set<IncidentReport>();
    public DbSet<ConflictDeclaration> ConflictDeclarations => Set<ConflictDeclaration>();
    public DbSet<Vendor> Vendors => Set<Vendor>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.HasIndex(u => u.UserId).IsUnique();
        });

        // Grievance
        modelBuilder.Entity<Grievance>(entity =>
        {
            entity.HasOne(g => g.Employee)
                .WithMany(u => u.Grievances)
                .HasForeignKey(g => g.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(g => g.ReviewedByUser)
                .WithMany()
                .HasForeignKey(g => g.ReviewedByUserId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(g => g.Status);
            entity.HasIndex(g => g.CreatedAt);
        });

        // FraudCase
        modelBuilder.Entity<FraudCase>(entity =>
        {
            entity.HasOne(f => f.Employee)
                .WithMany(u => u.FraudCases)
                .HasForeignKey(f => f.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(f => f.InvestigatedByUser)
                .WithMany()
                .HasForeignKey(f => f.InvestigatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(f => f.Status);
            entity.HasIndex(f => f.CreatedAt);
        });

        // IncidentReport
        modelBuilder.Entity<IncidentReport>(entity =>
        {
            entity.HasOne(i => i.Employee)
                .WithMany(u => u.IncidentReports)
                .HasForeignKey(i => i.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(i => i.InvestigatedByUser)
                .WithMany()
                .HasForeignKey(i => i.InvestigatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(i => i.Status);
            entity.HasIndex(i => i.Severity);
            entity.HasIndex(i => i.CreatedAt);
        });

        // ConflictDeclaration
        modelBuilder.Entity<ConflictDeclaration>(entity =>
        {
            entity.HasIndex(c => c.DeclarationId).IsUnique();

            entity.HasOne(c => c.Employee)
                .WithMany(u => u.ConflictDeclarations)
                .HasForeignKey(c => c.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(c => c.ComplianceOfficer)
                .WithMany(u => u.ReviewedConflicts)
                .HasForeignKey(c => c.ComplianceOfficerId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(c => c.Status);
            entity.HasIndex(c => c.CreatedAt);
        });

        // Vendor
        modelBuilder.Entity<Vendor>(entity =>
        {
            entity.HasOne(v => v.CreatedByUser)
                .WithMany(u => u.CreatedVendors)
                .HasForeignKey(v => v.CreatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(v => v.ReviewedByUser)
                .WithMany()
                .HasForeignKey(v => v.ReviewedByUserId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasIndex(v => v.Status);
            entity.HasIndex(v => v.VendorName);
        });
    }
}
