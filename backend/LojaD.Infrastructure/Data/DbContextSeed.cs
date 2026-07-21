using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using LojaD.Domain.Entities;
using LojaD.Domain.Enums;

namespace LojaD.Infrastructure.Data
{
    public static class DbContextSeed
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            // Executa migrations se necessário
            if (context.Database.GetPendingMigrations().Any())
            {
                await context.Database.MigrateAsync();
            }

            // Seed de Categorias
            if (!await context.Categories.AnyAsync())
            {
                var categories = new List<Category>
                {
                    new Category { Name = "Vestidos", Slug = "vestidos", ImageUrl = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Conjuntos", Slug = "conjuntos", ImageUrl = "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Blusas", Slug = "blusas", ImageUrl = "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Calças", Slug = "calcas", ImageUrl = "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Jeans", Slug = "jeans", ImageUrl = "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Plus Size", Slug = "plus-size", ImageUrl = "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Moda Praia", Slug = "moda-praia", ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80" },
                    new Category { Name = "Acessórios", Slug = "acessorios", ImageUrl = "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop&q=80" }
                };

                await context.Categories.AddRangeAsync(categories);
                await context.SaveChangesAsync();
            }

            // Seed de Usuários
            if (!await context.Users.AnyAsync())
            {
                var adminUser = new User
                {
                    Name = "Aura Admin",
                    Email = "admin@aurahautecouture.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminSecure2026!"),
                    Role = "Admin",
                    Street = "Avenida Paulista, 1000",
                    City = "São Paulo",
                    State = "SP",
                    ZipCode = "01310-100"
                };

                var customerUser = new User
                {
                    Name = "Helena Souza",
                    Email = "helena@exemplo.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("CustomerSecure2026!"),
                    Role = "Customer",
                    Street = "Alameda Lorena, 450",
                    City = "São Paulo",
                    State = "SP",
                    ZipCode = "01424-001"
                };

                await context.Users.AddRangeAsync(adminUser, customerUser);
                await context.SaveChangesAsync();

                // Associa um programa de fidelidade inicial para o cliente Helena
                var loyalty = new LoyaltyProgram
                {
                    UserId = customerUser.Id,
                    Points = 250, // Helena já começa como Prata
                    Tier = LoyaltyTier.Prata,
                    CashbackBalance = 50.00m
                };

