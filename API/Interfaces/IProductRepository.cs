using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.ProductDTOs;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.Helpers;

namespace API.Interfaces
{
    public interface IProductRepository
    {
        void Update(Product product);
        Task AddProductToDb(Product product);
        Task AddProductSKUToDb(ProductSKU productSKU);
        Task AddProductCategoryToDb(ProductCategory productCategory);
        Task AddProductPhotoToDb(ProductPhoto productPhoto);
        Task<IEnumerable<Product>> GetProductsAsync();
        Task<Product> GetProductByIdAsync(string id);
        Task<Product> GetProductByProductNameAsync(string productName);
        Task<List<ProductCategory>> GetProductCategoriesAsync();

        Task<PageList<ProductDTO>> GetProductDTOsAsync(ProductParam productParam);
        Task<ProductDTO> GetProductDTOByIdAsync(string id);
        Task<ProductDTO> GetProductDTOByProductNameAsync(string productName);

        Task<ProductCategory> GetProductCategoryByNameAsync(string categoryName);

        Task<ProductSKU> GetProductSKUByIdAsync(string id);
        void UpdateProductSKU(ProductSKU productSKU);

        void UpdateProduct (Product product);

        void UpdateProductPhoto(ProductPhoto productPhoto);

        Task<List<ProductPhoto>> GetProductPhotosByProductSKUIdAsync(string skuId);

        Task<IEnumerable<ProductSKU>> GetProductSKUsByProductIdAsync(string productId);

        Task<ProductCategory> GetProductCategoryByIdAsync(string productId);

        Task<bool> FindPhotoInDb(string url);

        Task<ProductPhoto> GetProductPhotoByIdAsync(string id);

        Task<DeliveryAddress> GetDeliveryAddressesIdAsync(Guid Id);

        Task<DeliveryAddress> GetMainDeliveryAddressByProductIdAsync(string productId);
        
        Task<string> getProductNameBySkuId(string skuId);
        
        Task<AppUser> getUserBySkuId(string skuId);
        Task<AppUser> GetUserByProductId(string productId);
        Task<int> GetUserProductCount(int userId);
        Task<List<ProductCategory>> GetUserCategories(int userId);
    }
}