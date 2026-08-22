using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RiskCompliance.Api.DTOs;
using RiskCompliance.Api.Interfaces;

namespace RiskCompliance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FilesController : ControllerBase
{
    private readonly IFileStorageService _fileStorageService;

    public FilesController(IFileStorageService fileStorageService)
    {
        _fileStorageService = fileStorageService;
    }

    [HttpPost("upload")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<object>>> Upload(IFormFile? file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(ApiResponse<object>.Fail("No file was uploaded.", 400));
        }

        // Limit file size to 15MB
        if (file.Length > 15 * 1024 * 1024)
        {
            return BadRequest(ApiResponse<object>.Fail("File size cannot exceed 15MB.", 400));
        }

        var savedFileName = await _fileStorageService.SaveFileAsync(file);

        return Ok(ApiResponse<object>.Ok(new
        {
            fileName = savedFileName,
            originalName = file.FileName,
            size = file.Length,
            url = $"/api/files/{savedFileName}"
        }, "File uploaded successfully."));
    }

    [HttpGet("{fileName}")]
    public async Task<IActionResult> GetFile(string fileName)
    {
        var fileResult = await _fileStorageService.GetFileAsync(fileName);
        if (fileResult == null)
        {
            return NotFound(new ErrorResponse { StatusCode = 404, Message = "Requested file was not found." });
        }

        var (bytes, contentType, _) = fileResult.Value;
        return File(bytes, contentType, fileName);
    }
}
