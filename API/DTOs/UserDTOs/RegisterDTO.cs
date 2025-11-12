using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace API.DTOs.UserDTOs
{
    public class RegisterDTO
    {
        [Required] public string UserName { get; set; }
        [Required]
        [RegularExpression(@"^(?=.*[A-Z])(?=.*\W).{8,}$")]
        public string Password { get; set; }
        [Required] public string FirstName { get; set; }
        [Required] public string LastName { get; set; }
        [Required] public string Gender { get; set; }
        [Required] public DateOnly DateOfBirth { get; set; }
    }
}