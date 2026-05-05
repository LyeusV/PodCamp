namespace PodCamp.Core.Interfaces;

public interface IStorageService
{
    Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType, string bucket = "podcasts");
    Task<Stream> GetFileAsync(string fileName, string bucket = "podcasts");
    Task DeleteFileAsync(string fileName, string bucket = "podcasts");
    Task<string> GetPresignedUrlAsync(string fileName, string bucket = "podcasts", int expiryInSeconds = 3600);
}
