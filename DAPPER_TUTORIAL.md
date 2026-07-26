# Complete Dapper Tutorial for Beginners

## What is Dapper?

**Dapper** is a lightweight ORM (Object-Relational Mapper) that makes it easy to:
- Execute SQL queries
- Map database results to C# objects
- It's faster than Entity Framework
- No complex LINQ queries required

## Why Dapper?

```
Entity Framework: Complex, slower, more overhead
    ↓
Dapper: Fast, lightweight, simple SQL
    ↓
Raw ADO.NET: Too verbose, repetitive code
```

---

## Installation

```bash
dotnet add package Dapper
dotnet add package System.Data.SqlClient
```

Or in `.csproj`:
```xml
<PackageReference Include="Dapper" Version="2.0.123" />
<PackageReference Include="System.Data.SqlClient" Version="4.8.6" />
```

---

## Basic Setup

### 1. Using Dapper

```csharp
using Dapper;
using System.Data;
using System.Data.SqlClient;

public class EmployeeService
{
    private readonly string _connectionString;
    
    public EmployeeService(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("DefaultConnection");
    }
}
```

### 2. Connection Pattern

```csharp
// Always use 'using' to properly close connections
using (IDbConnection connection = new SqlConnection(_connectionString))
{
    // Dapper methods here
}
```

---

## Core Dapper Methods

### 1. QueryAsync<T> - Get Multiple Records

```csharp
// Get all employees
const string query = "SELECT * FROM Employees";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    // QueryAsync returns IEnumerable<T>
    var employees = await connection.QueryAsync<Employee>(query);
    return employees;
}

// Result:
// List of Employee objects
// [
//   { Id: 1, Name: "John", Department: "IT", Salary: 50000 },
//   { Id: 2, Name: "Jane", Department: "HR", Salary: 45000 }
// ]
```

**How Mapping Works:**
```
SQL Columns → C# Properties
┌─────────────────────────────────────┐
│ Database Result                     │
├─────────────────────────────────────┤
│ Id  │ Name     │ Department │ Salary│
│ 1   │ John     │ IT         │ 50000 │
└─────────────────────────────────────┘
                    ↓
         Dapper Maps to C#
                    ↓
Employee {
    Id = 1,
    Name = "John",
    Department = "IT",
    Salary = 50000
}
```

### 2. QueryFirstOrDefaultAsync<T> - Get Single Record

```csharp
// Get employee by ID
const string query = "SELECT * FROM Employees WHERE Id = @Id";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    // @Id is a parameter (prevents SQL injection)
    var employee = await connection.QueryFirstOrDefaultAsync<Employee>(
        query, 
        new { Id = 5 }  // Parameter value
    );
    
    return employee; // Returns Employee or null
}

// Result:
// { Id: 5, Name: "Sarah", Department: "IT", Salary: 60000 }
// OR
// null (if not found)
```

### 3. QuerySingleAsync<T> - Get Single Record (Throws if Not Found)

```csharp
const string query = "SELECT * FROM Employees WHERE Id = @Id";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    try
    {
        // Throws exception if record not found
        var employee = await connection.QuerySingleAsync<Employee>(query, new { Id = 999 });
    }
    catch (InvalidOperationException)
    {
        // Record not found
    }
}
```

**Difference:**
```csharp
QueryFirstOrDefaultAsync  // Returns null if not found ✅
QuerySingleAsync          // Throws exception if not found ✅
```

### 4. ExecuteAsync - Insert, Update, Delete

```csharp
// IMPORTANT: ExecuteAsync returns number of rows affected

// Example: Insert
const string insertQuery = @"
    INSERT INTO Employees (Name, Department, Salary, CreatedDate)
    VALUES (@Name, @Department, @Salary, @CreatedDate)";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var rowsAffected = await connection.ExecuteAsync(insertQuery, new
    {
        Name = "Tom Wilson",
        Department = "Marketing",
        Salary = 48000,
        CreatedDate = DateTime.UtcNow
    });
    
    return rowsAffected > 0; // true if inserted
}

// Example: Update
const string updateQuery = @"
    UPDATE Employees 
    SET Name = @Name, Salary = @Salary 
    WHERE Id = @Id";

var updated = await connection.ExecuteAsync(updateQuery, new
{
    Id = 1,
    Name = "John Updated",
    Salary = 55000
});

// Example: Delete
const string deleteQuery = "DELETE FROM Employees WHERE Id = @Id";

var deleted = await connection.ExecuteAsync(deleteQuery, new { Id = 1 });
```

