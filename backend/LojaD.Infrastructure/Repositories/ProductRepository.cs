using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;
using LojaD.Infrastructure.Data;

namespace LojaD.Infrastructure.Repositories
{
    public class ProductRepository : GenericRepository<Product>, IProductRepository
    {
        public ProductRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Product>> GetFilteredProductsAsync(
            string? categorySlug,
            decimal? minPrice,
            decimal? maxPrice,
            string? size,
            string? color,
            string? sortBy)
        {
            var query = _context.Products
                .Include(p => p.Category)
                .AsQueryable();

            if (!string.IsNullOrEmpty(categorySlug))
            {
                query = query.Where(p => p.Category != null && p.Category.Slug == categorySlug.ToLower());
            }

            if (minPrice.HasValue)
            {
                query = query.Where(p => (p.PromotionalPrice ?? p.Price) >= minPrice.Value);
            }

            if (maxPrice.HasValue)
            {
                query = query.Where(p => (p.PromotionalPrice ?? p.Price) <= maxPrice.Value);
            }

            if (!string.IsNullOrEmpty(size))
            {
                // Busca tamanho (ex: P, M, G)
                query = query.Where(p => p.Sizes.Contains(size));
            }

            if (!string.IsNullOrEmpty(color))
            {
                query = query.Where(p => p.Colors.Contains(color));
            }

            // Ordenação
            query = sortBy?.ToLower() switch
            {
                "price-asc" => query.OrderBy(p => p.PromotionalPrice ?? p.Price),
                "price-desc" => query.OrderByDescending(p => p.PromotionalPrice ?? p.Price),
                "newest" => query.OrderByDescending(p => p.CreatedAt),
                "best-seller" => query.OrderByDescending(p => p.IsBestSeller),
                _ => query.OrderByDescending(p => p.CreatedAt) // Padrão mais recente
            };

            return await query.ToListAsync();
        }

        public async Task<IEnumerable<Product>> GetBestSellersAsync(int limit)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Where(p => p.IsBestSeller && p.IsActive)
                .OrderByDescending(p => p.CreatedAt)
                .Take(limit)
                .ToListAsync();
        }

        public async Task<IEnumerable<Product>> GetNewArrivalsAsync(int limit)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Where(p => p.IsActive)
                .OrderByDescending(p => p.CreatedAt)
                .Take(limit)
                .ToListAsync();
        }

        public async Task<IEnumerable<Product>> GetRelatedProductsAsync(Guid categoryId, Guid currentProductId, int limit)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Where(p => p.CategoryId == categoryId && p.Id != currentProductId && p.IsActive)
                .Take(limit)
                .ToListAsync();
        }

        public async Task<IEnumerable<Category>> GetCategoriesWithProductsAsync()
        {
            return await _context.Categories
                .Include(c => c.Products)
                .ToListAsync();
        }

        public async Task<Product?> GetProductWithDetailsAsync(Guid id)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Reviews)
                .FirstOrDefaultAsync(p => p.Id == id);
        }
    }
}
