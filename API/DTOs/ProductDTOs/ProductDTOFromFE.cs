using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs.ProductDTOs;
using API.Entities.EntitiesProduct;
using API.Helpers;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.DTOs
{
    public class ProductDTOFromFE
    {
        [Required] [StringLength(90, MinimumLength =10)] public string ProductName { get; set; }
        public string ProductDescription { get; set; }
        [Required] public string CategoryId { get; set; }
        [Required] public Guid DeliveryAddressId { get; set; }

        [FromForm(Name = "SKUs")]
        public List<ProductSKUDTO> SKUs { get; set; }
    }

}