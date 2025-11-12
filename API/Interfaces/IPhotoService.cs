using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.Interfaces
{
    public interface IPhotoService
    {
        Task<ImageUploadResult> AddPhotoAsync(IFormFile file, string name, string folderToSavePhoto);
        Task<ImageUploadResult> AddPhotoNeilAsync(IFormFile file);
        Task<DeletionResult> DeletePhotoAsync(string publicId);
        (string FileName, string Extension) GetFileNameAndExtension(string imageUrl);
        Task<string> DownloadImage(string imageUrl);
    }
}