namespace API.DTOs.ProductDTOs;

public class CartItemDto
{
    public int Quantity { get; set; }
    public string ProductName { get; set; }
    public ProductSKUWithAddressDTO ProductSKUWithAddressDTO { get; set; }
}