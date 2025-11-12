using System;
using System.ComponentModel.DataAnnotations;
using API.Entities.EntitiesUser;

namespace API.Entities;

public class DeliveryAddress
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
    [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow; 
    public DateTime ModifiedAt { get; set; }
    public int AppUserId { get; set; }
    public AppUser AppUser { get; set; }
}