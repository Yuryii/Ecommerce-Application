using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;
using API.Helpers;
using API.Interfaces;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace API.Services
{
    public class PhotoService : IPhotoService
    {
        private readonly Cloudinary _Cloudinary;
        private readonly IWebHostEnvironment _webHostEnvironment;

        public PhotoService(IOptions<CloudinarySettings> config, IWebHostEnvironment webHostEnvironment)
        {
            var acc = new Account
            (
                config.Value.CloudName,
                config.Value.ApiKey,
                config.Value.ApiSecret
            );
            _Cloudinary = new Cloudinary(acc);
            _webHostEnvironment = webHostEnvironment;
        }
        public async Task<ImageUploadResult> AddPhotoAsync(IFormFile file, string Filename, string folderToSavePhoto)
        {
            //name gồm productid_tên file name bỏ đuôi_skuid_index
            var uploadResult = new ImageUploadResult();
            var imageUrl = $"https://res.cloudinary.com/dwbtaodki/image/upload/v1741498167/dntumarketplace/{folderToSavePhoto}/{Filename}";

            // 🔍 Kiểm tra xem file đã tồn tại trên Cloudinary chưa
            using (var httpClient = new HttpClient())
            {
                var response = await httpClient.GetAsync(imageUrl);
                if (response.IsSuccessStatusCode)
                {
                    // Ảnh đã tồn tại => Không upload lại
                    uploadResult.Error = new Error { Message = "Image already exists" };
                    return uploadResult;
                }
            }

            // 🖼 Nếu chưa có ảnh, tiến hành upload
            if (file.Length > 0)
            {
                using var stream = file.OpenReadStream();
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(Filename, stream),
                    Transformation = new Transformation().Height(500).Width(500).Crop("fill").Gravity("face"),
                    Folder = $"dntumarketplace/{folderToSavePhoto}",
                    PublicId = Filename
                };

                uploadResult = await _Cloudinary.UploadAsync(uploadParams);
            }

            return uploadResult;
        }

        public async Task<ImageUploadResult> AddPhotoNeilAsync(IFormFile file)
        {
            var uploadResult = new ImageUploadResult();
            if (file.Length > 0)
            {
                using var stream = file.OpenReadStream();
                var uploadParams = new ImageUploadParams()
                {
                    File = new FileDescription(file.FileName, stream),
                    Transformation = new Transformation().Height(500).Width(500).Crop("fill").Gravity("face"),
                    Folder = "dntumarketplace/avatar"
                };
                uploadResult = await _Cloudinary.UploadAsync(uploadParams);
            }

            return uploadResult;
        }


        public async Task<DeletionResult> DeletePhotoAsync(string publicId)
        {
            var deleteParams = new DeletionParams(publicId);
            return await _Cloudinary.DestroyAsync(deleteParams);
        }


        public (string FileName, string Extension) GetFileNameAndExtension(string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl))
                throw new ArgumentException("Image URL cannot be null or empty.");

            // Tách tên file từ URL
            var uri = new Uri(imageUrl);
            var fileNameWithExtension = Path.GetFileName(uri.AbsolutePath); // "example.jpg"

            // Tách tên file và phần mở rộng
            var fileName = Path.GetFileNameWithoutExtension(fileNameWithExtension); // "example"
            var extension = Path.GetExtension(fileNameWithExtension); // ".jpg"

            return (fileName, extension);
        }

        public async Task<string> DownloadImage(string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl)) return null;

            string folderPath = Path.Combine(_webHostEnvironment.WebRootPath, "imagesSeed");
            Directory.CreateDirectory(folderPath); // Tạo thư mục nếu chưa có

            string fileName = $"{Guid.NewGuid()}{Path.GetExtension(imageUrl)}";
            string filePath = Path.Combine(folderPath, fileName);

            try
            {
                using (HttpClient client = new HttpClient())
                {
                    byte[] imageBytes = await client.GetByteArrayAsync(imageUrl);
                    await File.WriteAllBytesAsync(filePath, imageBytes);
                }

                // Upload lên Cloudinary
                using (var stream = new FileStream(filePath, FileMode.Open))
                {
                    var uploadParams = new ImageUploadParams
                    {
                        File = new FileDescription(fileName, stream),
                        Folder = "seedUpload",
                        UseFilename = true,
                        UniqueFilename = false
                    };

                    var uploadResult = await _Cloudinary.UploadAsync(uploadParams);

                    // Xóa ảnh sau khi upload thành công
                    File.Delete(filePath);

                    return uploadResult.SecureUrl?.ToString();
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error downloading/uploading image: {ex.Message}");
                return null;
            }
        }

    }
}