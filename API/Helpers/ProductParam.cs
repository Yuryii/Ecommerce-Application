using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace API.Helpers
{
    public class ProductParam : PaginationParams
    {

        public string CategoryId { get; set; }
        public string Province {get; set;}
        public decimal MinPrice { get; set; }
        public decimal MaxPrice { get; set; }
        public string SearchResult { get; set; }
        public int UserId { get; set; }

        public string OrderBy { get; set; } = "lastCreated";
        

    }
}