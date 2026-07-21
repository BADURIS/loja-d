using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using MediatR;
using LojaD.Application.DTOs;
using LojaD.Domain.Repositories;

namespace LojaD.Application.Queries
{
    public record GetUserOrdersQuery(Guid UserId) : IRequest<IEnumerable<OrderDto>>;

    public class GetUserOrdersQueryHandler : IRequestHandler<GetUserOrdersQuery, IEnumerable<OrderDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetUserOrdersQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<IEnumerable<OrderDto>> Handle(GetUserOrdersQuery query, CancellationToken cancellationToken)
        {
            var orders = await _unitOfWork.Orders.GetOrdersByUserIdAsync(query.UserId);
            return _mapper.Map<IEnumerable<OrderDto>>(orders);
        }
    }
}
