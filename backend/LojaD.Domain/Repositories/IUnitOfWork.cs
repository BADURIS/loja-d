using System;
using System.Threading.Tasks;
using LojaD.Domain.Entities;

namespace LojaD.Domain.Repositories
{
    public interface IUnitOfWork : IDisposable
    {
        IUserRepository Users { get; }
        IProductRepository Products { get; }
        IOrderRepository Orders { get; }
        ILoyaltyRepository Loyalties { get; }
        IGenericRepository<Review> Reviews { get; }
        IGenericRepository<Category> Categories { get; }
        Task<int> CompleteAsync();
    }
}
