using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace API.DTOs.UserDTOs
{
    public class MemberDetailDTO : MemberDetailShortenDTO
    {

        public int ProductCount { get; set; }
        public DateTime CreatedAt { get; set; }

    }

    public class MemberDetailShortenDTO
    {
        public int Id { get; set; }
        public string UserName { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string PhotoUrl { get; set; }
    }

    public class MemberDetailWithLastMessageDTO: MemberDetailShortenDTO
    {
        public string LastMessage {get; set;}
    }
}