using System;
using System.Collections.Generic;
using API.EntitiesOrder;

namespace EntitiesOrder;

public class Payment
{
    public long PaymentId { get; set; }
    public long TransactionId { get; set; }
    public DateTime TimeStamp { get; set; }
    public string PaymentMethod { get; set; }
    public string BankCode { get; set; }

    public ICollection<Order> Orders { get; set; } = new List<Order>();
}