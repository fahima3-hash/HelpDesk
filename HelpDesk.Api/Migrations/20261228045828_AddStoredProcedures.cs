using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HelpDesk.Api.Migrations
{
    public partial class AddStoredProcedures : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
CREATE PROCEDURE sp_GetDashboardSummary AS
BEGIN
    SET NOCOUNT ON;
    SELECT COUNT(*) AS Total,
        COUNT(CASE WHEN Status = 'Open' THEN 1 END) AS OpenCount,
        COUNT(CASE WHEN Status = 'In Progress' THEN 1 END) AS InProgressCount,
        COUNT(CASE WHEN Status = 'Resolved' THEN 1 END) AS ResolvedCount,
        COUNT(CASE WHEN Status = 'Closed' THEN 1 END) AS ClosedCount
    FROM Tickets;
END");

            migrationBuilder.Sql(@"
CREATE PROCEDURE sp_GetTicketsByCategory AS
BEGIN
    SET NOCOUNT ON;
    SELECT ISNULL(c.Name, 'Uncategorized') AS Category, COUNT(*) AS Total
    FROM Tickets t LEFT JOIN Categories c ON c.Id = t.CategoryId
    GROUP BY c.Name;
END");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP PROCEDURE sp_GetDashboardSummary");
            migrationBuilder.Sql("DROP PROCEDURE sp_GetTicketsByCategory");
        }
    }
}