using System.ComponentModel.DataAnnotations;

namespace API.DTOs.GHN.fee;
using System.ComponentModel.DataAnnotations;
using Newtonsoft.Json;

public class ShippingOrderDTO
{
    [Required]
    public int FromDistrictId { get; set; }
    
    [Required]
    public string From_ward_code { get; set; }
    
    [Required]
    public int? Service_Type_Id { get; set; }
    
    [Required]
    public int To_district_id { get; set; }
    
    [Required]
    public string To_ward_code { get; set; }
    
    [Range(1, int.MaxValue, ErrorMessage = "Height must be greater than 0")]
    public int Height { get; set; }
    
    [Range(1, int.MaxValue, ErrorMessage = "Length must be greater than 0")]
    public int Length { get; set; }
    
    [Range(1, int.MaxValue, ErrorMessage = "Weight must be greater than 0")]
    public int Weight { get; set; }
    
    [Range(1, int.MaxValue, ErrorMessage = "Width must be greater than 0")]
    public int Width { get; set; }
    
    [Range(0, int.MaxValue, ErrorMessage = "Insurance value cannot be negative")]
    public int Insurance_value { get; set; }
    
    [Range(0, int.MaxValue, ErrorMessage = "COD failed amount cannot be negative")]
    public int Cod_failed_amount { get; set; }
    
    public string Coupon { get; set; }
}