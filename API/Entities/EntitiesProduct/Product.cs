using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Threading.Tasks;
using API.Entities.EntitiesUser;

namespace API.Entities.EntitiesProduct
{
    public class Product
    {
        public string Id { get; set; }
        public string ProductName { get; set; }
        public string ProductDescription { get; set; }
        public DateTime CreatedAt { get; set; }
        public int CreatedBy { get; set; }
        public DateTime ModifiedAt { get; set; }
        public int ModifiedBy { get; set; }
        public DateTime DeletedAt { get; set; }
        public int DeletedBy { get; set; }
        public bool IsDeleted { get; set; } = false;

        //Relationships

        //AppUser
        public int AppUserId { get; set; }
        public AppUser AppUser { get; set; }

        //In Entities Product
        public ProductCategory ProductCategory { get; set; }
        public string CategoryId { get; set; }
        public List<ProductSKU> ProductSKUs { get; set; } = new();

        //Delivery Address
        
        public DeliveryAddress DeliveryAddress { get; set; }
        public Guid DeliveryAddressId { get; set; }
    }
}