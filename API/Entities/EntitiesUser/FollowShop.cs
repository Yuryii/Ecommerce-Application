using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace API.Entities.EntitiesUser
{
    public class FollowShop
    {
        public AppUser User {get; set;}
        public int UserId {get; set;}
        public AppUser Shop {get; set;}
        public int ShopId {get; set;}
    }
}