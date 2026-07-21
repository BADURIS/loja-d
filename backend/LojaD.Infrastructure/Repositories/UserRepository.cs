using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;
using LojaD.Infrastructure.Data;

namespace LojaD.Infrastructure.Repositories
{
    public class UserRepository : GenericRepository<User>, IUserRepository
    {
        public UserRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users
                .Include(u => u.LoyaltyProgram)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<User?> GetByRefreshTokenAsync(string refreshToken)
        {
            return await _context.Users
                .Include(u => u.LoyaltyProgram)
                .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken);
        }
    }
}
