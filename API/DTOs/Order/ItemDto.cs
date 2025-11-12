using System.Collections.Generic;

namespace API.DTOs.Order;

public class ItemDto
{
    public string Name { get; set; }
    public int Quantity { get; set; }
    public int Length { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public int Weight { get; set; }
    public OrderCategory Category { get; set; }
}

public class OrderCategory
{
    public string Level1 { get; set; } // skuId|type
    public string Level2 { get; set; }// photoUrl
    public string Level3 { get; set; } // price
}