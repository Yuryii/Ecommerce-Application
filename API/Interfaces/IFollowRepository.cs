using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities.EntitiesUser;

namespace API.Interfaces
{
    public interface IFollowRepository
    {
        Task<FollowShop> GetUserLike(int UserId, int ShopId);
        Task<AppUser> GetUserWithFollows(int userId);
        Task<List<FollowShop>> GetListFollows(int shopId);
        Task<List<FollowShop>> GetUserListFollows(int userId);
    }
}