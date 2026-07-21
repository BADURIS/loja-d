using System;
using System.Threading.Tasks;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;
using LojaD.Infrastructure.Data;

namespace LojaD.Infrastructure.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AppDbContext _context;
        private IUserRepository? _users;
        private IProductRepository? _products;
        private IOrderRepository? _orders;
        private ILoyaltyRepository? _loyalties;
        private IGenericRepository<Review>? _reviews;
        private IGenericRepository<Category>? _categories;

        public UnitOfWork(AppDbContext context)
        {
            _context = context;
        }

        public IUserRepository Users => _users ??= new UserRepository(_context);
        public IProductRepository Products => _products ??= new ProductRepository(_context);
        public IOrderRepository Orders => _orders ??= new OrderRepository(_context);
        public ILoyaltyRepository Loyalties => _loyalties ??= new LoyaltyRepository(_context);
        public IGenericRepository<Review> Reviews => _reviews ??= new GenericRepository<Review>(_context);
        public IGenericRepository<Category> Categories => _categories ??= new GenericRepository<Category>(_context);

        public async Task<int> CompleteAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
            GC.SuppressFinalize(this);
        }
    }
}
