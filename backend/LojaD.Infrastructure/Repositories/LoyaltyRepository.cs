using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;
using LojaD.Infrastructure.Data;

namespace LojaD.Infrastructure.Repositories
{
    public class LoyaltyRepository : GenericRepository<LoyaltyProgram>, ILoyaltyRepository
    {
        public LoyaltyRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<LoyaltyProgram?> GetByUserIdAsync(Guid userId)
        {
            return await _context.LoyaltyPrograms
                .FirstOrDefaultAsync(l => l.UserId == userId);
        }
    }
}
