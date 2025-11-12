using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.DTOs;
using API.DTOs.UserDTOs;
using API.Entities;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.Helpers;
using API.Interfaces;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;

namespace API.Data.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly DataContext _context;
        private readonly IMapper _mapper;

        public UserRepository(DataContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }
        public async Task<MemberDTO> GetMemberAsync(string username)
        {
            return await _context.Users
                .Where(x => x.UserName == username)
                .ProjectTo<MemberDTO>(_mapper.ConfigurationProvider)
                .SingleOrDefaultAsync();
        }

        public async Task<PageList<MemberDTO>> GetMembersAsync(UserParam userParam)
        {
            var query = _context.Users.AsQueryable();

            return await PageList<MemberDTO>.CreateAsync(
                query.AsNoTracking().ProjectTo<MemberDTO>(_mapper.ConfigurationProvider), userParam.PageNumber, userParam.PageSize);
        }

        public async Task<AppUser> GetUserByIdAsync(int id)
        {
            return await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task<AppUser> GetUserByUserNameAsync(string username)
        {
            return await _context.Users
            .SingleOrDefaultAsync(x => x.UserName.ToLower() == username.ToLower());
        }

        public async Task<IEnumerable<AppUser>> GetUsersAsync()
        {
            return await _context.Users.ToListAsync();
        }

        public void Update(AppUser user)
        {
            _context.Entry(user).State = EntityState.Modified;
        }
        
        public async Task<AppUser> GetUserDeliveryAddressesAsync(string userName)
        {
            return await _context.Users
                .Include(u => u.DeliveryAddresses)
                .FirstOrDefaultAsync(u => u.UserName == userName);
        }
        
        public async Task<AppUser> GetUserMainDeliveryAddressAsync(string userName)
        {
            return await _context.Users
                .Include(u => u.DeliveryAddresses.Where(d => d.IsMain == true))
                .FirstOrDefaultAsync(u => u.UserName == userName);
        }

        public async Task<AppUser> GetUserMainDeliveryAddressByIdAsync(int userId)
        {
            return await _context.Users
                .Include(u => u.DeliveryAddresses.Where(d => d.IsMain == true))
                .FirstOrDefaultAsync(u => u.Id == userId);
        }


        public bool RemoveDeliveryAddressById(string userName, Guid deliveryAddressId)
        {
            var user = _context.Users
                .Include(u => u.DeliveryAddresses)
                .FirstOrDefault(u => u.UserName == userName);

            if (user == null) return false;

            var deliveryAddress = user.DeliveryAddresses.FirstOrDefault(a => a.Id == deliveryAddressId);

            if (deliveryAddress == null) return false;

            user.DeliveryAddresses.Remove(deliveryAddress);
            return true;
        }

        public string GetUserIdByUsername(string userName)
        {
            var user = _context.Users.FirstOrDefault(u => u.UserName == userName);
            return user.Id.ToString();
        }

        public async Task<List<CartItem>> GetCartItems()
        {
            return  await _context.CartItems.ToListAsync();
        }

        public async Task<AppUser> GetUserBySkuId(string skuId)
        {
                return await _context.Users
                    .FirstOrDefaultAsync(u => u.Products
                        .Any(p => p.ProductSKUs.Any(s => s.Id == skuId)));
        }
    }
}






