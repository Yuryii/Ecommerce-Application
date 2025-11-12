using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace API.Interfaces
{
    public interface IUnitOfWork
    {
        IUserRepository UserRepository { get; }
        
        IProductRepository ProductRepository { get; }
        
        ICartRepository CartRepository { get; }
        
        IOrderRepository OrderRepository { get; }

        IReviewRepository ReviewRepository {get; }

        IFollowRepository FollowRepository {get;}

        IMessageRepository MessageRepository {get;}

        Task<bool> Complete();
        bool HasChanges();
    }
}