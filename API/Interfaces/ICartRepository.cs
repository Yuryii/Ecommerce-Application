using System.Collections.Generic;
using System.Threading.Tasks;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;

namespace API.Interfaces;

public interface ICartRepository
{
    Task<AppUser> GetUserWithCartItems(int id);
}