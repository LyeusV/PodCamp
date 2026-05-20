using Microsoft.Extensions.Configuration;
using Minio;
using Minio.DataModel.Args;
using PodCamp.Core.Interfaces;

namespace PodCamp.Infrastructure.Services;

public class StorageService : IStorageService
{
    private readonly IMinioClient _minioClient;
    private readonly string _publicUrl;

    public StorageService(IConfiguration configuration)
    {
        var endpoint = configuration["MinIO:Endpoint"] ?? "minio:9000";
        var accessKey = configuration["MinIO:AccessKey"] ?? "minioadmin";
        var secretKey = configuration["MinIO:SecretKey"] ?? "minioadmin";
        _publicUrl = configuration["MinIO:PublicUrl"] ?? $"http://{endpoint}";

        _minioClient = new MinioClient()
            .WithEndpoint(endpoint)
            .WithCredentials(accessKey, secretKey)
            .Build();
    }

    public async Task<string> UploadFileAsync(Stream fileStream, string fileName, string contentType, string bucket = "podcasts")
    {
        await EnsureBucketExistsAsync(bucket);

        var objectName = $"{Guid.NewGuid()}/{fileName}";

        await _minioClient.PutObjectAsync(new PutObjectArgs()
            .WithBucket(bucket)
            .WithObject(objectName)
            .WithStreamData(fileStream)
            .WithObjectSize(fileStream.Length)
            .WithContentType(contentType));

        return $"{_publicUrl}/{bucket}/{objectName}";
    }

    public async Task<Stream> GetFileAsync(string fileName, string bucket = "podcasts")
    {
        var memoryStream = new MemoryStream();
        await _minioClient.GetObjectAsync(new GetObjectArgs()
            .WithBucket(bucket)
            .WithObject(fileName)
            .WithCallbackStream(stream => stream.CopyTo(memoryStream)));

        memoryStream.Position = 0;
        return memoryStream;
    }

    public async Task DeleteFileAsync(string fileName, string bucket = "podcasts")
    {
        await _minioClient.RemoveObjectAsync(new RemoveObjectArgs()
            .WithBucket(bucket)
            .WithObject(fileName));
    }

    public async Task<string> GetPresignedUrlAsync(string fileName, string bucket = "podcasts", int expiryInSeconds = 3600)
    {
        return await _minioClient.PresignedGetObjectAsync(new PresignedGetObjectArgs()
            .WithBucket(bucket)
            .WithObject(fileName)
            .WithExpiry(expiryInSeconds));
    }

    private async Task EnsureBucketExistsAsync(string bucket)
    {
        var exists = await _minioClient.BucketExistsAsync(new BucketExistsArgs().WithBucket(bucket));
        if (!exists)
        {
            await _minioClient.MakeBucketAsync(new MakeBucketArgs().WithBucket(bucket));
        }

        try
        {
            string policy = $@"{{
                ""Version"": ""2012-10-17"",
                ""Statement"": [
                    {{
                        ""Action"": [""s3:GetObject""],
                        ""Effect"": ""Allow"",
                        ""Principal"": {{""AWS"": [""*""]}},
                        ""Resource"": [""arn:aws:s3:::{bucket}/*""]
                    }}
                ]
            }}";
            await _minioClient.SetPolicyAsync(new SetPolicyArgs().WithBucket(bucket).WithPolicy(policy));
        }
        catch { }
    }
}
