using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class GrievancesController : ControllerBase
{
    private readonly IGrievanceService _grievanceService;

    public GrievancesController(IGrievanceService grievanceService)
    {
        _grievanceService = grievanceService;
    }

    [HttpGet]
    [Authorize(Roles = $"{UserRoles.HR},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<PagedResult<GrievanceResponseDto>>>> GetAll([FromQuery] PaginationParams pagination)
    {
        var result = await _grievanceService.GetAllAsync(pagination);
        return Ok(ApiResponse<PagedResult<GrievanceResponseDto>>.Ok(result));
    }

    [HttpGet("my")]
    public async Task<ActionResult<ApiResponse<PagedResult<GrievanceResponseDto>>>> GetMyGrievances([FromQuery] PaginationParams pagination)
    {
        var result = await _grievanceService.GetMyGrievancesAsync(pagination);
        return Ok(ApiResponse<PagedResult<GrievanceResponseDto>>.Ok(result));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<GrievanceResponseDto>>> GetById(int id)
    {
        var result = await _grievanceService.GetByIdAsync(id);
        return Ok(ApiResponse<GrievanceResponseDto>.Ok(result));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<GrievanceResponseDto>>> Create([FromBody] CreateGrievanceDto dto)
    {
        var result = await _grievanceService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<GrievanceResponseDto>.Ok(result, "Grievance submitted successfully."));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<GrievanceResponseDto>>> Update(int id, [FromBody] UpdateGrievanceDto dto)
    {
        var result = await _grievanceService.UpdateAsync(id, dto);
        return Ok(ApiResponse<GrievanceResponseDto>.Ok(result, "Grievance updated successfully."));
    }

    [HttpPut("{id:int}/review")]
    [Authorize(Roles = $"{UserRoles.HR},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<GrievanceResponseDto>>> Review(int id, [FromBody] ReviewGrievanceDto dto)
    {
        var result = await _grievanceService.ReviewAsync(id, dto);
        return Ok(ApiResponse<GrievanceResponseDto>.Ok(result, "Grievance reviewed successfully."));
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var result = await _grievanceService.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Grievance deleted successfully."));
    }
}
