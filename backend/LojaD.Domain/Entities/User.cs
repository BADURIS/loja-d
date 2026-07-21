using System;

namespace LojaD.Domain.Entities
{
    public class User : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "Customer"; // Customer, Admin
        
        // Tokens de Autenticação Seguros
        public string? RefreshToken { get; set; }
        public DateTime? RefreshTokenExpiryTime { get; set; }

        // Dados de Endereço (Simplificados para o MVP)
        public string? Street { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }
        public string? ZipCode { get; set; }

        // Relacionamentos
        public LoyaltyProgram? LoyaltyProgram { get; set; }
    }
}
