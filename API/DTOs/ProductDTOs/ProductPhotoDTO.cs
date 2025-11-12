using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace API.DTOs.ProductDTOs
{
    public class ProductPhotoDTO
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string Url { get; set; }
        public bool isMain { get; set; }
        public bool IsDeleted { get; set; }
    }
}