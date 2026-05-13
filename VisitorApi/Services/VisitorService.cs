using VisitorApi.Models;

namespace VisitorApi.Services;

public class VisitorService
{
    private readonly List<Visitor> _visitors = new();
    private int _idCounter = 1;

    public Visitor Create(string name, string purpose)
    {
        var visitor = new Visitor
        {
            Id = _idCounter++,
            Name = name,
            Purpose = purpose
        };

        _visitors.Add(visitor);
        return visitor;
    }

    public Visitor? Approve(int id)
    {
        var visitor = _visitors.FirstOrDefault(v => v.Id == id);
        if (visitor != null)
        {
            visitor.Status = "Approved";
        }
        return visitor;
    }

    public List<Visitor> GetAll()
    {
        return _visitors;
    }
}