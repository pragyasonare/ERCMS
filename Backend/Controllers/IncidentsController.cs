using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class IncidentsController : ControllerBase
{
    private readonly IIncidentService _incidentService;

    public IncidentsController(IIncidentService incidentService)
    {
        _incidentService = incidentService;
    }

    [HttpGet]
    [Authorize(Roles = $"{UserRoles.SafetyOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<PagedResult<IncidentResponseDto>>>> GetAll([FromQuery] PaginationParams pagination)
    {
        var result = await _incidentService.GetAllAsync(pagination);
        return Ok(ApiResponse<PagedResult<IncidentResponseDto>>.Ok(result));
    }

    [HttpGet("my")]
    public async Task<ActionResult<ApiResponse<PagedResult<IncidentResponseDto>>>> GetMyIncidents([FromQuery] PaginationParams pagination)
    {
        var result = await _incidentService.GetMyIncidentsAsync(pagination);
        return Ok(ApiResponse<PagedResult<IncidentResponseDto>>.Ok(result));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<IncidentResponseDto>>> GetById(int id)
    {
        var result = await _incidentService.GetByIdAsync(id);
        return Ok(ApiResponse<IncidentResponseDto>.Ok(result));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<IncidentResponseDto>>> Create([FromBody] CreateIncidentDto dto)
    {
        var result = await _incidentService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<IncidentResponseDto>.Ok(result, "Incident report submitted successfully."));
    }

    [HttpPut("{id:int}/review")]
    [Authorize(Roles = $"{UserRoles.SafetyOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<IncidentResponseDto>>> Review(int id, [FromBody] ReviewIncidentDto dto)
    {
        var result = await _incidentService.ReviewAsync(id, dto);
        return Ok(ApiResponse<IncidentResponseDto>.Ok(result, "Incident review updated successfully."));
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var result = await _incidentService.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Incident report deleted successfully."));
    }
}
