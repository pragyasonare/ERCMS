using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ConflictsController : ControllerBase
{
    private readonly IConflictService _conflictService;

    public ConflictsController(IConflictService conflictService)
    {
        _conflictService = conflictService;
    }

    [HttpGet]
    [Authorize(Roles = $"{UserRoles.ComplianceOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<PagedResult<ConflictDeclarationResponseDto>>>> GetAll([FromQuery] PaginationParams pagination)
    {
        var result = await _conflictService.GetAllAsync(pagination);
        return Ok(ApiResponse<PagedResult<ConflictDeclarationResponseDto>>.Ok(result));
    }

    [HttpGet("my")]
    public async Task<ActionResult<ApiResponse<PagedResult<ConflictDeclarationResponseDto>>>> GetMyConflicts([FromQuery] PaginationParams pagination)
    {
        var result = await _conflictService.GetMyConflictsAsync(pagination);
        return Ok(ApiResponse<PagedResult<ConflictDeclarationResponseDto>>.Ok(result));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<ConflictDeclarationResponseDto>>> GetById(int id)
    {
        var result = await _conflictService.GetByIdAsync(id);
        return Ok(ApiResponse<ConflictDeclarationResponseDto>.Ok(result));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<ConflictDeclarationResponseDto>>> Create([FromBody] CreateConflictDeclarationDto dto)
    {
        var result = await _conflictService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<ConflictDeclarationResponseDto>.Ok(result, "Conflict of interest declared successfully."));
    }

    [HttpPut("{id:int}/review")]
    [Authorize(Roles = $"{UserRoles.ComplianceOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<ConflictDeclarationResponseDto>>> Review(int id, [FromBody] ReviewConflictDeclarationDto dto)
    {
        var result = await _conflictService.ReviewAsync(id, dto);
        return Ok(ApiResponse<ConflictDeclarationResponseDto>.Ok(result, "Conflict declaration reviewed successfully."));
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var result = await _conflictService.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Conflict declaration deleted successfully."));
    }
}
