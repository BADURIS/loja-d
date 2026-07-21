using System;
using System.Threading.Tasks;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using LojaD.Application.Queries;

namespace LojaD.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ProductsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetProducts(
            [FromQuery] string? categorySlug,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice,
            [FromQuery] string? size,
            [FromQuery] string? color,
            [FromQuery] string? sortBy)
        {
            var query = new GetProductsQuery(categorySlug, minPrice, maxPrice, size, color, sortBy);
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetProductById(Guid id)
        {
            var result = await _mediator.Send(new GetProductByIdQuery(id));
            if (result == null)
            {
                return NotFound(new { message = "Produto não encontrado." });
            }
            return Ok(result);
        }

        [HttpGet("slug/{slug}")]
        public async Task<IActionResult> GetProductBySlug(string slug)
        {
            var result = await _mediator.Send(new GetProductBySlugQuery(slug));
            if (result == null)
            {
                return NotFound(new { message = "Produto não encontrado." });
            }
            return Ok(result);
        }
    }
}
