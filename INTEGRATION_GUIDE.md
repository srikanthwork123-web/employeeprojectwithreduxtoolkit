# React + Redux + .NET Core 8.0 Integration Guide

Complete guide to connect your React frontend with the .NET Core 8.0 API backend.

## Architecture Overview

```
┌─────────────────────────────────────────┐
│       React + Redux (Frontend)          │
│  http://localhost:3000                  │
│  ┌─────────────────────────────────────┐│
│  │  Components                         ││
│  │  - AddEmployee.js                   ││
│  │  - EmployeeList.js                  ││
│  └──────────────┬──────────────────────┘│
│                 │                        │
│            Redux Store                   │
│  useSelector & useDispatch               │
└─────────────┬──────────────────────────┘
              │ HTTP API Calls
              │ (JSON)
              ▼
┌─────────────────────────────────────────┐
│   .NET Core 8.0 API (Backend)           │
│  https://localhost:5001                 │
│  ┌─────────────────────────────────────┐│
│  │  EmployeeController                 ││
│  │  - GET /api/employee                ││
│  │  - POST /api/employee               ││
│  │  - PUT /api/employee/{id}           ││
│  │  - DELETE /api/employee/{id}        ││
│  └──────────────┬──────────────────────┘│
│                 │                        │
│          EmployeeService                 │
│   (Dapper + SQL Server)                  │
│                 │                        │
│  ┌──────────────▼──────────────────────┐│
│  │      SQL Server Database            ││
│  │      - Employees Table              ││
│  └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

## Setup Steps

### Step 1: Create SQL Server Database

Run the SQL script:
```bash
# In SQL Server Management Studio
Execute: EmployeeAPI/Database/CreateDatabase.sql
```

This creates:
- EmployeeDB database
- Employees table with columns: Id, Name, Department, Salary, CreatedDate
- Indexes for performance
- Sample data

### Step 2: Run .NET Core API

```bash
cd EmployeeAPI
dotnet restore
dotnet run
```

Expected output:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: https://localhost:5001
```

### Step 3: Configure React to Call API

The API service is already created in `src/services/employeeApiService.js`

Key configuration:
```javascript
const API_BASE_URL = 'https://localhost:5001/api/employee';
```

### Step 4: Start React Frontend

```bash
cd ..  # Go back to root
npm start
```

Opens: http://localhost:3000

---

## How Data Flows

### Example 1: Adding an Employee

```
User fills form in AddEmployee.js
         ↓
User clicks "Add Employee" button
         ↓
handleSubmit() calls dispatch(addEmployee(newEmployee))
         ↓
Action goes to Redux Reducer
         ↓
Reducer updates state
         ↓
Component re-renders with new employee
```

**Local Redux Only (Current)**
```javascript
// AddEmployee.js
const handleSubmit = (e) => {
  e.preventDefault();
  const newEmployee = {
    id: Date.now(),
    name: formData.name,
    department: formData.department,
    salary: parseInt(formData.salary)
  };
  dispatch(addEmployee(newEmployee)); // Local Redux
};
```

### Example 2: Add with API Integration

```
User submits form
         ↓
Call employeeApiService.addNewEmployee(employee)
         ↓
HTTP POST to: https://localhost:5001/api/employee
         ↓
Request body:
{
  "name": "Tom Wilson",
  "department": "Marketing",
  "salary": 48000
}
         ↓
API validates data
         ↓
Dapper inserts into SQL Server
         ↓
API returns response with new ID
         ↓
dispatch(addEmployee(responseData))
         ↓
Redux state updates
         ↓
Component re-renders
```

---

## Updated React Components with API

### Updated AddEmployee.js (with API calls)

