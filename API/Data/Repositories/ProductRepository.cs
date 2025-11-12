using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.ProductDTOs;
using API.DTOs.UserDTOs;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.Helpers;
using API.Interfaces;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace API.Data.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly DataContext _context;
        private readonly IMapper _mapper;

        public ProductRepository(DataContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task AddProductToDb(Product product)
        {
            await _context.Products.AddAsync(product);
        }

        public async Task AddProductSKUToDb(ProductSKU productSKU)
        {
            await _context.ProductSKUs.AddAsync(productSKU);
        }

        public async Task AddProductCategoryToDb(ProductCategory productCategory)
        {
            await _context.ProductCategories.AddAsync(productCategory);
        }

        public async Task<Product> GetProductByIdAsync(string Id)
        {
            return await _context.Products.AsNoTracking()
                .Include(x => x.ProductCategory)
                .Include(x => x.ProductSKUs)
                .ThenInclude(x => x.ProductPhotos)
                .FirstOrDefaultAsync(x => x.Id == Id);
        }

        public async Task<Product> GetProductByProductNameAsync(string productName)
        {
            return await _context.Products.Where(x => x.ProductName == productName).SingleOrDefaultAsync();
        }

        public async Task<ProductDTO> GetProductDTOByIdAsync(string Id)
        {
            return await _context.Products
                .Where(x => x.Id == Id)
                .ProjectTo<ProductDTO>(_mapper.ConfigurationProvider)
                .SingleOrDefaultAsync();
        }

        public async Task<ProductDTO> GetProductDTOByProductNameAsync(string productName)
        {
            return await _context.Products
                .Where(x => x.ProductName.ToLower().Contains(productName.ToLower()))
                .ProjectTo<ProductDTO>(_mapper.ConfigurationProvider)
                .SingleOrDefaultAsync();
        }

        public async Task<PageList<ProductDTO>> GetProductDTOsAsync(ProductParam productParam)
        {
            var query = _context.Products
                .Include(p => p.ProductCategory)
                .Include(p => p.ProductSKUs)
                .ThenInclude(sku => sku.ProductPhotos) // Load ảnh của SKU
                .AsQueryable();

            query = query.Where(p => p.IsDeleted == false);
            query = query.OrderByDescending(p => p.CreatedAt);

            query = productParam.OrderBy switch
            {
                "lastCreated" => query.OrderByDescending(p => p.CreatedAt),
                "oldCreated" => query.OrderBy(p => p.CreatedAt),
                "priceAsc" => query.OrderBy(p => p.ProductSKUs.Min(sku => (double)sku.Price)),
                "priceDesc" => query.OrderByDescending(p => p.ProductSKUs.Min(sku => (double)sku.Price)),
                _ => query.OrderByDescending(p => p.CreatedAt)
            };

            if (!string.IsNullOrEmpty(productParam.SearchResult))
            {
                var searchWords = productParam.SearchResult.ToLower().Split(' ');
                query = query.Where(p => p.ProductName.ToLower().Contains(productParam.SearchResult.ToLower())
                    || searchWords.Any(word => p.ProductName.ToLower().Contains(word)));
            }

            if (!string.IsNullOrEmpty(productParam.CategoryId))
            {
                query = query.Where(p => p.CategoryId.ToString() == productParam.CategoryId);
            }

            if(!string.IsNullOrEmpty(productParam.Province)){
                query = query.Where(p => p.DeliveryAddress.ProvinceName == productParam.Province);
            }

            if(productParam.MinPrice > 0)
            {
                query = query.Where(p => p.ProductSKUs.Any(sku => sku.isMain == true && sku.Price - sku.Price*sku.discount > productParam.MinPrice));
            }

            if(productParam.MaxPrice > 0)
            {
                query = query.Where(p => p.ProductSKUs.Any(sku => sku.isMain == true && sku.Price - sku.Price*sku.discount < productParam.MaxPrice));
            }

            if (productParam.UserId > 0)
            {
                query = query.Where(p => p.AppUserId == productParam.UserId);
            }

            // Lấy dữ liệu và chuyển đổi sang ProductDTO
            var productDTOs = query.Select(p => new ProductDTO
            {
                Id = p.Id,
                ProductName = p.ProductName,
                ProductDescription = p.ProductDescription,
                DeliveryAddressId = p.DeliveryAddressId,
                CategoryId = p.CategoryId, // Lấy ID của Category
                // Tìm SKU chính (isMain = true)
                SKUs = p.ProductSKUs.Select(sku => _mapper.Map<ProductSKUDTO>(sku)).ToList(),
                CreatedAt = p.CreatedAt,
                ModifiedAt = p.ModifiedAt,
            });

            return await PageList<ProductDTO>.CreateAsync(productDTOs, productParam.PageNumber, productParam.PageSize);
        }

        public void Update(Product product)
        {
            _context.Entry(product).State = EntityState.Modified;
        }

        public async Task<ProductCategory> GetProductCategoryByNameAsync(string categoryName)
        {
            return await _context.ProductCategories.Where(x => x.Name == categoryName).FirstOrDefaultAsync();
        }

        public async Task AddProductPhotoToDb(ProductPhoto productPhoto)
        {
            await _context.ProductPhotos.AddAsync(productPhoto);
        }

        public async Task<List<ProductCategory>> GetProductCategoriesAsync()
        {
            var categories = await _context.ProductCategories.ToListAsync();

            return categories;
        }

        public async Task<ProductSKU> GetProductSKUByIdAsync(string Id)
        {
            return await _context.ProductSKUs.FirstOrDefaultAsync(x => x.Id == Id);
        }

        public void UpdateProductSKU(ProductSKU productSKU)
        {
            _context.Entry(productSKU).State = EntityState.Modified;
        }

        public void UpdateProduct(Product product)
        {
            _context.Entry(product).State = EntityState.Modified;
        }

        public void UpdateProductPhoto(ProductPhoto productPhoto)
        {
            _context.Entry(productPhoto).State = EntityState.Modified;
        }

        public async Task<List<ProductPhoto>> GetProductPhotosByProductSKUIdAsync(string skuId)
        {
            return await _context.ProductPhotos.Where(p => p.ProductSkuId == skuId).ToListAsync();
        }

        public async Task<IEnumerable<ProductSKU>> GetProductSKUsByProductIdAsync(string productId)
        {
            return await _context.ProductSKUs.Where(x => x.ProductId == productId).ToListAsync();
        }

        public Task<IEnumerable<Product>> GetProductsAsync()
        {
            throw new NotImplementedException();
        }

        public async Task<ProductCategory> GetProductCategoryByIdAsync(string productId)
        {
            return await _context.ProductCategories.FirstOrDefaultAsync(x => x.Id == productId);
        }

        public async Task<bool> FindPhotoInDb(string url)
        {
            return await _context.ProductPhotos.AnyAsync(x => x.Url == url);
        }

        public async Task<ProductPhoto> GetProductPhotoByIdAsync(string id)
        {
            return await _context.ProductPhotos.FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<DeliveryAddress> GetDeliveryAddressesIdAsync(Guid Id)
        {
            var query = _context.Products
            .Include(u => u.DeliveryAddress)
            .Select(u => u.DeliveryAddress)
            .Where(a => a.Id == Id);

            return await query.FirstOrDefaultAsync();
        }
        
        public async Task<DeliveryAddress> GetMainDeliveryAddressByProductIdAsync(string productId)
        {
            return await _context.Products
                .Where(p => p.Id == productId && p.DeliveryAddress.IsMain == true)
                .Select(p => p.DeliveryAddress)
                .FirstOrDefaultAsync();
        }

        public async Task<string> getProductNameBySkuId(string skuId)
        {
            var product = await _context.Products
                .Where(p => p.ProductSKUs.Any(s => s.Id == skuId))
                .FirstOrDefaultAsync();
            return product.ProductName;
        }

        public async Task<AppUser> getUserBySkuId(string skuId)
        {
            return  await _context.Users.Where(u => u.Products.Any(p => p.ProductSKUs.Any(sku => sku.Id == skuId)))
                .FirstOrDefaultAsync();
        }

        public async Task<AppUser> GetUserByProductId(string productId){
            return await _context.Users.Where(u => u.Products.Any(p => p.Id == productId)).FirstOrDefaultAsync();
        }
        public async Task<int> GetUserProductCount(int userId){
            return await _context.Products.CountAsync(p => p.AppUserId == userId);
        }
        public async Task<List<ProductCategory>> GetUserCategories(int userId){
            var UserCategories = _context.ProductCategories.Where(c => c.Products.Any(p => p.AppUserId == userId));
            return await UserCategories.ToListAsync();
        }
    }
}