using System;
using API.Entities.EntitiesUser;
using API.Static;
using EntitiesOrder;

namespace API.EntitiesOrder;

public class Order
{
    public Guid Id { get; set; }
    public string Description { get; set; }
    public DateTime? ShippingDate { get; set; }
    public DateTime? GetOrderDate { get; set; }
    public OrderStatus Status { get; set; }
    public string GhnOrderCode { get; set; }
    public DateTime CreatedAt { get; set; }

    public long PaymentId { get; set; } // FK
    public Payment Payment { get; set; } // Navigation

    public int UserId { get; set; }
    public AppUser User { get; set; }
}