### 5. QuerySingleAsync<T> - Get Identity After Insert

```csharp
// When inserting, get the new ID back
const string query = @"
    INSERT INTO Employees (Name, Department, Salary, CreatedDate)
    VALUES (@Name, @Department, @Salary, @CreatedDate);
    SELECT CAST(SCOPE_IDENTITY() as int)";  // Returns new ID

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var newId = await connection.QuerySingleAsync<int>(query, new
    {
        Name = "Tom Wilson",
        Department = "Marketing",
        Salary = 48000,
        CreatedDate = DateTime.UtcNow
    });
    
    return newId; // Returns: 6
}
```

---

## Parameterization (Critical for Security!)

### Unsafe - SQL Injection Vulnerable ❌

```csharp
// NEVER do this!
string name = "O'Brien";
string query = $"SELECT * FROM Employees WHERE Name = '{name}'";
// Results in: SELECT * FROM Employees WHERE Name = 'O'Brien'
// SQL injection attack possible!
```

### Safe - Using Dapper Parameters ✅

```csharp
const string query = "SELECT * FROM Employees WHERE Name = @Name";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var employees = await connection.QueryAsync<Employee>(
        query,
        new { Name = "O'Brien" }  // Safe - Dapper handles escaping
    );
}
```

**How Dapper Protects:**
```
Input: O'Brien
Dapper Parameter: O''Brien (escapes single quote)
Safe from SQL injection!
```

---

## Real-World Examples

### Example 1: Complete CRUD Service

```csharp
public class EmployeeService
{
    private readonly string _connectionString;
    
    public EmployeeService(IConfiguration config)
    {
        _connectionString = config.GetConnectionString("DefaultConnection");
    }
    
    // CREATE
    public async Task<int> AddEmployeeAsync(Employee emp)
    {
        const string query = @"
            INSERT INTO Employees (Name, Department, Salary, CreatedDate)
            VALUES (@Name, @Department, @Salary, @CreatedDate);
            SELECT CAST(SCOPE_IDENTITY() as int)";
        
        using (IDbConnection conn = new SqlConnection(_connectionString))
        {
            return await conn.QuerySingleAsync<int>(query, new
            {
                emp.Name,
                emp.Department,
                emp.Salary,
                emp.CreatedDate
            });
        }
    }
    
    // READ - All
    public async Task<IEnumerable<Employee>> GetAllAsync()
    {
        const string query = "SELECT * FROM Employees";
        
        using (IDbConnection conn = new SqlConnection(_connectionString))
        {
            return await conn.QueryAsync<Employee>(query);
        }
    }
    
    // READ - Single
    public async Task<Employee> GetByIdAsync(int id)
    {
        const string query = "SELECT * FROM Employees WHERE Id = @Id";
        
        using (IDbConnection conn = new SqlConnection(_connectionString))
        {
            return await conn.QueryFirstOrDefaultAsync<Employee>(query, new { Id = id });
        }
    }
    
    // UPDATE
    public async Task<bool> UpdateAsync(Employee emp)
    {
        const string query = @"
            UPDATE Employees 
            SET Name = @Name, Department = @Department, Salary = @Salary
            WHERE Id = @Id";
        
        using (IDbConnection conn = new SqlConnection(_connectionString))
        {
            var rows = await conn.ExecuteAsync(query, emp);
            return rows > 0;
        }
    }
    
    // DELETE
    public async Task<bool> DeleteAsync(int id)
    {
        const string query = "DELETE FROM Employees WHERE Id = @Id";
        
        using (IDbConnection conn = new SqlConnection(_connectionString))
        {
            var rows = await conn.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }
}
```

