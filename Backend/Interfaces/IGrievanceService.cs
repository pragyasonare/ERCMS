using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IGrievanceService
{
    Task<PagedResult<GrievanceResponseDto>> GetAllAsync(PaginationParams pagination);
    Task<PagedResult<GrievanceResponseDto>> GetMyGrievancesAsync(PaginationParams pagination);
    Task<GrievanceResponseDto> GetByIdAsync(int id);
    Task<GrievanceResponseDto> CreateAsync(CreateGrievanceDto dto);
    Task<GrievanceResponseDto> UpdateAsync(int id, UpdateGrievanceDto dto);
    Task<GrievanceResponseDto> ReviewAsync(int id, ReviewGrievanceDto dto);
    Task<bool> DeleteAsync(int id);
}
