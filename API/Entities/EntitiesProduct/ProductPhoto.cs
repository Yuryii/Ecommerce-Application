using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Threading.Tasks;

namespace API.Entities.EntitiesProduct
{
    public class ProductPhoto
    {
        public string Id { get; set; }
        public string Url { get; set; }
        public string PublicId { get; set; }
        public bool isMain { get; set; } = false;
        public DateTime CreatedAt { get; set; }
        public int CreatedBy { get; set; }
        public DateTime DeletedAt { get; set; }
        public int DeletedBy { get; set; }
        public bool IsDeleted { get; set; } = false;

        //Relationships
        public string ProductSkuId { get; set; }
        public ProductSKU ProductSku { get; set; }
    }
}