### Example 2: Advanced Query - Multi-Parameter Search

```csharp
public async Task<IEnumerable<Employee>> SearchAsync(string name, string department, decimal? minSalary)
{
    var query = @"
        SELECT * FROM Employees 
        WHERE 1=1";
    
    if (!string.IsNullOrEmpty(name))
        query += " AND Name LIKE @Name";
    
    if (!string.IsNullOrEmpty(department))
        query += " AND Department = @Department";
    
    if (minSalary.HasValue)
        query += " AND Salary >= @MinSalary";
    
    query += " ORDER BY Name";
    
    using (IDbConnection conn = new SqlConnection(_connectionString))
    {
        return await conn.QueryAsync<Employee>(query, new
        {
            Name = $"%{name}%",
            Department = department,
            MinSalary = minSalary
        });
    }
}

// Usage:
await searchService.SearchAsync("john", "IT", 50000);
// SQL Generated:
// SELECT * FROM Employees 
// WHERE 1=1 AND Name LIKE '%john%' AND Department = 'IT' AND Salary >= 50000
// ORDER BY Name
```

### Example 3: Complex Join Query

```csharp
public class EmployeeDepartmentViewModel
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Department { get; set; }
    public decimal Salary { get; set; }
    public string ManagerName { get; set; }
}

public async Task<IEnumerable<EmployeeDepartmentViewModel>> GetEmployeesWithManagersAsync()
{
    const string query = @"
        SELECT 
            e.Id,
            e.Name,
            e.Department,
            e.Salary,
            d.ManagerName
        FROM Employees e
        LEFT JOIN Departments d ON e.Department = d.Name
        WHERE e.Salary > @MinSalary
        ORDER BY e.Salary DESC";
    
    using (IDbConnection conn = new SqlConnection(_connectionString))
    {
        return await conn.QueryAsync<EmployeeDepartmentViewModel>(query, new { MinSalary = 40000 });
    }
}
```

### Example 4: Bulk Insert

```csharp
public async Task<bool> BulkInsertAsync(IEnumerable<Employee> employees)
{
    const string query = @"
        INSERT INTO Employees (Name, Department, Salary, CreatedDate)
        VALUES (@Name, @Department, @Salary, @CreatedDate)";
    
    using (IDbConnection conn = new SqlConnection(_connectionString))
    {
        // Execute query for each employee
        var result = await conn.ExecuteAsync(query, employees);
        return result == employees.Count();
    }
}

// Usage:
var employees = new List<Employee>
{
    new Employee { Name = "Alice", Department = "IT", Salary = 60000 },
    new Employee { Name = "Bob", Department = "HR", Salary = 45000 },
    new Employee { Name = "Carol", Department = "Sales", Salary = 55000 }
};

await bulkInsertAsync(employees);
// Inserts all 3 employees in one call
```

### Example 5: Stored Procedure

```csharp
// If you have a stored procedure in SQL Server
public async Task<IEnumerable<Employee>> CallStoredProcedureAsync(string dept)
{
    const string procName = "sp_GetEmployeesByDepartment";
    
    using (IDbConnection conn = new SqlConnection(_connectionString))
    {
        return await conn.QueryAsync<Employee>(
            procName,
            new { Department = dept },
            commandType: CommandType.StoredProcedure  // Important!
        );
    }
}
```

---

## Anti-Patterns to Avoid

### ❌ Wrong: Not using parameters

```csharp
// NEVER DO THIS
var name = "John";
var query = $"SELECT * FROM Employees WHERE Name = '{name}'";
var result = await connection.QueryAsync<Employee>(query);
```

### ✅ Correct: Use parameters

```csharp
const string query = "SELECT * FROM Employees WHERE Name = @Name";
var result = await connection.QueryAsync<Employee>(query, new { Name = "John" });
```

### ❌ Wrong: Not using using statement

