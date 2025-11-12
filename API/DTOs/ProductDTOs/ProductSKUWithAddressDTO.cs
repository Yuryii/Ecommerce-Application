using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;

namespace API.DTOs.ProductDTOs;

public class ProductSKUWithAddressDTO
{
    public string Id { get; set; }
    [Required]public string Type { get; set; }
    [Required]public int Quantity { get; set; }
    [Required]public decimal Price { get; set; }
    [Required]public int Width { get; set; }
    [Required]public int Height { get; set; }
    [Required]public int Length { get; set; }
    [Required]public int Weight { get; set; }
    [Required]public bool IsMain { get; set; }
    [Required]public bool IsBuyerPay { get; set; }
    public bool IsDeleted { get; set; }
    public decimal Discount { get; set; }
    public DeliveryAddressDto DeliveryAddressDto { get; set; }
    public List<ProductPhotoDTO> Photos { get; set; }
    
}