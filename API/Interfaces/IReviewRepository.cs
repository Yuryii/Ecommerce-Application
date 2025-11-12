using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities;

namespace API.Interfaces
{
    public interface IReviewRepository
    {
        Task<List<ReviewShop>> GetReviewShopsByUserId(int userId);
        Task<List<ReviewShop>> GetReviewShops(int shopId);
        Task<bool> Update(ReviewShop review);
        Task<ReviewShop> FindReviewShop(int shopId, int BuyerId);
    }
}