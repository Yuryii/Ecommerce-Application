using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.Entities;
using API.Interfaces;
using AutoMapper;
using Microsoft.EntityFrameworkCore;

namespace API.Data.Repositories
{
    public class ReviewRepository : IReviewRepository
    {
        private readonly DataContext _context;
        private readonly IMapper _mapper;

        public ReviewRepository(DataContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }
        public async Task<List<ReviewShop>> GetReviewShopsByUserId(int userId)
        {
            var user = await _context.Users
                .Include(u => u.ReviewShops)
                .FirstOrDefaultAsync(u => u.Id == userId);

            return user?.ReviewShops.ToList() ?? new List<ReviewShop>();
        }

        public async Task<List<ReviewShop>> GetReviewShops(int shopId)
        {
            var reviewShops = await _context.ReviewShops
                .Where(r => r.ShopId == shopId)
                .ToListAsync();

            return reviewShops;
        }

        public async Task<ReviewShop> FindReviewShop(int shopId, int BuyerId)
        {
            return await _context.ReviewShops.FirstOrDefaultAsync(r => r.BuyerId == BuyerId && r.ShopId == shopId);

        }

        public async Task<bool> Update(ReviewShop review)
        {
            var existingReview = await _context.ReviewShops.FirstOrDefaultAsync(r => r.BuyerId == review.BuyerId && r.ShopId == review.ShopId);
            if (existingReview == null) return false;

            existingReview.ReviewDescription = review.ReviewDescription;
            existingReview.Rating = review.Rating;
            // Không thay đổi BuyerId

            return true;
        }
    }
}