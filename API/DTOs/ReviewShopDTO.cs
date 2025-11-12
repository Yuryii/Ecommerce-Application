using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace API.DTOs
{
    public class ReviewShopDTO
    {
        [Required] public int ShopId { get; set; }
        [Required] public int Rating { get; set; }
        [Required] public string ReviewDescription { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ModifiedAt { get; set; }
        public bool isModified {get; set;}
        [System.Text.Json.Serialization.JsonIgnore(Condition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingDefault)]
        public int BuyerId { get; set; }
        
    }

    public class ReviewShopWithAverageRating : ReviewShopDTO
    {
        public decimal RatingAverage { get; set; }

        // Exclude CreatedAt property
        [System.Text.Json.Serialization.JsonIgnore]
        public new DateTime CreatedAt { get; set; }
        [System.Text.Json.Serialization.JsonIgnore]
        public new DateTime ModifiedAt {get; set;}

        [System.Text.Json.Serialization.JsonIgnore]
        public new bool isModified {get; set;}
    }
}