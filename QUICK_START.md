# Quick Start Guide

## 5-Minute Setup

### Prerequisites
- .NET 8.0 SDK installed
- SQL Server installed
- Node.js & npm installed
- Visual Studio Code

---

## Step 1: Setup Database (2 min)

**Open SQL Server Management Studio:**

1. Right-click "Databases" → "New Query"
2. Copy and execute content from: `EmployeeAPI/Database/CreateDatabase.sql`
3. Verify: `USE EmployeeDB; SELECT * FROM Employees;` (should show 5 sample records)

---

## Step 2: Run .NET API (1 min)

```bash
cd EmployeeAPI
dotnet run
```

Expected:
```
Now listening on: https://localhost:5001
```

Test in browser: https://localhost:5001/swagger

---

## Step 3: Run React (1 min)

In new terminal:
```bash
npm install
npm start
```

Expected: Browser opens to http://localhost:3000

---

## Step 4: Test Integration (1 min)

### In React App:
1. Form should be on left
2. Employee list on right (with 5 sample employees)
3. Fill form and click "Add Employee"
4. New employee appears in list
5. Click "Delete" to remove

### From Swagger:
1. Open https://localhost:5001/swagger
2. Try endpoints:
   - GET /api/employee
   - POST /api/employee
   - DELETE /api/employee/{id}

---

## File Structure

```
f:/employeeproject/
├── Frontend (React + Redux)
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddEmployee.js
│   │   │   └── EmployeeList.js
│   │   ├── redux/
│   │   │   ├── employeeActions.js
│   │   │   ├── employeeReducer.js
│   │   │   └── store.js
│   │   ├── services/
│   │   │   └── employeeApiService.js
│   │   └── App.js
│   └── package.json
│
└── Backend (.NET Core 8.0)
    ├── EmployeeAPI/
    │   ├── Controllers/
    │   │   └── EmployeeController.cs
    │   ├── Services/
    │   │   ├── EmployeeService.cs
    │   │   └── IEmployeeService.cs
    │   ├── Models/
    │   │   ├── Employee.cs
    │   │   └── ApiResponse.cs
    │   ├── Database/
    │   │   └── CreateDatabase.sql
    │   ├── Program.cs
    │   └── appsettings.json
    └── README.md
```

---

## API Endpoints Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/employee | Get all employees |
| GET | /api/employee/{id} | Get employee by ID |
| POST | /api/employee | Add new employee |
| PUT | /api/employee/{id} | Update employee |
| DELETE | /api/employee/{id} | Delete employee |
| GET | /api/employee/search/{term} | Search by name |
| GET | /api/employee/department/{dept} | Get by department |

---

## Example API Call from React

```javascript
// Add employee
const response = await fetch('https://localhost:5001/api/employee', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: "Tom Wilson",
    department: "Marketing",
    salary: 48000
  })
});

const data = await response.json();
console.log(data.data.id); // New employee ID
```

---

## Dapper Quick Explanation

**Dapper = Light ORM for SQL Server**

Maps SQL results to C# objects:
```csharp
// SQL Result → C# Object
var employees = await connection.QueryAsync<Employee>(
    "SELECT * FROM Employees"
);

// Insert and get ID
var newId = await connection.QuerySingleAsync<int>(
    "INSERT INTO Employees VALUES (...); SELECT SCOPE_IDENTITY()"
);

// Update
var updated = await connection.ExecuteAsync(
    "UPDATE Employees SET Name = @Name WHERE Id = @Id",
    new { Name = "John", Id = 1 }
);

// Delete
await connection.ExecuteAsync(
    "DELETE FROM Employees WHERE Id = @Id",
    new { Id = 1 }
);
```

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| "Connection refused at localhost:5001" | API not running: `cd EmployeeAPI && dotnet run` |
| "CORS policy blocked" | Firewall/browser security - normal in development |
| "Cannot connect to server" | SQL Server not running - start SQL Server service |
| "Unhandled Rejection Network Error" | Check both API and React are running |
| "404 Not Found" | Wrong endpoint - check spelling with Swagger docs |

---

## Next Features to Add

- ✅ Authentication (JWT)
- ✅ Data validation
- ✅ Pagination
- ✅ Search functionality
- ✅ Error handling
- ✅ Loading states
- ✅ Caching

---

## Resources

- [Dapper Documentation](https://github.com/DapperLib/Dapper)
- [.NET Core 8.0 Docs](https://learn.microsoft.com/dotnet/)
- [React Redux](https://react-redux.js.org/)
- [SQL Server](https://learn.microsoft.com/sql/)

---

**You're all set! Both frontend and backend are ready to use.**
