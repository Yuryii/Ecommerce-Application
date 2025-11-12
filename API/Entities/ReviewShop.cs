using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities.EntitiesUser;

namespace API.Entities
{
    public class ReviewShop
    {
        public Guid Id {get; set;} = Guid.NewGuid();
        public int BuyerId {get; set;}
        public int ShopId {get; set;}

        public int Rating {get; set;}
        public string ReviewDescription {get; set;}

        public DateTime CreatedAt {get; set;} = DateTime.UtcNow.AddHours(7);
        public int CreatedBy {get; set;}
        public DateTime ModifiedAt {get; set;}
        public int ModifiedBy {get; set;}
        public bool isModified {get; set;} =false;

        //Relationship
        public AppUser Buyer {get; set;}
    }
}