namespace RiskCompliance.Api.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveFileAsync(IFormFile file, string subFolder = "uploads");
    Task<(byte[] Bytes, string ContentType, string FileName)?> GetFileAsync(string fileName, string subFolder = "uploads");
    Task<bool> DeleteFileAsync(string fileName, string subFolder = "uploads");
}
