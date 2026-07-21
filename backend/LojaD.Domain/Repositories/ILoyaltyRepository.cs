using System;
using System.Threading.Tasks;
using LojaD.Domain.Entities;

namespace LojaD.Domain.Repositories
{
    public interface ILoyaltyRepository : IGenericRepository<LoyaltyProgram>
    {
        Task<LoyaltyProgram?> GetByUserIdAsync(Guid userId);
    }
}