```csharp
// Connection might not close properly
IDbConnection connection = new SqlConnection(_connectionString);
var employees = await connection.QueryAsync<Employee>("SELECT * FROM Employees");
```

### ✅ Correct: Use using

```csharp
using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var employees = await connection.QueryAsync<Employee>("SELECT * FROM Employees");
} // Connection automatically closed
```

### ❌ Wrong: Synchronous calls

```csharp
var employees = connection.Query<Employee>(query).ToList(); // Blocks thread
```

### ✅ Correct: Async calls

```csharp
var employees = await connection.QueryAsync<Employee>(query); // Non-blocking
```

---

## Performance Tips

### 1. Use Indexes
```sql
-- Create indexes for frequently searched columns
CREATE INDEX IX_Employees_Name ON Employees(Name);
CREATE INDEX IX_Employees_Department ON Employees(Department);
```

### 2. Only Select Needed Columns
```csharp
// ❌ Inefficient
const string query = "SELECT * FROM Employees";

// ✅ Efficient
const string query = "SELECT Id, Name, Salary FROM Employees";
```

### 3. Use Pagination
```csharp
const string query = @"
    SELECT * FROM Employees 
    ORDER BY Id
    OFFSET @Skip ROWS 
    FETCH NEXT @PageSize ROWS ONLY";

var employees = await connection.QueryAsync<Employee>(query, new
{
    Skip = (pageNumber - 1) * pageSize,
    PageSize = pageSize
});
```

### 4. Connection Pooling
```csharp
// SQL Server automatically pools connections
// Each unique connection string gets a pool
// Reuse connection strings!
```

---

## Debugging Dapper Queries

```csharp
// Add logging to see generated SQL
private readonly ILogger<EmployeeService> _logger;

public async Task<Employee> GetByIdAsync(int id)
{
    const string query = "SELECT * FROM Employees WHERE Id = @Id";
    
    _logger.LogInformation($"Executing query: {query}"); // Log query
    _logger.LogInformation($"Parameters: Id={id}");      // Log parameters
    
    using (IDbConnection conn = new SqlConnection(_connectionString))
    {
        try
        {
            var result = await conn.QueryFirstOrDefaultAsync<Employee>(query, new { Id = id });
            _logger.LogInformation($"Result: {result?.Name ?? "null"}"); // Log result
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError($"Error: {ex.Message}"); // Log error
            throw;
        }
    }
}
```

---

## Key Takeaways

| Concept | Explanation |
|---------|-------------|
| **Dapper** | Lightweight ORM for fast SQL execution |
| **QueryAsync<T>** | Get multiple records |
| **QueryFirstOrDefaultAsync<T>** | Get single record or null |
| **ExecuteAsync** | Insert/Update/Delete operations |
| **Parameters (@Name)** | Prevent SQL injection |
| **using statement** | Ensure connection cleanup |
| **async/await** | Non-blocking operations |

---

## Quick Reference

```csharp
// Read
var all = await conn.QueryAsync<T>("SELECT * FROM Table");
var one = await conn.QueryFirstOrDefaultAsync<T>("SELECT * FROM Table WHERE Id = @Id", new { Id = 1 });

// Create
var id = await conn.QuerySingleAsync<int>("INSERT INTO Table (...) VALUES (...); SELECT SCOPE_IDENTITY()");

// Update
await conn.ExecuteAsync("UPDATE Table SET Col = @Value WHERE Id = @Id", new { Value = "x", Id = 1 });

// Delete
await conn.ExecuteAsync("DELETE FROM Table WHERE Id = @Id", new { Id = 1 });

// Search
await conn.QueryAsync<T>("SELECT * FROM Table WHERE Col LIKE @Search", new { Search = "%term%" });
```

---

## Practice Exercise

Try creating:
1. A method to get all employees earning more than a certain amount
2. A method to update an employee's salary
3. A method to find employees by department and salary range
4. A method to delete all employees in a department

Use the patterns shown above!

---

**You now understand Dapper! Start using it in your Employee API.** ✅
