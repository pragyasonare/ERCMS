using RiskCompliance.Api.DTOs;

namespace RiskCompliance.Api.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
}
