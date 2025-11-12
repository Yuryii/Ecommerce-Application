namespace API.DTOs.Order;

public class OrderItemResponse
{
    public string Name { get; set; }
    public int Quantity { get; set; }
    public int Length { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public int Weight { get; set; }
    public Category Category { get; set; }
}

public class Category
{
    public string Level1 { get; set; }
    public string Level2 { get; set; }
    public string Level3 { get; set; }
}