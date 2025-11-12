using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.ProductDTOs;
using API.DTOs.UserDTOs;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Extensions;
using API.Helpers;
using API.Interfaces;
using AutoMapper;
using CloudinaryDotNet.Core;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;

namespace API.Controllers
{
    public class ProductController : BaseApiController
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly IPhotoService _photoService;

        public ProductController(IUnitOfWork uow, IMapper mapper, IPhotoService photoService)
        {
            _uow = uow;
            _mapper = mapper;
            _photoService = photoService;
        }

        [HttpGet("get-product-by-name/{productName}")]
        public async Task<IActionResult> GetProductByProductName(string productName)
        {
            var product = await _uow.ProductRepository.GetProductByProductNameAsync(productName);
            return Ok(product);
        }
        [HttpGet("get-product-by-id/{productId}")]
        public async Task<ActionResult<ProductDTO>> GetProductById(string productId)
        {
            var product = await _uow.ProductRepository.GetProductByIdAsync(productId);
            if (product == null) return BadRequest("Product is not exist");

            var productDTO = _mapper.Map<ProductDTO>(product);
            productDTO.CategoryId = product.ProductCategory.Id;
            var mainsku = productDTO.SKUs.FirstOrDefault(sku => sku.isMain);

            return Ok(productDTO);
        }

        [HttpGet("get-products")]
        public async Task<ActionResult<PageList<ProductDTO>>> GetProductDTOs([FromQuery] ProductParam productParam)
        {
            var products = await _uow.ProductRepository.GetProductDTOsAsync(productParam);
            Response.AddPaginationHeader(new PaginationHeader(products.CurrentPage, products.PageSize,
                products.TotalCount, products.TotalPages));
            return Ok(products);
        }


        [HttpPost("add-product")]
        public async Task<ActionResult<ProductDTO>> AddProduct([FromForm] ProductDTOFromFE productCreateDTO)
        {
            var UserId = User.GetUserId();
            var product = _mapper.Map<Product>(productCreateDTO);
            product.Id = Guid.NewGuid().ToString();
            product.CreatedAt = DateTime.UtcNow.AddHours(7);
            product.CreatedBy = UserId;
            product.ModifiedAt = DateTime.UtcNow.AddHours(7);
            product.ModifiedBy = UserId;
            //product.CategoryId = productCreateDTO.CategoryId;
            product.AppUserId = UserId;

            foreach(var sku in product.ProductSKUs)
            {
                sku.Id = Guid.NewGuid().ToString();
                sku.CreatedAt = DateTime.UtcNow.AddHours(7);
                sku.CreatedBy = UserId;
                sku.ModifiedAt = DateTime.UtcNow.AddHours(7);
                sku.ModifiedBy = UserId;
                sku.ProductId = product.Id;
                sku.discount = productCreateDTO.SKUs.FirstOrDefault(s => s.Type == sku.Type).discount / 100;

                //if(product.ProductSKUs.Any(p => p.isMain == true))
               //     (sku.discount,sku.isIncreased) = product.AddDiscountAndIncreasedToSKU(sku,productCreateDTO.SKUs.FirstOrDefault(x => x.Type == sku.Type),product.ProductSKUs.FirstOrDefault(s => s.isMain == true));
                
                if(!await product.AddPhotosToProductAsync(productCreateDTO.SKUs.FirstOrDefault(s => s.Type == sku.Type).SKUFiles,sku,productCreateDTO.SKUs.FirstOrDefault(x => x.Type == sku.Type),UserId,_photoService,_uow))
                    return BadRequest("Lỗi khi thêm ảnh sản phẩm");
                await _uow.ProductRepository.AddProductSKUToDb(sku);
                
            }

            await _uow.ProductRepository.AddProductToDb(product);

            var productDTO = _mapper.Map<ProductDTO>(product);

            if (await _uow.Complete()) return Ok(productDTO);
            
            return BadRequest();
        }

