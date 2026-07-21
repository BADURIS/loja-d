using System;
using System.Collections.Generic;

namespace LojaD.Domain.Entities
{
    public class Product : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal? PromotionalPrice { get; set; }
        public string SKU { get; set; } = string.Empty;
        public int Stock { get; set; }
        public bool IsActive { get; set; } = true;

        // Imagens
        public string ImageUrl { get; set; } = string.Empty;
        public string? HoverImageUrl { get; set; }
        
        // Badges
        public bool IsNew { get; set; }
        public bool IsBestSeller { get; set; }
        public bool IsExclusive { get; set; }
        public bool IsPromo => PromotionalPrice.HasValue && PromotionalPrice.Value < Price;

        // Variações simples para o MVP
        public string Sizes { get; set; } = "P,M,G"; // Tamanhos separados por vírgula
        public string Colors { get; set; } = "Off-White,Bege,Preto"; // Cores separadas por vírgula

        // Relacionamentos
        public Guid CategoryId { get; set; }
        public Category? Category { get; set; }

        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}
