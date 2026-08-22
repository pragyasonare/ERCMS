using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IFraudService
{
    Task<PagedResult<FraudCaseResponseDto>> GetAllAsync(PaginationParams pagination);
    Task<PagedResult<FraudCaseResponseDto>> GetMyFraudsAsync(PaginationParams pagination);
    Task<FraudCaseResponseDto> GetByIdAsync(int id);
    Task<FraudCaseResponseDto> CreateAsync(CreateFraudCaseDto dto);
    Task<FraudCaseResponseDto> ReviewAsync(int id, ReviewFraudCaseDto dto);
    Task<bool> DeleteAsync(int id);
}
