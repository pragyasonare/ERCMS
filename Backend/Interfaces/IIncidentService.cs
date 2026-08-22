using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IIncidentService
{
    Task<PagedResult<IncidentResponseDto>> GetAllAsync(PaginationParams pagination);
    Task<PagedResult<IncidentResponseDto>> GetMyIncidentsAsync(PaginationParams pagination);
    Task<IncidentResponseDto> GetByIdAsync(int id);
    Task<IncidentResponseDto> CreateAsync(CreateIncidentDto dto);
    Task<IncidentResponseDto> ReviewAsync(int id, ReviewIncidentDto dto);
    Task<bool> DeleteAsync(int id);
}
