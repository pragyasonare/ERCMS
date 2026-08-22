using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FraudController : ControllerBase
{
    private readonly IFraudService _fraudService;

    public FraudController(IFraudService fraudService)
    {
        _fraudService = fraudService;
    }

    [HttpGet]
    [Authorize(Roles = $"{UserRoles.ComplianceOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<PagedResult<FraudCaseResponseDto>>>> GetAll([FromQuery] PaginationParams pagination)
    {
        var result = await _fraudService.GetAllAsync(pagination);
        return Ok(ApiResponse<PagedResult<FraudCaseResponseDto>>.Ok(result));
    }

    [HttpGet("my")]
    public async Task<ActionResult<ApiResponse<PagedResult<FraudCaseResponseDto>>>> GetMyFrauds([FromQuery] PaginationParams pagination)
    {
        var result = await _fraudService.GetMyFraudsAsync(pagination);
        return Ok(ApiResponse<PagedResult<FraudCaseResponseDto>>.Ok(result));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<FraudCaseResponseDto>>> GetById(int id)
    {
        var result = await _fraudService.GetByIdAsync(id);
        return Ok(ApiResponse<FraudCaseResponseDto>.Ok(result));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<FraudCaseResponseDto>>> Create([FromBody] CreateFraudCaseDto dto)
    {
        var result = await _fraudService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<FraudCaseResponseDto>.Ok(result, "Fraud case submitted successfully."));
    }

    [HttpPut("{id:int}/review")]
    [Authorize(Roles = $"{UserRoles.ComplianceOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<FraudCaseResponseDto>>> Review(int id, [FromBody] ReviewFraudCaseDto dto)
    {
        var result = await _fraudService.ReviewAsync(id, dto);
        return Ok(ApiResponse<FraudCaseResponseDto>.Ok(result, "Fraud investigation updated successfully."));
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var result = await _fraudService.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Fraud case deleted successfully."));
    }
}
