using System;
using System.Collections.Generic;

namespace API.DTOs.UserDTOs;

public class UserWithDeliveryAddressesDto
{
    public int Id { get; set; }
    public string UserName { get; set; }
    public string PhotoUrl { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string Gender { get; set; }
    public DateOnly DateOfBirth { get; set; }
    public string Introduction { get; set; }
    public ICollection<DeliveryAddressDto> DeliveryAddresses { get; set; }
}