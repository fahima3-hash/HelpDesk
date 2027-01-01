using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<ActivityLog> ActivityLogs => Set<ActivityLog>();
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>().HasIndex(u => u.Email).IsUnique();
        b.Entity<Category>().Property(c => c.Name).HasMaxLength(100);
        b.Entity<Category>().HasIndex(c => c.Name).IsUnique();

        b.Entity<Ticket>().HasOne<Category>().WithMany()
            .HasForeignKey(t => t.CategoryId).OnDelete(DeleteBehavior.SetNull);
        b.Entity<Comment>().HasOne<Ticket>().WithMany()
            .HasForeignKey(c => c.TicketId).OnDelete(DeleteBehavior.Cascade);
        b.Entity<Comment>().HasOne<User>().WithMany()
            .HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Ticket>().HasOne<User>().WithMany()
         .HasForeignKey(t => t.AssignedToUserId).OnDelete(DeleteBehavior.Restrict);


    }
}