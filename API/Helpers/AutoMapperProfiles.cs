using System;
using System.Collections.Generic;
using System.Linq;
using API.DTOs;
using API.DTOs.ProductDTOs;
using API.DTOs.UserDTOs;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using AutoMapper;

namespace API.Helpers
{
    public class AutoMapperProfiles : Profile
    {
        public AutoMapperProfiles()
        {
            CreateMap<AppUser, MemberDTO>();
            CreateMap<RegisterDTO, AppUser>();
            CreateMap<ProductSKU, ProductSKUWithAddressDTO>()
                .ForMember(dest => dest.Photos, opt => opt.MapFrom(src => src.ProductPhotos));;
            CreateMap<CartItem, CartItemDto>()
                .ForMember(dest => dest.ProductSKUWithAddressDTO, opt => opt.MapFrom(src => src.Sku ));
            
            CreateMap<DeliveryAddress, DeliveryAddressDto>();
            CreateMap<DeliveryAddressDto, DeliveryAddress>();
            CreateMap<UserWithDeliveryAddressesDto, AppUser>()
                .ForMember(dest => dest.ModifiedAt, opt => opt.MapFrom(src => DateTime.UtcNow));
            CreateMap<AppUser, UserWithDeliveryAddressesDto>()
                .ForMember(dest => dest.DeliveryAddresses, opt => opt.MapFrom(src => src.DeliveryAddresses));
            CreateMap<Product, ProductDTO>()
                .ForMember(dest => dest.SKUs, opt => opt.MapFrom(src => src.ProductSKUs))
                .ForMember(dest => dest.CategoryId, opt => opt.MapFrom(src => src.ProductCategory.Id))
                .AfterMap((src, dest) =>
                {
                    // Sort SKUs so that isMain = true is at the top
                    dest.SKUs = dest.SKUs.FindAll(s => s.IsDeleted == false).OrderByDescending(s => s.isMain).ToList();

                    foreach (var skudto in dest.SKUs)
                    {
                        var productSKU = src.ProductSKUs.FirstOrDefault(p => p.Type == skudto.Type);
                        if (productSKU != null)
                        {
                            
                            // Sort photos within each SKU so that isMain = true is at the top
                            skudto.Photos = skudto.Photos.FindAll(p => p.IsDeleted == false).OrderByDescending(p => p.isMain).ToList();
                            foreach (var photo in skudto.Photos)
                            {
                                var uri = new Uri(photo.Url);
                                var segments = uri.Segments;
                                var name = string.Join("", segments.Skip(9)); // Adjust the index based on your URL structure
                                photo.Name = name;
                            }
                        }
                    }
                });
            CreateMap<ProductDTOFromFE, Product>()
                .ForMember(dest => dest.ProductSKUs, opt => opt.MapFrom(src => src.SKUs));
            CreateMap<ProductCategoryDTO, ProductCategory>();
            CreateMap<ProductCategory, ProductCategoryDTO>();
            CreateMap<ProductSKUDTO, ProductSKU>();
            CreateMap<ProductSKU, ProductSKUDTO>()
                .ForMember(dest => dest.Photos, opt => opt.MapFrom(src => src.ProductPhotos));
            CreateMap<ProductPhoto, ProductPhotoDTO>();
            CreateMap<ProductPhotoDTO, ProductPhoto>();

            CreateMap<AppUser, MemberDetailDTO>();

            CreateMap<ReviewShopDTO, ReviewShop>();
            CreateMap<ReviewShop, ReviewShopDTO>();

            CreateMap<FollowShopDTO, FollowShop>();
            CreateMap<FollowShop, FollowShopDTO>();

            CreateMap<Message, MessageDTO>()
                .ForMember(d => d.SenderPhotoUrl, o => o.MapFrom(s => s.Sender.PhotoUrl))
                .ForMember(d => d.RecipientPhotoUrl, o => o.MapFrom(s => s.Recipient.PhotoUrl));

            
                
            
            CreateMap<DateTime, DateTime>().ConvertUsing(d => DateTime.SpecifyKind(d, DateTimeKind.Utc));
            CreateMap<DateTime?, DateTime?>().ConvertUsing(d => d.HasValue ? DateTime.SpecifyKind(d.Value, DateTimeKind.Utc) : null);
        }
    }
}