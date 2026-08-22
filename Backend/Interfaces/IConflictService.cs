using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IConflictService
{
    Task<PagedResult<ConflictDeclarationResponseDto>> GetAllAsync(PaginationParams pagination);
    Task<PagedResult<ConflictDeclarationResponseDto>> GetMyConflictsAsync(PaginationParams pagination);
    Task<ConflictDeclarationResponseDto> GetByIdAsync(int id);
    Task<ConflictDeclarationResponseDto> CreateAsync(CreateConflictDeclarationDto dto);
    Task<ConflictDeclarationResponseDto> ReviewAsync(int id, ReviewConflictDeclarationDto dto);
    Task<bool> DeleteAsync(int id);
}
