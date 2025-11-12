using System;
using System.Collections.Generic;

namespace API.Entities.EntitiesProduct
{
    public class ProductSKU
    {
        public string Id { get; set; }
        public string Type { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal discount { get; set; }
        public bool isMain { get; set; } = false;

        public int Weight {get; set;}
        public int Length {get; set;}
        public int Width {get; set;}
        public int Height {get; set;}

        public bool isBuyerPay {get; set;} = false; //False là người bán trả, true là người mua trả

        public DateTime CreatedAt { get; set; }
        public int CreatedBy { get; set; }
        public DateTime ModifiedAt { get; set; }
        public int ModifiedBy { get; set; }
        public DateTime DeletedAt { get; set; }
        public int DeletedBy { get; set; }
        public bool IsDeleted { get; set; } = false;

        //Relationships
        public string ProductId { get; set; }
        public Product Product { get; set; }

        public List<ProductPhoto> ProductPhotos { get; set; } = new();
        
        public ICollection<CartItem> CartItems { get; set; }
        
    }
}