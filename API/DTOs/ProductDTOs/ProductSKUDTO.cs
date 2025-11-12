using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API.DTOs.ProductDTOs
{
    public class ProductSKUDTO
    {

        public string Id { get; set; }
        [Required]public string Type { get; set; }
        [Required]public int Quantity { get; set; }
        [Required]public decimal Price { get; set; }
        [Required]public bool isMain { get; set; }
        public bool IsDeleted { get; set; }
        public decimal discount { get; set; }

        [Required] public decimal Weight {get; set;}
        [Required] public decimal Length {get; set;}
        [Required] public decimal Width {get; set;}
        [Required] public decimal Height {get; set;}
        [Required] public bool isBuyerPay {get; set;}

        public List<ProductPhotoDTO> Photos { get; set; }

        [FromForm(Name = "SKUFiles")]
        [JsonIgnore]
        public List<IFormFile> SKUFiles { get; set; } = new ();
        

    }
}