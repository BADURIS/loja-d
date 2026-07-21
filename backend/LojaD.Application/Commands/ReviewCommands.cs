using System;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using MediatR;
using LojaD.Application.DTOs;
using LojaD.Domain.Entities;
using LojaD.Domain.Repositories;

namespace LojaD.Application.Commands
{
    public record CreateReviewCommand(Guid UserId, string UserName, CreateReviewRequest Request) : IRequest<ReviewDto>;

    public class CreateReviewCommandHandler : IRequestHandler<CreateReviewCommand, ReviewDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public CreateReviewCommandHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<ReviewDto> Handle(CreateReviewCommand command, CancellationToken cancellationToken)
        {
            var userId = command.UserId;
            var userName = command.UserName;
            var request = command.Request;

            var product = await _unitOfWork.Products.GetByIdAsync(request.ProductId);
            if (product == null)
            {
                throw new Exception("Produto não encontrado.");
            }

            var review = new Review
            {
                ProductId = request.ProductId,
                UserId = userId,
                UserName = userName,
                Rating = request.Rating,
                Comment = request.Comment,
                MediaUrl = request.MediaUrl
            };

            await _unitOfWork.Reviews.AddAsync(review);
            await _unitOfWork.CompleteAsync();

            return _mapper.Map<ReviewDto>(review);
        }
    }
}
