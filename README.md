# Product Management Web API & Frontend (.NET 8)

A production-ready ASP.NET Core 8 Web API application built with **JWT Authentication & Authorization**, **Product CRUD**, **Search & Price Range Filtering**, **Data Annotations Validation**, **Serilog Logging**, **Global Exception Middleware**, **xUnit Unit Tests**, and an integrated **Bootstrap 5 Single Page UI**.

---

## Features Implemented

1. **Authentication & Authorization**
   - JWT (JSON Web Token) authentication using HMAC-SHA256 signature.
   - User Registration (`/api/auth/register`) and Login (`/api/auth/login`).
   - Endpoint protection on product creation, update, and deletion (`[Authorize]` attribute).

2. **Product Management (CRUD)**
   - Product model with `Id`, `Name`, `Description`, `Price`, `CreatedAt`.
   - `GET /api/products` (List / Search / Filter)
   - `GET /api/products/{id}` (Get details)
   - `POST /api/products` (Create - JWT Required)
   - `PUT /api/products/{id}` (Update - JWT Required)
   - `DELETE /api/products/{id}` (Delete - JWT Required)

3. **Search & Filtering**
   - Endpoint supports querying by product name/description (`?name=...`) and price range (`?minPrice=...&maxPrice=...`).

4. **Data Validation**
   - Model validation using Data Annotations (`[Required]`, `[StringLength]`, `[Range]`, `[EmailAddress]`).

5. **Logging & Exception Handling**
   - Serilog logging configured for console and daily rolling log files (`logs/app-.txt`).
   - `GlobalExceptionHandlingMiddleware` for consistent error JSON responses.

6. **Frontend Web UI**
   - Modern, responsive Single Page Application built with Bootstrap 5.
   - Live product search & price filtering.
   - Login & Register modal dialogs with JWT token management (`localStorage`).
   - Add/Edit/Delete modals and interactive toast alerts.

7. **Unit Testing**
   - xUnit unit tests covering `ProductRepository`, `AuthService`, and `ProductsController`.

---

## Quick Start (Run Locally in 3 Steps)

### Prerequisites
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) installed.

### Steps to Run

1. **Clone / Open Repository**
   ```bash
   git clone <your-repository-url>
   cd ProductApi
   ```

2. **Run Application**
   ```bash
   dotnet run --project ProductApi
   ```

3. **Open Browser**
   - Web UI & App: [http://localhost:5000](http://localhost:5000) or [https://localhost:5001](https://localhost:5001)
   - Interactive Swagger API Docs: [http://localhost:5000/swagger](http://localhost:5000/swagger)

> **Default Admin Credentials**:
> - **Username**: `admin`
> - **Password**: `Admin123!`

---

## Running Unit Tests

To execute automated unit tests across all layers:
```bash
dotnet test
```

---

## Project Structure

```
.
├── ProductApi/
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   └── ProductsController.cs
│   ├── Data/
│   │   └── AppDbContext.cs
│   ├── DTOs/
│   │   ├── AuthDtos.cs
│   │   └── ProductDtos.cs
│   ├── Middleware/
│   │   └── GlobalExceptionHandlingMiddleware.cs
│   ├── Models/
│   │   ├── Product.cs
│   │   └── User.cs
│   ├── Repositories/
│   │   ├── IProductRepository.cs
│   │   └── ProductRepository.cs
│   ├── Services/
│   │   ├── IAuthService.cs
│   │   └── AuthService.cs
│   ├── wwwroot/          # Integrated SPA Frontend
│   │   ├── css/styles.css
│   │   ├── js/app.js
│   │   └── index.html
│   ├── appsettings.json
│   ├── Program.cs
│   └── ProductApi.csproj
├── ProductApi.Tests/     # xUnit Test Suite
│   ├── AuthServiceTests.cs
│   ├── ProductRepositoryTests.cs
│   ├── ProductsControllerTests.cs
│   └── ProductApi.Tests.csproj
├── ProductApi.sln
└── README.md
```

---

## Assumptions & Design Decisions
1. **Database**: SQLite (`products.db`) is used as the relational database engine so the project can be executed immediately without installing external database software like SQL Server or PostgreSQL.
2. **Auto Seeding**: On initial startup, EF Core automatically creates the database schema and seeds sample products and a default admin user.
3. **Repository Pattern**: Clean Separation of Concerns (SoC) between Controllers, Business Services, and Data Repositories for testability and maintainability.
