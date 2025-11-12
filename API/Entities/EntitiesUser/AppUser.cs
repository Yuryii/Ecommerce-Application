using System;
using System.Collections.Generic;
using API.Entities.EntitiesProduct;
using API.EntitiesOrder;
using Microsoft.AspNetCore.Identity;

namespace API.Entities.EntitiesUser
{
    public class AppUser : IdentityUser<int>
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Gender { get; set; }
        public DateOnly DateOfBirth { get; set; }
        public string Introduction { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime ModifiedAt { get; set; }

        //Photo
        public string PhotoUrl { get; set; }
        public string PublicId { get; set; }

        //Relationships
        //Roles
        public ICollection<AppUserRole> UserRoles { get; set; }
        
        public ICollection<DeliveryAddress> DeliveryAddresses { get; set; }

        //Products
        public List<Product> Products { get; set; }
        
        public ICollection<CartItem> CartItems { get; set; }

        //Review
        public List<ReviewShop> ReviewShops {get; set;}

        //Follow
        public List<FollowShop> FollowedShops {get; set;}
        public List<FollowShop> FollowedbyUsers {get; set;}

        //Message
        public List<Message> MessageSent {get; set;}
        public List<Message> MessageReceived {get; set;}

        public List<Order> Orders { get; set; }
        
    }
}