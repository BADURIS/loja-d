using Xunit;
using FluentAssertions;
using LojaD.Domain.Entities;
using LojaD.Domain.Enums;

namespace LojaD.Tests
{
    public class LoyaltyProgramTests
    {
        [Fact]
        public void AddPoints_ShouldIncreasePointsCorrectly_BasedOnOrderAmount()
        {
            // Arrange
            var loyalty = new LoyaltyProgram { Points = 0, Tier = LoyaltyTier.Bronze };
            decimal orderAmount = 150.00m;

            // Act
            loyalty.AddPoints(orderAmount);

            // Assert
            // 1 ponto para cada R$ 10,00 gastos -> 150 / 10 = 15 pontos
            loyalty.Points.Should().Be(15);
        }

        [Theory]
        [InlineData(150, LoyaltyTier.Bronze)] // < 200 pontos
        [InlineData(2500, LoyaltyTier.Prata)] // 250 pontos (>= 200 e < 500)
        [InlineData(6000, LoyaltyTier.Ouro)]  // 600 pontos (>= 500 e < 1000)
        [InlineData(12000, LoyaltyTier.Diamante)] // 1200 pontos (>= 1000)
        public void AddPoints_ShouldUpdateTierCorrectly_BasedOnTotalPoints(decimal orderAmount, LoyaltyTier expectedTier)
        {
            // Arrange
            var loyalty = new LoyaltyProgram { Points = 0, Tier = LoyaltyTier.Bronze };

            // Act
            loyalty.AddPoints(orderAmount);

            // Assert
            loyalty.Tier.Should().Be(expectedTier);
        }

        [Fact]
        public void AddPoints_ShouldApply5PercentCashback_WhenTierIsOuro()
        {
            // Arrange
            // Helena já tem 500 pontos (nível Ouro)
            var loyalty = new LoyaltyProgram { Points = 500, Tier = LoyaltyTier.Ouro, CashbackBalance = 0m };
            decimal orderAmount = 200.00m;

            // Act
            loyalty.AddPoints(orderAmount);

            // Assert
            // Helena é Ouro, ganha 5% de R$ 200,00 -> R$ 10,00
            loyalty.CashbackBalance.Should().Be(10.00m);
        }

        [Fact]
        public void AddPoints_ShouldApply10PercentCashback_WhenTierIsDiamante()
        {
            // Arrange
            // Helena já tem 1000 pontos (nível Diamante)
            var loyalty = new LoyaltyProgram { Points = 1000, Tier = LoyaltyTier.Diamante, CashbackBalance = 0m };
            decimal orderAmount = 300.00m;

            // Act
            loyalty.AddPoints(orderAmount);

            // Assert
            // Helena é Diamante, ganha 10% de R$ 300,00 -> R$ 30,00
            loyalty.CashbackBalance.Should().Be(30.00m);
        }

        [Theory]
        [InlineData(LoyaltyTier.Bronze)]
        [InlineData(LoyaltyTier.Prata)]
        public void AddPoints_ShouldNotApplyCashback_WhenTierIsBronzeOrPrata(LoyaltyTier tier)
        {
            // Arrange
            var loyalty = new LoyaltyProgram { Points = 0, Tier = tier, CashbackBalance = 0m };
            decimal orderAmount = 150.00m;

            // Act
            loyalty.AddPoints(orderAmount);

            // Assert
            loyalty.CashbackBalance.Should().Be(0m);
        }
    }
}
