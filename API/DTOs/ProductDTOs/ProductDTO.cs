using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using API.DTOs.ProductDTOs;
using API.Entities.EntitiesProduct;
using Microsoft.AspNetCore.Http;

namespace API.DTOs
{
    public class ProductDTO
    {
        public string Id { get; set; }
        public string ProductName { get; set; }
        public string CategoryId { get; set; }
        public string ProductDescription { get; set; }
        public Guid DeliveryAddressId { get; set; }
        public bool isDeleted { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ModifiedAt { get; set; }
        public List<ProductSKUDTO> SKUs { get; set; }
    }
}