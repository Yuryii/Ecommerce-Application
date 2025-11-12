using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.ProductDTOs;
using API.Entities.EntitiesProduct;
using API.Interfaces;
using AutoMapper;
using Microsoft.AspNetCore.Http;

namespace API.Extensions
{
    public static class ProductExtensions
    {


        public static async Task<bool> AddPhotosToProductAsync(
            this Product product,
            List<IFormFile> SKUFiles,
            ProductSKU sku,
            ProductSKUDTO skuDTO,
            int UserId,
            IPhotoService _photoService,
            IUnitOfWork _uow)
        {
            var files = SKUFiles;
            for (int i = 0; i < files.Count; i++)
            {
                var file = files[i];
                var Filename = $"{UserId}_{product.Id}_{sku.Id}_{file.FileName}";
                var folderToSavePhoto = $"{UserId}/{product.Id}/{sku.Id}/";
                if(file.FileName.Contains($"{UserId}_{product.ProductName}_{sku.Type}_")) Filename = file.FileName;
                var result = await _photoService.AddPhotoAsync(file, Filename, folderToSavePhoto);

                if (result.Error != null)
                {
                    if (result.Error.Message == "Image already exists"){

                        continue;
                    }
                    else return false;
                }

                if (sku.ProductPhotos == null) sku.ProductPhotos = new List<ProductPhoto>();

                var photo = new ProductPhoto
                {
                    Id = Guid.NewGuid().ToString(),
                    Url = result.SecureUrl.AbsoluteUri,
                    PublicId = result.PublicId,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = UserId,
                    ProductSkuId = sku.Id,
                    isMain = !sku.ProductPhotos.Any(),
                };
                sku.ProductPhotos.Add(photo);
                
            }
            return true;
        }

    }
}