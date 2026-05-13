using Microsoft.AspNetCore.Mvc;
using VisitorApi.Services;

namespace VisitorApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VisitorsController : ControllerBase
{
    private readonly VisitorService _service;

    public VisitorsController(VisitorService service)
    {
        _service = service;
    }

    [HttpPost("create")]
    public IActionResult Create([FromBody] CreateVisitorRequest request)
    {
        var visitor = _service.Create(request.Name, request.Purpose);
        return Ok(visitor);
    }

    [HttpPost("approve")]
    public IActionResult Approve([FromBody] ApproveVisitorRequest request)
    {
        var visitor = _service.Approve(request.Id);
        if (visitor == null) return NotFound();

        return Ok(visitor);
    }

    [HttpGet("history")]
    public IActionResult GetHistory()
    {
        var visitors = _service.GetAll();
        return Ok(visitors);
    }
}

public class CreateVisitorRequest
{
    public string Name { get; set; } = "";
    public string Purpose { get; set; } = "";
}

public class ApproveVisitorRequest
{
    public int Id { get; set; }
}