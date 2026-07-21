using System;
using LojaD.Domain.Enums;

namespace LojaD.Domain.Entities
{
    public class LoyaltyProgram : BaseEntity
    {
        public Guid UserId { get; set; }
        public User? User { get; set; }

        public int Points { get; set; }
        public LoyaltyTier Tier { get; set; } = LoyaltyTier.Bronze;
        public decimal CashbackBalance { get; set; }

        public void AddPoints(decimal orderAmount)
        {
            // Regra de pontuação: 1 ponto por cada R$ 10,00 gastos
            int pointsEarned = (int)(orderAmount / 10);
            Points += pointsEarned;

            // Atualiza o nível do cliente
            UpdateTier();

            // Cashback: 5% para Ouro, 10% para Diamante
            if (Tier == LoyaltyTier.Ouro)
            {
                CashbackBalance += orderAmount * 0.05m;
            }
            else if (Tier == LoyaltyTier.Diamante)
            {
                CashbackBalance += orderAmount * 0.10m;
            }
        }

        private void UpdateTier()
        {
            if (Points >= 1000)
            {
                Tier = LoyaltyTier.Diamante;
            }
            else if (Points >= 500)
            {
                Tier = LoyaltyTier.Ouro;
            }
            else if (Points >= 200)
            {
                Tier = LoyaltyTier.Prata;
            }
            else
            {
                Tier = LoyaltyTier.Bronze;
            }
        }
    }
}
