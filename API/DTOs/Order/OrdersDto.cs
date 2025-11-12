using System.Collections.Generic;

namespace API.DTOs.Order;

public class OrdersDto
{
    public string GhnCode { get; set; }
    public string Status { get; set; }
    public string Note { get; set; }
    public List<OrderItemResponse> OrderItemDtos { get; set; }
}
public class OrderDetailGhnReposonse
{
    public string Status { get; set; }
    public string Note { get; set; }
    public List<OrderItemResponse> Items { get; set; }
}
//---------------

public class OrderDetailDto
{
    public string PaymentMethod { get; set; }
    public string BankCode { get; set; }
    public string GhnCode { get; set; }
    public string Status { get; set; }
    public string Note { get; set; }
    public string Updated_date { get; set; }
    public string To_name { get; set; }
    public string To_phone { get; set; }
    public string To_address { get; set; }
    public int Cod_amount { get; set; }
    public List<OrderItemResponse> Items { get; set; }
    public List<StatusList> Log { get; set; }
}

public class StatusList
{
    public string Status { get; set; }
    public string Updated_date { get; set; }
}
