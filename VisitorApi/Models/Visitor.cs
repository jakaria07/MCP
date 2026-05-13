namespace VisitorApi.Models;

public class Visitor
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Purpose { get; set; } = "";
    public string Status { get; set; } = "Pending"; // Pending / Approved
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}