```javascript
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { addEmployee } from "../redux/employeeActions";
import { addNewEmployee } from "../services/employeeApiService";

function AddEmployee() {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    salary: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.department || !formData.salary) {
      setError("Please fill all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Call API to add employee
      const newEmployee = await addNewEmployee({
        name: formData.name,
        department: formData.department,
        salary: parseInt(formData.salary)
      });

      // Update Redux state
      dispatch(addEmployee(newEmployee));

      // Clear form
      setFormData({ name: "", department: "", salary: "" });
      alert("Employee added successfully!");
    } catch (err) {
      setError(err.message || "Failed to add employee");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-employee">
      <h2>Add New Employee</h2>
      
      {error && <div style={{ color: "red", padding: "10px" }}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter employee name"
            disabled={loading}
          />
        </div>

        <div>
          <label>Department:</label>
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            placeholder="Enter department"
            disabled={loading}
          />
        </div>

        <div>
          <label>Salary:</label>
          <input
            type="number"
            name="salary"
            value={formData.salary}
            onChange={handleChange}
            placeholder="Enter salary"
            disabled={loading}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ background: "green", color: "white", padding: "10px" }}
        >
          {loading ? "Adding..." : "Add Employee"}
        </button>
      </form>
    </div>
  );
}

export default AddEmployee;
```

### Updated EmployeeList.js (with API calls)

```javascript
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeEmployee, addEmployee } from "../redux/employeeActions";
import { fetchAllEmployees, deleteEmployee } from "../services/employeeApiService";

function EmployeeList() {
  const employees = useSelector(state => state.employees);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch employees from API on component mount
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const data = await fetchAllEmployees();
      // Clear old data and load from API
      dispatch({ type: "CLEAR_EMPLOYEES" });
      data.forEach(emp => dispatch(addEmployee(emp)));
    } catch (err) {
      setError(err.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await deleteEmployee(id);
        dispatch(removeEmployee(id));
      } catch (err) {
        alert(`Failed to delete: ${err.message}`);
      }
    }
  };

  if (loading) return <div>Loading employees...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div className="employee-list">
      <h2>Employee List</h2>
      
      {employees.length === 0 ? (
        <p>No employees found</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.id}>
                <td>{emp.id}</td>
                <td>{emp.name}</td>
                <td>{emp.department}</td>
                <td>${emp.salary}</td>
                <td>
                  <button 
                    onClick={() => handleDelete(emp.id)}
                    style={{ background: "red", color: "white" }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      
      <p><strong>Total Employees: {employees.length}</strong></p>
    </div>
  );
}

export default EmployeeList;
```

---

## Dapper Detailed Examples

### 1. Basic Query - Get All Records

```csharp
const string query = "SELECT Id, Name, Department, Salary, CreatedDate FROM Employees";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var employees = await connection.QueryAsync<Employee>(query);
    // Dapper maps each row to Employee object
    return employees; // IEnumerable<Employee>
}
```

**What Dapper Does:**
```
SQL Result:
┌────┬──────────┬────────┬────────┬─────────────────┐
│ Id │ Name     │ Dept   │ Salary │ CreatedDate     │
├────┼──────────┼────────┼────────┼─────────────────┤
│ 1  │ John Doe │ IT     │ 50000  │ 2025-02-21...   │
└────┴──────────┴────────┴────────┴─────────────────┘

Dapper Maps to:
Employee {
  Id = 1,
  Name = "John Doe",
  Department = "IT",
  Salary = 50000,
  CreatedDate = DateTime(2025, 2, 21)
}
```

### 2. Parameterized Query - Get Single Record

```csharp
const string query = "SELECT * FROM Employees WHERE Id = @Id";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    // @Id is parameter - prevents SQL injection
    var employee = await connection.QueryFirstOrDefaultAsync<Employee>(
        query, 
        new { Id = 5 }  // Parameter values
    );
    return employee; // Employee or null
}
```

### 3. INSERT with Identity

