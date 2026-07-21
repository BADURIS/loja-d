using System;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using MediatR;
using LojaD.Application.DTOs;
using LojaD.Domain.Repositories;

namespace LojaD.Application.Queries
{
    public record GetUserLoyaltyQuery(Guid UserId) : IRequest<LoyaltyDto?>;

    public class GetUserLoyaltyQueryHandler : IRequestHandler<GetUserLoyaltyQuery, LoyaltyDto?>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetUserLoyaltyQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<LoyaltyDto?> Handle(GetUserLoyaltyQuery query, CancellationToken cancellationToken)
        {
            var loyalty = await _unitOfWork.Loyalties.GetByUserIdAsync(query.UserId);
            if (loyalty == null)
            {
                return null;
            }

            return _mapper.Map<LoyaltyDto>(loyalty);
        }
    }
}
