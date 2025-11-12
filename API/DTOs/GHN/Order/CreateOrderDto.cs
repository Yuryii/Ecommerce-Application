using System.Collections.Generic;
using API.DTOs.Order;


namespace API.DTOs.GHN.Order;

public class CreateOrderDto
{
    public int Payment_type_id { get; set; }
    public string Note { get; set; }
    public string Required_note { get; set; }
    public string From_name { get; set; }
    public string From_phone { get; set; }
    public string From_address { get; set; }
    public string From_ward_name { get; set; }
    public string From_district_name { get; set; }
    public string From_province_name { get; set; }
    public string To_name { get; set; }
    public string To_phone { get; set; }
    public string To_address { get; set; }
    public string To_ward_code { get; set; }
    public int To_district_id { get; set; }
    public int Cod_amount { get; set; }
    public string Content { get; set; }
    public int Weight { get; set; }
    public int Length { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public int Service_id { get; set; }
    public int Service_type_id { get; set; }
    public string Coupon { get; set; }
    public List<ItemDto> Items { get; set; }
    public List<int> Pick_shift { get; set; }
}