using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;
using API.DTOs.ProductDTOs;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.Interfaces;
using API.Services;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace API.Data
{
    public static class Seed
    {
        public static async Task SeedUsers(UserManager<AppUser> userManager, RoleManager<AppRole> roleManager)
        {
            if (await userManager.Users.AnyAsync()) return;

            var userData = await File.ReadAllTextAsync("Data/Seed/UserSeedData.json");

            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

            var users = JsonSerializer.Deserialize<List<AppUser>>(userData);        

            var roles = new List<AppRole>
            {
                new AppRole{Name = "Member"},
                new AppRole{Name = "Admin"},
                new AppRole{Name = "Moderator"},
            };

            foreach (var role in roles)
            {
                await roleManager.CreateAsync(role);
            }

            foreach (var user in users)
            {
                user.UserName = user.UserName.ToLower();
                await userManager.CreateAsync(user, "Angular123");
                await userManager.AddToRoleAsync(user, "Member");

                await SeedDeliveryAddress(user);
            }


            var admin = new AppUser
            {
                UserName = "admin"
            };
            await userManager.CreateAsync(admin, "Angular123");
            await userManager.AddToRolesAsync(admin, new[] { "Admin", "Moderator" });

        }
        public static async Task SeedCategory(DataContext context)
        {
            if (await context.ProductCategories.AnyAsync()) return;

            var categoryData = await File.ReadAllTextAsync("Data/Seed/CategorySeedData.json");

            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

            var categories = JsonSerializer.Deserialize<List<ProductCategory>>(categoryData);

            foreach (var category in categories)
            {
                category.Id = Guid.NewGuid().ToString();
                context.ProductCategories.Add(category);
            }

            await context.SaveChangesAsync();
        }
        public static async Task SeedDeliveryAddress(AppUser user)
        {

            var deliveryAddressData = await File.ReadAllTextAsync("Data/Seed/DeliverySeedData.json");

            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

            var Addresses = JsonSerializer.Deserialize<ICollection<DeliveryAddress>>(deliveryAddressData, options);

            var userAddresses = Addresses.Where(a => a.AppUserId == user.Id).ToList();

            foreach (var address in userAddresses)
            {
                address.CreatedAt = DateTime.UtcNow.AddHours(7);
                address.ModifiedAt = DateTime.UtcNow.AddHours(7);
            }
            user.DeliveryAddresses = userAddresses;

        }

        public static async Task SeedProducts(DataContext context)
        {
            if (await context.Products.AnyAsync()) return;

            var productData = await File.ReadAllTextAsync("Data/Seed/ProductSeedData.json");
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

            var categories = await context.ProductCategories.ToListAsync();
            var products = JsonSerializer.Deserialize<List<ProductSeedDTO>>(productData, options);

            foreach (var productSeed in products)
            {
                var deliveryAddress = await context.Users
                                            .Include(u => u.DeliveryAddresses)
                                            .Where(p => p.Id == productSeed.AppUserId)
                                            .SelectMany(u => u.DeliveryAddresses)
                                            .FirstOrDefaultAsync(p => p.SuggestiveName == productSeed.SuggestiveAddressName);

                var category = categories.SingleOrDefault(c => c.Name == productSeed.CategoryName);
                if (category == null)
                {
                    Console.WriteLine($"Category '{productSeed.CategoryName}' not found for product '{productSeed.ProductName}'");
                    continue;
                }
                if (deliveryAddress == null)
                {
                    Console.WriteLine($"Delivery address '{productSeed.SuggestiveAddressName}' not found for user '{productSeed.AppUserId}'");
                    continue;
                }

                var product = new Product
                {
                    Id = Guid.NewGuid().ToString(),
                    ProductName = productSeed.ProductName,
                    ProductDescription = productSeed.ProductDescription,
                    AppUserId = productSeed.AppUserId,
                    CategoryId = category.Id,
                    DeliveryAddressId = deliveryAddress.Id,
                    CreatedAt = DateTime.UtcNow.AddHours(7),
                    CreatedBy = productSeed.AppUserId,
                    ModifiedAt = DateTime.UtcNow.AddHours(7),
                    ModifiedBy = productSeed.AppUserId
                };

                foreach (var seedSku in productSeed.ProductSKUs)
                {
                    var productSku = new ProductSKU
                    {
                        Id = Guid.NewGuid().ToString(),
                        Type = seedSku.Type,
                        Price = seedSku.Price,
                        Quantity = seedSku.Quantity,
                        discount = seedSku.discount,
                        isMain = seedSku.isMain,
                        CreatedAt = DateTime.UtcNow.AddHours(7),
                        CreatedBy = productSeed.AppUserId,
                        ModifiedAt = DateTime.UtcNow.AddHours(7),
                        ModifiedBy = productSeed.AppUserId,
                        Height = (int)(seedSku.Height*100),
                        Width = (int)(seedSku.Width*100),
                        Length = (int)(seedSku.Length*100),
                        Weight = (int)(seedSku.Weight*100),
                    };

                    foreach (var seedPhoto in seedSku.Photos)
                    {
                        //string uploadedUrl = await photoService.DownloadImage(seedPhoto.Url);

                        var productPhoto = new ProductPhoto
                        {
                            Id = Guid.NewGuid().ToString(),
                            Url = seedPhoto.Url,
                            isMain = seedPhoto.isMain,
                            CreatedAt = DateTime.UtcNow.AddHours(7),
                            CreatedBy = productSeed.AppUserId,
                        };

                        productSku.ProductPhotos.Add(productPhoto);
                    }
                    product.ProductSKUs.Add(productSku);
                }

                await context.Products.AddAsync(product);
            }

            await context.SaveChangesAsync();
        }

        public static async Task SeedProducts(DataContext context, IPhotoService photoService)
        {
            if (await context.Products.AnyAsync()) return;

            var productData = await File.ReadAllTextAsync("Data/Seed/ProductSeedData2.json");
            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

            var categories = await context.ProductCategories.ToListAsync();
            var products = JsonSerializer.Deserialize<List<ProductSeedDTO>>(productData, options);

            foreach (var productSeed in products)
            {
                var deliveryAddress = await context.Users
                                            .Include(u => u.DeliveryAddresses)
                                            .Where(p => p.Id == productSeed.AppUserId)
                                            .SelectMany(u => u.DeliveryAddresses)
                                            .FirstOrDefaultAsync(p => p.SuggestiveName == productSeed.SuggestiveAddressName);

                var category = categories.SingleOrDefault(c => c.Name == productSeed.CategoryName);
                if (category == null)
                {
                    Console.WriteLine($"Category '{productSeed.CategoryName}' not found for product '{productSeed.ProductName}'");
                    continue;
                }
                if (deliveryAddress == null)
                {
                    Console.WriteLine($"Delivery address '{productSeed.SuggestiveAddressName}' not found for user '{productSeed.AppUserId}'");
                    continue;
                }

                var product = new Product
                {
                    Id = Guid.NewGuid().ToString(),
                    ProductName = productSeed.ProductName,
                    ProductDescription = productSeed.ProductDescription,
                    AppUserId = productSeed.AppUserId,
                    CategoryId = category.Id,
                    DeliveryAddressId = deliveryAddress.Id,
                    CreatedAt = DateTime.UtcNow.AddHours(7),
                    CreatedBy = productSeed.AppUserId,
                    ModifiedAt = DateTime.UtcNow.AddHours(7),
                    ModifiedBy = productSeed.AppUserId
                };

                foreach (var seedSku in productSeed.ProductSKUs)
                {
                    var productSku = new ProductSKU
                    {
                        Id = Guid.NewGuid().ToString(),
                        Type = seedSku.Type,
                        Price = seedSku.Price,
                        Quantity = seedSku.Quantity,
                        discount = seedSku.discount,
                        isMain = seedSku.isMain,
                        CreatedAt = DateTime.UtcNow.AddHours(7),
                        CreatedBy = productSeed.AppUserId,
                        ModifiedAt = DateTime.UtcNow.AddHours(7),
                        ModifiedBy = productSeed.AppUserId,
                        Height = (int)(seedSku.Height*100),
                        Width = (int)(seedSku.Width*100),
                        Length = (int)(seedSku.Length*100),
                        Weight = (int)(seedSku.Weight*100),
                    };

                    foreach (var seedPhoto in seedSku.Photos)
                    {
                        string uploadedUrl = await photoService.DownloadImage(seedPhoto.Url);

                        if (!string.IsNullOrEmpty(uploadedUrl))
                        {
                            var productPhoto = new ProductPhoto
                            {
                                Id = Guid.NewGuid().ToString(),
                                Url = uploadedUrl,
                                isMain = seedPhoto.isMain,
                                CreatedAt = DateTime.UtcNow.AddHours(7),
                                CreatedBy = productSeed.AppUserId,
                            };

                            productSku.ProductPhotos.Add(productPhoto);
                        }
                        else
                        {
                            Console.WriteLine($"Failed to upload image from URL: {seedPhoto.Url}");
                        }
                    }
                    product.ProductSKUs.Add(productSku);
                }

                await context.Products.AddAsync(product);
            }

            await context.SaveChangesAsync();
        }


    }


}