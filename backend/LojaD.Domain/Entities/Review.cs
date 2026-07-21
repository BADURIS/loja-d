using System;

namespace LojaD.Domain.Entities
{
    public class Review : BaseEntity
    {
        public Guid ProductId { get; set; }
        public Product? Product { get; set; }

        public Guid UserId { get; set; }
        public User? User { get; set; }

        public string UserName { get; set; } = string.Empty;
        public int Rating { get; set; } // 1 a 5
        public string Comment { get; set; } = string.Empty;
        public string? MediaUrl { get; set; } // URL de foto ou vídeo da avaliação
    }
}
