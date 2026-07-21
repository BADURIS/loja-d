using Microsoft.EntityFrameworkCore;
using LojaD.Domain.Entities;

namespace LojaD.Infrastructure.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Product> Products => Set<Product>();
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<User> Users => Set<User>();
        public DbSet<Order> Orders => Set<Order>();
        public DbSet<OrderItem> OrderItems => Set<OrderItem>();
        public DbSet<Review> Reviews => Set<Review>();
        public DbSet<LoyaltyProgram> LoyaltyPrograms => Set<LoyaltyProgram>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Mapeamento de Categoria
            modelBuilder.Entity<Category>(entity =>
            {
                entity.HasKey(c => c.Id);
                entity.Property(c => c.Name).IsRequired().HasMaxLength(100);
                entity.Property(c => c.Slug).IsRequired().HasMaxLength(100);
                entity.HasIndex(c => c.Slug).IsUnique();
            });

            // Mapeamento de Produto
            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasKey(p => p.Id);
                entity.Property(p => p.Name).IsRequired().HasMaxLength(150);
                entity.Property(p => p.Description).HasMaxLength(2000);
                entity.Property(p => p.Price).HasPrecision(18, 2);
                entity.Property(p => p.PromotionalPrice).HasPrecision(18, 2);
                entity.Property(p => p.SKU).IsRequired().HasMaxLength(50);
                entity.HasIndex(p => p.SKU).IsUnique();
                entity.Property(p => p.Sizes).HasMaxLength(500);
                entity.Property(p => p.Colors).HasMaxLength(500);

                entity.HasOne(p => p.Category)
                    .WithMany(c => c.Products)
                    .HasForeignKey(p => p.CategoryId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Mapeamento de Usuário
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.Property(u => u.Name).IsRequired().HasMaxLength(150);
                entity.Property(u => u.Email).IsRequired().HasMaxLength(150);
                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.PasswordHash).IsRequired();
                entity.Property(u => u.Role).HasMaxLength(50);
                entity.Property(u => u.Street).HasMaxLength(200);
                entity.Property(u => u.City).HasMaxLength(100);
                entity.Property(u => u.State).HasMaxLength(50);
                entity.Property(u => u.ZipCode).HasMaxLength(20);
            });

            // Mapeamento de LoyaltyProgram
            modelBuilder.Entity<LoyaltyProgram>(entity =>
            {
                entity.HasKey(l => l.Id);
                entity.Property(l => l.CashbackBalance).HasPrecision(18, 2);
                entity.Property(l => l.Tier).HasConversion<string>();

                entity.HasOne(l => l.User)
                    .WithOne(u => u.LoyaltyProgram)
                    .HasForeignKey<LoyaltyProgram>(l => l.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Mapeamento de Order
            modelBuilder.Entity<Order>(entity =>
            {
                entity.HasKey(o => o.Id);
                entity.Property(o => o.TotalAmount).HasPrecision(18, 2);
                entity.Property(o => o.ShippingFee).HasPrecision(18, 2);
                entity.Property(o => o.DiscountAmount).HasPrecision(18, 2);
                entity.Property(o => o.PaymentMethod).HasMaxLength(50);
                entity.Property(o => o.Status).HasConversion<string>();
                
                entity.Property(o => o.ShippingStreet).IsRequired().HasMaxLength(200);
                entity.Property(o => o.ShippingCity).IsRequired().HasMaxLength(100);
                entity.Property(o => o.ShippingState).IsRequired().HasMaxLength(50);
                entity.Property(o => o.ShippingZipCode).IsRequired().HasMaxLength(20);
                entity.Property(o => o.CouponCode).HasMaxLength(50);

                entity.HasOne(o => o.User)
                    .WithMany()
                    .HasForeignKey(o => o.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Mapeamento de OrderItem
            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.HasKey(oi => oi.Id);
                entity.Property(oi => oi.Price).HasPrecision(18, 2);

                entity.HasOne(oi => oi.Order)
                    .WithMany(o => o.Items)
                    .HasForeignKey(oi => oi.OrderId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(oi => oi.Product)
                    .WithMany()
                    .HasForeignKey(oi => oi.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Mapeamento de Review
            modelBuilder.Entity<Review>(entity =>
            {
                entity.HasKey(r => r.Id);
                entity.Property(r => r.UserName).IsRequired().HasMaxLength(100);
                entity.Property(r => r.Comment).HasMaxLength(1000);
                entity.Property(r => r.MediaUrl).HasMaxLength(500);

                entity.HasOne(r => r.Product)
                    .WithMany(p => p.Reviews)
                    .HasForeignKey(r => r.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(r => r.User)
                    .WithMany()
                    .HasForeignKey(r => r.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            foreach (var entry in ChangeTracker.Entries<BaseEntity>())
            {
                if (entry.State == EntityState.Added)
                {
                    entry.Entity.CreatedAt = DateTime.UtcNow;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Entity.UpdatedAt = DateTime.UtcNow;
                }
            }

            return base.SaveChangesAsync(cancellationToken);
        }
    }
}
