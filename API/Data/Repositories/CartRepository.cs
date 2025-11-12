using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using API.Entities.EntitiesProduct;
using API.Entities.EntitiesUser;
using API.Interfaces;
using AutoMapper;
using Microsoft.EntityFrameworkCore;

namespace API.Data.Repositories;

public class CartRepository : ICartRepository
{
    private readonly DataContext _context;
    private readonly IMapper _mapper;

    public CartRepository(DataContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<AppUser> GetUserWithCartItems(int userId)
    {
        return await _context.Users
            .Include(u => u.CartItems)
            .ThenInclude(ci => ci.Sku)
            .ThenInclude(sku => sku.ProductPhotos.Where(p => p.isMain))
            .FirstOrDefaultAsync(u => u.Id == userId);
    }
}