```csharp
const string query = @"
    INSERT INTO Employees (Name, Department, Salary, CreatedDate) 
    VALUES (@Name, @Department, @Salary, @CreatedDate);
    SELECT CAST(SCOPE_IDENTITY() as int)"; // Get inserted ID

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

### 4. UPDATE Query

```csharp
const string query = @"
    UPDATE Employees 
    SET Name = @Name, Department = @Department, Salary = @Salary 
    WHERE Id = @Id";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    // ExecuteAsync returns rows affected
    var rowsAffected = await connection.ExecuteAsync(query, new
    {
        Id = 1,
        Name = "John Updated",
        Department = "IT",
        Salary = 55000
    });
    return rowsAffected > 0; // true if updated
}
```

### 5. DELETE Query

```csharp
const string query = "DELETE FROM Employees WHERE Id = @Id";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var rowsAffected = await connection.ExecuteAsync(query, new { Id = 1 });
    return rowsAffected > 0; // true if deleted
}
```

### 6. Complex Query with JOIN

```csharp
const string query = @"
    SELECT e.Id, e.Name, e.Department, e.Salary, d.ManagerName
    FROM Employees e
    LEFT JOIN Departments d ON e.Department = d.Name
    WHERE e.Salary > @MinSalary
    ORDER BY e.Salary DESC";

using (IDbConnection connection = new SqlConnection(_connectionString))
{
    var employees = await connection.QueryAsync<Employee>(query, 
        new { MinSalary = 40000 });
    return employees;
}
```

---

## Testing the Integration

### 1. Test API Directly (Postman/Swagger)

Open: `https://localhost:5001/swagger`

Or use Postman:

**GET all employees:**
```
GET https://localhost:5001/api/employee
```

**Add employee:**
```
POST https://localhost:5001/api/employee
Content-Type: application/json

{
  "name": "Alice Johnson",
  "department": "Finance",
  "salary": 60000
}
```

**Delete employee:**
```
DELETE https://localhost:5001/api/employee/1
```

### 2. Test from React Console

```javascript
// In browser console
fetch('https://localhost:5001/api/employee')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## Common Issues & Solutions

### Issue 1: CORS Error

**Error:** "Access to XMLHttpRequest has been blocked by CORS policy"

**Solution:** Check CORS is enabled in `Program.cs`:
```csharp
options.WithOrigins("http://localhost:3000")
```

### Issue 2: Connection String Error

**Error:** "Connection string not found"

**Solution:** Verify `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=EmployeeDB;Trusted_Connection=true;Encrypt=false;"
  }
}
```

### Issue 3: SQL Server Not Running

**Error:** "Cannot connect to server"

**Solution:**
```bash
# Check SQL Server is running
sqlcmd -S . -E -Q "SELECT @@VERSION"
```

### Issue 4: SSL Certificate Error

**Temp Solution (Development):**
```javascript
// Add to fetch
fetch(url, {
  method: 'POST',
  headers: {...},
  ...
  // For local HTTPS
});
```

---

## Performance Optimization

### 1. Add Pagination

API:
```csharp
[HttpGet("page/{pageNumber}/{pageSize}")]
public async Task<ActionResult> GetEmployeesPaged(int pageNumber, int pageSize)
{
    const string query = @"
        SELECT * FROM Employees 
        ORDER BY Id
        OFFSET @Skip ROWS FETCH NEXT @PageSize ROWS ONLY";
    
    using (var connection = new SqlConnection(_connectionString))
    {
        var employees = await connection.QueryAsync<Employee>(query, new
        {
            Skip = (pageNumber - 1) * pageSize,
            PageSize = pageSize
        });
        return Ok(new { data = employees, pageNumber, pageSize });
    }
}
```

### 2. Add Caching

```csharp
// Cache employee list for 5 minutes
private static readonly MemoryCache _cache = new MemoryCache(new MemoryCacheOptions());

public async Task<IEnumerable<Employee>> GetAllEmployeesAsync()
{
    const string cacheKey = "allEmployees";
    
    if (_cache.TryGetValue(cacheKey, out IEnumerable<Employee>? employees))
        return employees!;
    
    // ... get from database
    _cache.Set(cacheKey, employees, TimeSpan.FromMinutes(5));
    return employees;
}
```

---

## Next Steps

1. ✅ Setup SQL Server database
2. ✅ Run .NET Core API
3. ✅ Update React components with API calls
4. ✅ Test integration
5. Add authentication
6. Add validation
7. Deploy to production
