using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace API.DTOs
{
    public class FollowShopDTO
    {
        public int UserId {get; set;}
        public int ShopId {get; set;}
    }
    public class FollowShopWithCountDTO
    {
        public int Followers {get; set;}
        public int ShopFollowers {get; set;}
    }
}