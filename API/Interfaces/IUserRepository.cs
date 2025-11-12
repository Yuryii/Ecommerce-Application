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
namespace API.Interfaces
{
    public interface IUserRepository
    {
        void Update(AppUser user);
        Task<IEnumerable<AppUser>> GetUsersAsync();
        Task<AppUser> GetUserByIdAsync(int id);
        Task<AppUser> GetUserByUserNameAsync(string username);

        Task<PageList<MemberDTO>> GetMembersAsync(UserParam userParam);
        Task<MemberDTO> GetMemberAsync(string username);
        Task<AppUser> GetUserDeliveryAddressesAsync(string userName);
        Task<AppUser> GetUserMainDeliveryAddressAsync(string userName);
        Task<AppUser> GetUserMainDeliveryAddressByIdAsync(int userId);
        bool RemoveDeliveryAddressById(string userName, Guid deliveryAddressId);
        string GetUserIdByUsername(string userName);
        Task<List<CartItem>> GetCartItems();
        Task<AppUser> GetUserBySkuId(string skuId);
    }
}