\# Help Desk / Ticket Management System



\## Tech Stack

React + TypeScript, ASP.NET Core Web API (.NET 10), SQL Server, EF Core, JWT



\## Features

\- Register, login, profile, role-based access (Admin, Agent, Employee)

\- CRUD for tickets, categories and comments

\- Search, filter, sort, server-side pagination

\- Dashboard with stored procedures and recent activity

\- Validation, centralized error handling, activity log



\## Run

1\. Set the JWT key:

&#x20;  `dotnet user-secrets set "Jwt:Key" "<32+ characters>" --project HelpDesk.Api`

2\. Create the database: `Update-Database` (Package Manager Console)

3\. Start HelpDesk.Api with the https profile (Swagger: https://localhost:7230/swagger)

4\. `cd helpdesk-client`, then `npm install` and `npm run dev`

5\. Open http://localhost:5173



\## Make an Admin

`UPDATE Users SET Role = 'Admin' WHERE Email = 'your@email.com';`

