using System;
using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class DeliveryAddressDto
{
    public Guid Id { get; set; }
    public string SuggestiveName { get; set; }
    [Required] public string FullName { get; set; }
    [Required] public string ProvinceName { get; set; }
    [Required] public string ProvinceCode { get; set; }
    [Required] public int ProvinceId { get; set; }
    [Required] public string DistrictName { get; set; }
    [Required] public int DistrictId { get; set; }
    [Required] public string DistrictCode { get; set; }
    [Required] public string WardName { get; set; }
    [Required] public string WardCode { get; set; }
    [Required] public string PhoneNumber { get; set; }
    [Required] public string AddressDescription { get; set; }
    [Required] public bool IsMain { get; set; }
}