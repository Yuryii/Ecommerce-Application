using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities.EntitiesUser;
using API.Interfaces;
using AutoMapper;
using Microsoft.EntityFrameworkCore;

namespace API.Data.Repositories
{
    public class FollowRepository: IFollowRepository
    {
        private readonly DataContext _context;

        public FollowRepository(DataContext context)
        {
            _context = context;
        }

        public async Task<FollowShop> GetUserLike(int UserId, int ShopId)
        {
            return await _context.Follows.FindAsync(UserId, ShopId);
        }
        public async Task<AppUser> GetUserWithFollows(int userId)
        {
            return await _context.Users.Include(x => x.FollowedShops).FirstOrDefaultAsync(x => x.Id == userId);
        }

        public async Task<List<FollowShop>> GetListFollows(int shopId)
        {
            var listfollows = await _context.Follows.Where(f => f.ShopId == shopId).ToListAsync();
            return listfollows;
        }

        public async Task<List<FollowShop>> GetUserListFollows(int userId)
        {
            var listUserfollows = await _context.Follows.Where(f => f.UserId == userId).ToListAsync();
            return listUserfollows;
        }
    }
}