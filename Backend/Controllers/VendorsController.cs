using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.Authorization;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class VendorsController : ControllerBase
{
    private readonly IVendorService _vendorService;

    public VendorsController(IVendorService vendorService)
    {
        _vendorService = vendorService;
    }

    [HttpGet]
    [Authorize(Roles = $"{UserRoles.VendorManager},{UserRoles.ProcurementOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<PagedResult<VendorResponseDto>>>> GetAll([FromQuery] PaginationParams pagination)
    {
        var result = await _vendorService.GetAllAsync(pagination);
        return Ok(ApiResponse<PagedResult<VendorResponseDto>>.Ok(result));
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = $"{UserRoles.VendorManager},{UserRoles.ProcurementOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<VendorResponseDto>>> GetById(int id)
    {
        var result = await _vendorService.GetByIdAsync(id);
        return Ok(ApiResponse<VendorResponseDto>.Ok(result));
    }

    [HttpPost]
    [Authorize(Roles = $"{UserRoles.VendorManager},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<VendorResponseDto>>> Create([FromBody] CreateVendorDto dto)
    {
        var result = await _vendorService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, ApiResponse<VendorResponseDto>.Ok(result, "Vendor created successfully."));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = $"{UserRoles.VendorManager},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<VendorResponseDto>>> Update(int id, [FromBody] UpdateVendorDto dto)
    {
        var result = await _vendorService.UpdateAsync(id, dto);
        return Ok(ApiResponse<VendorResponseDto>.Ok(result, "Vendor updated successfully."));
    }

    [HttpPut("{id:int}/review")]
    [Authorize(Roles = $"{UserRoles.ProcurementOfficer},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<VendorResponseDto>>> Review(int id, [FromBody] ReviewVendorDto dto)
    {
        var result = await _vendorService.ReviewAsync(id, dto);
        return Ok(ApiResponse<VendorResponseDto>.Ok(result, "Vendor procurement review updated successfully."));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = $"{UserRoles.VendorManager},{UserRoles.Admin}")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var result = await _vendorService.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Vendor deleted successfully."));
    }
}
