using FluentValidation;
using LojaD.Application.DTOs;

namespace LojaD.Application.Validators
{
    public class CreateOrderRequestValidator : AbstractValidator<CreateOrderRequest>
    {
        public CreateOrderRequestValidator()
        {
            RuleFor(x => x.Items)
                .NotEmpty().WithMessage("O pedido deve conter pelo menos um item.");

            RuleForEach(x => x.Items).ChildRules(item =>
            {
                item.RuleFor(i => i.ProductId).NotEmpty().WithMessage("Id de produto inválido.");
                item.RuleFor(i => i.Quantity).GreaterThan(0).WithMessage("A quantidade do produto deve ser maior que zero.");
            });

            RuleFor(x => x.PaymentMethod)
                .NotEmpty().WithMessage("O método de pagamento é obrigatório.")
                .Must(m => m == "Pix" || m == "Card" || m == "Boleto")
                .WithMessage("Método de pagamento inválido. Valores aceitos: Pix, Card, Boleto.");

            RuleFor(x => x.ShippingStreet).NotEmpty().WithMessage("A rua de entrega é obrigatória.");
            RuleFor(x => x.ShippingCity).NotEmpty().WithMessage("A cidade de entrega é obrigatória.");
            RuleFor(x => x.ShippingState).NotEmpty().WithMessage("O estado de entrega é obrigatório.");
            RuleFor(x => x.ShippingZipCode)
                .NotEmpty().WithMessage("O CEP de entrega é obrigatório.")
                .Matches(@"^\d{5}-\d{3}$|^\d{8}$").WithMessage("Formato de CEP inválido. Use XXXXX-XXX ou apenas números.");
        }
    }
}
