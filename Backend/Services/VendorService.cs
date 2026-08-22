using Microsoft.EntityFrameworkCore;
using RiskCompliance.Api.Data;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;
using RiskCompliance.Api.Models;

namespace RiskCompliance.Api.Services;

public class VendorService : IVendorService
{
    private readonly ApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public VendorService(ApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<PagedResult<VendorResponseDto>> GetAllAsync(PaginationParams pagination)
    {
        var query = _context.Vendors
            .Include(v => v.CreatedByUser)
            .Include(v => v.ReviewedByUser)
            .AsNoTracking();

        if (!string.IsNullOrWhiteSpace(pagination.Search))
        {
            var search = pagination.Search.Trim().ToLower();
            query = query.Where(v =>
                v.VendorName.ToLower().Contains(search) ||
                v.VendorType.ToLower().Contains(search) ||
                v.ContactPerson.ToLower().Contains(search) ||
                v.Email.ToLower().Contains(search) ||
                v.Address.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(pagination.Status) && pagination.Status != "All")
        {
            query = query.Where(v => v.Status == pagination.Status);
        }

        if (!string.IsNullOrWhiteSpace(pagination.Type) && pagination.Type != "All")
        {
            query = query.Where(v => v.VendorType == pagination.Type);
        }

        var totalCount = await query.CountAsync();

        query = pagination.SortBy?.ToLower() switch
        {
            "vendorname" => pagination.SortDesc ? query.OrderByDescending(v => v.VendorName) : query.OrderBy(v => v.VendorName),
            "vendortype" => pagination.SortDesc ? query.OrderByDescending(v => v.VendorType) : query.OrderBy(v => v.VendorType),
            "status" => pagination.SortDesc ? query.OrderByDescending(v => v.Status) : query.OrderBy(v => v.Status),
            _ => pagination.SortDesc ? query.OrderByDescending(v => v.CreatedAt) : query.OrderBy(v => v.CreatedAt)
        };

        var items = await query
            .Skip((pagination.Page - 1) * pagination.PageSize)
            .Take(pagination.PageSize)
            .Select(v => MapToDto(v))
            .ToListAsync();

        return new PagedResult<VendorResponseDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = pagination.Page,
            PageSize = pagination.PageSize
        };
    }

    public async Task<VendorResponseDto> GetByIdAsync(int id)
    {
        var vendor = await _context.Vendors
            .Include(v => v.CreatedByUser)
            .Include(v => v.ReviewedByUser)
            .FirstOrDefaultAsync(v => v.Id == id)
            ?? throw new KeyNotFoundException($"Vendor with ID {id} not found.");

        return MapToDto(vendor);
    }

    public async Task<VendorResponseDto> CreateAsync(CreateVendorDto dto)
    {
        var currentUserId = _currentUserService.UserId;

        var vendor = new Vendor
        {
            VendorName = dto.VendorName.Trim(),
            VendorType = dto.VendorType.Trim(),
            ContactPerson = dto.ContactPerson.Trim(),
            Email = dto.Email.Trim().ToLower(),
            Phone = dto.Phone.Trim(),
            Address = dto.Address.Trim(),
            Status = "Pending",
            SupportingDocument = dto.SupportingDocument,
            CreatedByUserId = currentUserId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _context.Vendors.AddAsync(vendor);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(vendor.Id);
    }

    public async Task<VendorResponseDto> UpdateAsync(int id, UpdateVendorDto dto)
    {
        var vendor = await _context.Vendors.FindAsync(id)
            ?? throw new KeyNotFoundException($"Vendor with ID {id} not found.");

        vendor.VendorName = dto.VendorName.Trim();
        vendor.VendorType = dto.VendorType.Trim();
        vendor.ContactPerson = dto.ContactPerson.Trim();
        vendor.Email = dto.Email.Trim().ToLower();
        vendor.Phone = dto.Phone.Trim();
        vendor.Address = dto.Address.Trim();
        if (!string.IsNullOrEmpty(dto.SupportingDocument))
        {
            vendor.SupportingDocument = dto.SupportingDocument;
        }
        vendor.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(vendor.Id);
    }

    public async Task<VendorResponseDto> ReviewAsync(int id, ReviewVendorDto dto)
    {
        var currentUserId = _currentUserService.UserId
            ?? throw new UnauthorizedAccessException("User is not authenticated.");

        var vendor = await _context.Vendors.FindAsync(id)
            ?? throw new KeyNotFoundException($"Vendor with ID {id} not found.");

        vendor.Status = dto.Status.Trim();
        vendor.ProcurementRemarks = dto.ProcurementRemarks.Trim();
        vendor.ReviewedByUserId = currentUserId;
        vendor.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return await GetByIdAsync(vendor.Id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var vendor = await _context.Vendors.FindAsync(id)
            ?? throw new KeyNotFoundException($"Vendor with ID {id} not found.");

        _context.Vendors.Remove(vendor);
        await _context.SaveChangesAsync();
        return true;
    }

    private static VendorResponseDto MapToDto(Vendor v) => new()
    {
        Id = v.Id,
        VendorName = v.VendorName,
        VendorType = v.VendorType,
        ContactPerson = v.ContactPerson,
        Email = v.Email,
        Phone = v.Phone,
        Address = v.Address,
        Status = v.Status,
        ProcurementRemarks = v.ProcurementRemarks,
        SupportingDocument = v.SupportingDocument,
        CreatedByName = v.CreatedByUser?.FullName,
        ReviewedByName = v.ReviewedByUser?.FullName,
        CreatedAt = v.CreatedAt,
        UpdatedAt = v.UpdatedAt
    };
}
