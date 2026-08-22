using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IVendorService
{
    Task<PagedResult<VendorResponseDto>> GetAllAsync(PaginationParams pagination);
    Task<VendorResponseDto> GetByIdAsync(int id);
    Task<VendorResponseDto> CreateAsync(CreateVendorDto dto);
    Task<VendorResponseDto> UpdateAsync(int id, UpdateVendorDto dto);
    Task<VendorResponseDto> ReviewAsync(int id, ReviewVendorDto dto);
    Task<bool> DeleteAsync(int id);
}