        [HttpPut("edit-product/{productid}")]
        public async Task<IActionResult> EditProduct(string productid, [FromForm] ProductDTOFromFE productEditDTO)
        {
            if (productEditDTO.SKUs.Count(s => s.isMain) != 1)
                return BadRequest("Chỉ được chọn 1 SKU chính");

            var userId = User.GetUserId();
            var user = await _uow.UserRepository.GetUserByIdAsync(userId);
            if (user == null) return Unauthorized();

            var product = await _uow.ProductRepository.GetProductByIdAsync(productid);
            if (product == null) return NotFound("Không tìm thấy sản phẩm");
            if (product.AppUserId != userId) return Unauthorized("Không có quyền sửa sản phẩm này");

            product.ModifiedAt = DateTime.UtcNow.AddHours(7);
            product.ModifiedBy = userId;

            // Xử lý soft delete SKU không còn trong danh sách
            foreach (var sku in product.ProductSKUs)
            {
                if (productEditDTO.SKUs.Any(s => s.Id == sku.Id)) continue;

                sku.DeletedAt = DateTime.UtcNow.AddHours(7);
                sku.DeletedBy = userId;
                sku.IsDeleted = true;

                var photos = await _uow.ProductRepository.GetProductPhotosByProductSKUIdAsync(sku.Id);
                foreach (var photo in photos)
                {
                    photo.DeletedAt = DateTime.UtcNow.AddHours(7);
                    photo.DeletedBy = userId;
                    photo.IsDeleted = true;
                }
            }

            // Ưu tiên xử lý SKU chính trước
            var productDTODescent = productEditDTO.SKUs.OrderByDescending(s => s.isMain).ToList();

            foreach (var skudto in productDTODescent)
            {
                var sku = await _uow.ProductRepository.GetProductSKUByIdAsync(skudto.Id);
                var matchingSkuDto = productEditDTO.SKUs.FirstOrDefault(s => s.Id == skudto.Id);

                if (sku == null)
                {
                    // Thêm mới SKU
                    sku = new ProductSKU
                    {
                        Id = Guid.NewGuid().ToString(),
                        CreatedAt = DateTime.UtcNow.AddHours(7),
                        CreatedBy = userId,
                        ModifiedAt = DateTime.UtcNow.AddHours(7),
                        ModifiedBy = userId,
                        ProductId = product.Id,
                        isMain = skudto.isMain,
                        Type = skudto.Type,
                        Price = skudto.Price,
                        Quantity = skudto.Quantity,
                        discount = skudto.discount / 100,
                        ProductPhotos = new List<ProductPhoto>()
                    };

                    if (matchingSkuDto != null && !await product.AddPhotosToProductAsync(matchingSkuDto.SKUFiles, sku, matchingSkuDto, userId, _photoService, _uow))
                        return BadRequest("Lỗi khi thêm ảnh sản phẩm");

                    product.ProductSKUs.Add(sku);
                }
                else
                {
                    // Update SKU
                    _mapper.Map(skudto, sku);
                    sku.ModifiedAt = DateTime.UtcNow.AddHours(7);
                    sku.ModifiedBy = userId;
                    sku.discount = skudto.discount / 100;
                    sku.ProductPhotos ??= new List<ProductPhoto>();

                    // Xử lý Ảnh
                    foreach (var photodto in skudto.Photos)
                    {
                        var photo = sku.ProductPhotos.FirstOrDefault(p => p.Id == photodto.Id);
                        if(photo == null)
                        {
                            await product.AddPhotosToProductAsync(productEditDTO.SKUs.FirstOrDefault(s => s.Id == sku.Id).SKUFiles,sku,skudto,userId,_photoService,_uow);
                        }
                        else {
                            _mapper.Map(photodto,photo);
                            if(photo.IsDeleted)
                            {
                                photo.DeletedAt = DateTime.UtcNow.AddHours(7);
                                photo.DeletedBy = User.GetUserId();
                                photo.IsDeleted = true;
                            }
                        }
                    }
                }
            }

            if (await _uow.Complete()) return Ok();
            return BadRequest();
        }



        [HttpDelete("delete-product/{id}")]
        public async Task<ActionResult<ProductDTO>> DeleteProduct(string id)
        {
            var product = await _uow.ProductRepository.GetProductByIdAsync(id);
            if(product == null) return NotFound("Không tìm thấy sản phẩm");
            if(product.AppUserId != User.GetUserId()) return Unauthorized("Không có quyền xóa sản phẩm này");
            product.DeletedAt = DateTime.UtcNow.AddHours(7);
            product.DeletedBy = User.GetUserId();
            product.IsDeleted = true;

            _uow.ProductRepository.UpdateProduct(product);
            product.ProductSKUs.ForEach(sku =>
            {
                sku.DeletedAt = DateTime.UtcNow.AddHours(7);
                sku.DeletedBy = User.GetUserId();
                sku.IsDeleted = true;
                _uow.ProductRepository.UpdateProductSKU(sku);

                var photos = _uow.ProductRepository.GetProductPhotosByProductSKUIdAsync(sku.Id).Result;
                photos.ForEach(photo =>
                {
                    photo.DeletedAt = DateTime.UtcNow.AddHours(7);
                    photo.DeletedBy = User.GetUserId();
                    photo.IsDeleted = true;
                    _uow.ProductRepository.UpdateProductPhoto(photo);
                });
            });

            var productDTO = _mapper.Map<ProductDTO>(product);
            if(await _uow.Complete()) return Ok(productDTO);
            return BadRequest("Lỗi khi xóa sản phẩm");
        }


