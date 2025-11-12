using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities.EntitiesProduct;

namespace API.DTOs.ProductDTOs
{
    public class ProductSeedDTO
    {
        public string ProductName { get; set; }
        public string ProductDescription { get; set; }
        public int AppUserId { get; set; }
        public string CategoryName { get; set; }
        public string SuggestiveAddressName { get; set; }
        public List<ProductSKUDTO> ProductSKUs { get; set; }
    }
}