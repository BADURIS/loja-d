using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using LojaD.Domain.Entities;

namespace LojaD.Domain.Repositories
{
    public interface IProductRepository : IGenericRepository<Product>
    {
        Task<IEnumerable<Product>> GetFilteredProductsAsync(
            string? categorySlug,
            decimal? minPrice,
            decimal? maxPrice,
            string? size,
            string? color,
            string? sortBy);
        
        Task<IEnumerable<Product>> GetBestSellersAsync(int limit);
        Task<IEnumerable<Product>> GetNewArrivalsAsync(int limit);
        Task<IEnumerable<Product>> GetRelatedProductsAsync(Guid categoryId, Guid currentProductId, int limit);
        Task<IEnumerable<Category>> GetCategoriesWithProductsAsync();
        Task<Product?> GetProductWithDetailsAsync(Guid id);
    }
}
