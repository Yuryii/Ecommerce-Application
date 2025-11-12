using System;
using API.Entities.EntitiesUser;

namespace API.Entities.EntitiesProduct;

public class CartItem
{
    public int Quantity { get; set; }

    public int AppUserId { get; set; }
    public AppUser AppUser { get; set; }

    public string SkuId { get; set; }
    public ProductSKU Sku { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime ModifiledAt { get; set; } = DateTime.UtcNow;
}