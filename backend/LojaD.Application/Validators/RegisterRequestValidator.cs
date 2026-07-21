using FluentValidation;
using LojaD.Application.DTOs;

namespace LojaD.Application.Validators
{
    public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
    {
        public RegisterRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("O nome é obrigatório.")
                .MinimumLength(3).WithMessage("O nome deve ter no mínimo 3 caracteres.");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("O e-mail é obrigatório.")
                .EmailAddress().WithMessage("Formato de e-mail inválido.");

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("A senha é obrigatória.")
                .MinimumLength(6).WithMessage("A senha deve ter no mínimo 6 caracteres.");

            RuleFor(x => x.ZipCode)
                .Matches(@"^\d{5}-\d{3}$|^\d{8}$")
                .When(x => !string.IsNullOrEmpty(x.ZipCode))
                .WithMessage("Formato de CEP inválido. Use XXXXX-XXX ou apenas números.");
        }
    }
}