                await context.LoyaltyPrograms.AddAsync(loyalty);
                await context.SaveChangesAsync();
            }

            // Seed de Produtos
            if (!await context.Products.AnyAsync())
            {
                var vestidosCat = await context.Categories.FirstAsync(c => c.Slug == "vestidos");
                var conjuntosCat = await context.Categories.FirstAsync(c => c.Slug == "conjuntos");
                var blusasCat = await context.Categories.FirstAsync(c => c.Slug == "blusas");
                var calcasCat = await context.Categories.FirstAsync(c => c.Slug == "calcas");
                var acessoriosCat = await context.Categories.FirstAsync(c => c.Slug == "acessorios");

                var products = new List<Product>
                {
                    // Vestidos
                    new Product
                    {
                        CategoryId = vestidosCat.Id,
                        Name = "Vestido Midi de Seda Aurora",
                        Description = "Confeccionado em seda pura italiana, este vestido midi possui um caimento fluido, decote em V sutil e amarração elegante na cintura. Uma peça clássica e atemporal que traduz a sofisticação da alta costura.",
                        Price = 1890.00m,
                        PromotionalPrice = 1690.00m,
                        SKU = "VES-MID-001",
                        Stock = 15,
                        ImageUrl = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80",
                        HoverImageUrl = "https://images.unsplash.com/photo-1612336307429-8a898d10e223?w=800&auto=format&fit=crop&q=80",
                        IsNew = true,
                        IsBestSeller = true,
                        IsExclusive = true,
                        Sizes = "36,38,40,42",
                        Colors = "Champanhe,Preto Absoluto,Verde Oliva"
                    },
                    new Product
                    {
                        CategoryId = vestidosCat.Id,
                        Name = "Vestido Longo Plissado Éden",
                        Description = "Vestido longo com drapeado feito à mão no busto e saia plissada em crepe de seda. Costas abertas com tiras delicadas cruzadas. Ideal para eventos noturnos de gala.",
                        Price = 2450.00m,
                        SKU = "VES-LON-002",
                        Stock = 8,
                        ImageUrl = "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&auto=format&fit=crop&q=80",
                        HoverImageUrl = "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80",
                        IsNew = false,
                        IsBestSeller = false,
                        IsExclusive = true,
                        Sizes = "36,38,40",
                        Colors = "Dourado Imperial,Vermelho Rubi"
                    },

                    // Conjuntos
                    new Product
                    {
                        CategoryId = conjuntosCat.Id,
                        Name = "Conjunto Alfaiataria Tweed Chanel",
                        Description = "Conjunto composto por blazer estruturado cropped e minissaia evasê. Confeccionado em tweed premium com fios metalizados dourados. Acabamento interno em cetim de seda.",
                        Price = 3200.00m,
                        SKU = "CON-TWE-001",
                        Stock = 10,
                        ImageUrl = "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=800&auto=format&fit=crop&q=80",
                        HoverImageUrl = "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=800&auto=format&fit=crop&q=80",
                        IsNew = true,
                        IsBestSeller = true,
                        IsExclusive = false,
                        Sizes = "38,40,42",
                        Colors = "Off-White,Preto Premium"
                    },

                    // Blusas
                    new Product
                    {
                        CategoryId = blusasCat.Id,
                        Name = "Camisa de Seda Pura com Laço",
                        Description = "Camisa sofisticada com gola laço removível e punhos duplos para abotoaduras. Feita 100% de seda georgette translúcida, ideal para compor looks de trabalho elegantes ou eventos casuais chiques.",
                        Price = 980.00m,
                        PromotionalPrice = 850.00m,
                        SKU = "BLU-CAM-001",
                        Stock = 20,
                        ImageUrl = "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=800&auto=format&fit=crop&q=80",
                        HoverImageUrl = "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800&auto=format&fit=crop&q=80",
                        IsNew = false,
                        IsBestSeller = true,
                        IsExclusive = false,
                        Sizes = "PP,P,M,G,GG",
                        Colors = "Off-White,Rosé Quartzo,Preto"
                    },

                    // Calças
                    new Product
                    {
                        CategoryId = calcasCat.Id,
                        Name = "Calça Pantalona Alfaiataria Lã Leve",
                        Description = "Calça pantalona de cintura alta com pregas frontais e caimento impecável. Tecido premium de lã fria super 120, perfeita para todas as estações do ano.",
                        Price = 1250.00m,
                        SKU = "CAL-PAN-001",
                        Stock = 12,
                        ImageUrl = "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format&fit=crop&q=80",
                        HoverImageUrl = "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&auto=format&fit=crop&q=80",
                        IsNew = true,
                        IsBestSeller = false,
                        IsExclusive = false,
                        Sizes = "36,38,40,42,44",
                        Colors = "Bege Luxo,Preto Premium,Cinza Mescla"
                    },

                    // Acessórios
                    new Product
                    {
                        CategoryId = acessoriosCat.Id,
                        Name = "Bolsa de Couro Estruturada Aura",
                        Description = "Bolsa tote de couro de novilho legítimo com ferragens banhadas a ouro 18k. Compartimentos internos forrados em camurça vermelha. Alça transversal ajustável inclusa.",
                        Price = 2800.00m,
                        SKU = "ACE-BOL-001",
                        Stock = 5,
                        ImageUrl = "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format&fit=crop&q=80",
                        HoverImageUrl = "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80",
                        IsNew = false,
                        IsBestSeller = true,
                        IsExclusive = true,
                        Sizes = "Único",
                        Colors = "Caramelo,Preto Imperial,Bordô"
                    }
                };

                await context.Products.AddRangeAsync(products);
                await context.SaveChangesAsync();

                // Adiciona algumas avaliações iniciais
                var productList = await context.Products.ToListAsync();
                var customer = await context.Users.FirstAsync(u => u.Role == "Customer");

                var reviews = new List<Review>
                {
                    new Review
                    {
                        ProductId = productList[0].Id,
                        UserId = customer.Id,
                        UserName = customer.Name,
                        Rating = 5,
                        Comment = "A seda é divina, caimento perfeito e muito elegante. Vale cada centavo!",
                        MediaUrl = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=150&auto=format&fit=crop&q=80"
                    },
                    new Review
                    {
                        ProductId = productList[0].Id,
                        UserId = Guid.NewGuid(), // usuário anônimo / fictício
                        UserName = "Mariana Alencar",
                        Rating = 4,
                        Comment = "Lindo demais, porém o tamanho 38 ficou um pouco justo na cintura. Recomendo comprar um número acima.",
                    },
                    new Review
                    {
                        ProductId = productList[3].Id,
                        UserId = customer.Id,
                        UserName = customer.Name,
                        Rating = 5,
                        Comment = "Camisa impecável. A gola laço dá um toque super sofisticado e clássico.",
                    }
                };

                await context.Reviews.AddRangeAsync(reviews);
                await context.SaveChangesAsync();
            }
        }
    }
}
