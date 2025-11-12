using System.Collections.Generic;
using API.DTOs.GHN.Order;

namespace API.DTOs.VnPay;

public class CheckOutDto
{
    public List<OrderItemDto> OrderItems { get; set; }
    public string Description { get; set; }
}