        [Authorize(Policy="RequireAdminRole")]
        [HttpPost("add-category")]
        public async Task<IActionResult> AddCategory([FromForm] ProductCategoryDTO productCategoryDTO)
        {
            if(await _uow.ProductRepository.GetProductCategoryByNameAsync(productCategoryDTO.Name) != null)
                return BadRequest("Danh mục đã tồn tại");
            var UserId = User.GetUserId();
            var productCategory = _mapper.Map<ProductCategory>(productCategoryDTO);
            productCategory.CreatedAt = DateTime.UtcNow.AddHours(7);
            productCategory.ModifiedAt = DateTime.UtcNow.AddHours(7);
            productCategory.CreatedBy = UserId;
            productCategory.ModifiedBy = UserId;

            if(productCategoryDTO.Image != null)
            {
                var FolderToSavePhoto = "product-categories";
                var result = await _photoService.AddPhotoAsync(productCategoryDTO.Image,productCategory.Name,FolderToSavePhoto);
                if(result.Error != null) return BadRequest(result.Error.Message);
                productCategory.ImageUrl = result.SecureUrl.AbsoluteUri;
            }
            await _uow.ProductRepository.AddProductCategoryToDb(productCategory);
            if (await _uow.Complete()) return Ok(productCategory);
            return BadRequest("Lỗi khi thêm danh mục");
        }

        [HttpGet("get-categories")]
        public async Task<ActionResult<List<ProductCategory>>> GetCategories()
        {
            var categories = await _uow.ProductRepository.GetProductCategoriesAsync();
            return categories;
        }
        [HttpGet("get-categories/{userid}")]
        public async Task<ActionResult<List<ProductCategoryDTO>>> GetUserCategories(int userid)
        {
            var UserCategories = await _uow.ProductRepository.GetUserCategories(userid);

            var UserCategoriesDTO = new List<ProductCategoryDTO>();

            foreach(var cate in UserCategories)
            {
                var catedto = _mapper.Map<ProductCategoryDTO>(cate);
                UserCategoriesDTO.Add(catedto);
            }

            return Ok(UserCategoriesDTO);
        }

        [HttpGet("get-category-by-id/{id}")]
        public async Task<ActionResult<ProductCategory>> GetCategoryById(string id)
        {
            var category = await _uow.ProductRepository.GetProductCategoryByIdAsync(id);
            if(category == null) return BadRequest("Không tìm thấy danh mục");
            return Ok(category);
        }

        [HttpPost("add-products-multi/{quantity}")]
        public async Task<IActionResult> AddProductMulti([FromForm] ProductDTOFromFE productCreateDTO, int quantity)
        {
            for(int i = 0; i<quantity;i++)
            {
                await AddProduct(productCreateDTO);
            }
            return Ok();
        }

        [HttpGet("get-delivery-address-by-id/{id}")]
        public async Task<ActionResult<DeliveryAddressDto>> GetDeliveryAddressById(Guid id)
        {
            var deliveryAddress = await _uow.ProductRepository.GetDeliveryAddressesIdAsync(id);
            if(deliveryAddress == null) return  BadRequest("Không tìm thấy địa chỉ giao hàng");
            
            var deliveryAddressDTO = _mapper.Map<DeliveryAddressDto>(deliveryAddress);
            return Ok(deliveryAddressDTO);
        }
        
        [HttpGet("deliveryAddress/{id}")]
        public async Task<ActionResult<DeliveryAddressDto>> GetDeliveryAddressById(string id)
        {
            DeliveryAddress deliveryAddress = await _uow.ProductRepository.GetMainDeliveryAddressByProductIdAsync(id);
            if(deliveryAddress != null) return Ok(_mapper.Map<DeliveryAddressDto>(deliveryAddress));

            return BadRequest("Không tìm thấy địa chỉ giao hàng");
        }


        [HttpGet("sku/{id}")]
        public async Task<ActionResult<ProductSKUDTO>> GetSkuById(string id)
        {
            var sku = await _uow.ProductRepository.GetProductSKUByIdAsync(id);
            return Ok(_mapper.Map<ProductSKUDTO>(sku));
        }
        
        [HttpGet("get-user-by-productid/{productid}")]
        public async Task<ActionResult<MemberDetailDTO>> GetMemberDetailByProductId(string productid) {
            var user = await _uow.ProductRepository.GetUserByProductId(productid);

            var memberdetail = _mapper.Map<MemberDetailDTO>(user);
            memberdetail.ProductCount = await _uow.ProductRepository.GetUserProductCount(user.Id);
            return Ok(memberdetail);
        }
        
    }
}