using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using LojaD.Domain.Entities;

namespace LojaD.Domain.Repositories
{
    public interface IOrderRepository : IGenericRepository<Order>
    {
        Task<IEnumerable<Order>> GetOrdersByUserIdAsync(Guid userId);
        Task<Order?> GetOrderWithDetailsAsync(Guid id);
    }
}
