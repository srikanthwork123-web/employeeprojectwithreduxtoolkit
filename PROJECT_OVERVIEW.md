# Employee Management System - Complete Project Overview

## 🎯 Project Structure

Your project now has **TWO main parts**:

### 1. **Frontend** (React + Redux)
- Location: `f:\employeeproject\src\`
- Port: `http://localhost:3000`
- Components: AddEmployee, EmployeeList
- State Management: Redux with Actions & Reducer

### 2. **Backend** (.NET Core 8.0 API)
- Location: `f:\employeeproject\EmployeeAPI\`
- Port: `https://localhost:5001`
- Database: SQL Server
- ORM: Dapper for data access

---

## 📁 Complete File Structure

```
f:\employeeproject\
│
├── Frontend Files
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddEmployee.js          ✅ Form to add employees
│   │   │   └── EmployeeList.js         ✅ Display employees
│   │   ├── redux/
│   │   │   ├── employeeActions.js      ✅ Redux actions
│   │   │   ├── employeeReducer.js      ✅ Redux reducer
│   │   │   └── store.js                ✅ Redux store
│   │   ├── services/
│   │   │   └── employeeApiService.js   ✅ API calls to backend
│   │   ├── App.js                      ✅ Main component
│   │   ├── App.css                     ✅ Styling
│   │   └── index.js                    ✅ Entry point
│   ├── public/
│   │   └── index.html                  ✅ HTML template
│   ├── package.json                    ✅ Dependencies
│   ├── README.md                       📖 Project info
│   ├── INTEGRATION_GUIDE.md            📖 How to integrate
│   └── QUICK_START.md                  📖 5-min setup
│
└── Backend Files
    └── EmployeeAPI/
        ├── Controllers/
        │   └── EmployeeController.cs   ✅ API endpoints
        ├── Services/
        │   ├── EmployeeService.cs      ✅ Dapper queries
        │   └── IEmployeeService.cs     ✅ Service interface
        ├── Models/
        │   ├── Employee.cs             ✅ Employee entity
        │   └── ApiResponse.cs          ✅ Response wrapper
        ├── Database/
        │   └── CreateDatabase.sql      ✅ SQL script
        ├── Properties/
        ├── EmployeeAPI.csproj          ✅ Project file
        ├── Program.cs                  ✅ App setup
        ├── appsettings.json            ✅ Config
        ├── appsettings.Development.json✅ Dev config
        └── README.md                   📖 API documentation
```

---

## 🚀 Quick Start

### Option 1: Local Development (Recommended)

**Terminal 1 - Start API:**
```bash
cd EmployeeAPI
dotnet run
```

**Terminal 2 - Start React:**
```bash
npm start
```

**Terminal 3 - Setup Database (One-time):**
```bash
# In SQL Server Management Studio
Execute: EmployeeAPI/Database/CreateDatabase.sql
```

### Option 2: Docker (Optional)

Create Dockerfile for containerization

---

## 📊 Technology Stack

### Frontend
- **React** 18.0 - UI library
- **Redux** 4.2 - State management
- **CSS** - Styling

### Backend
- **.NET Core** 8.0 - Framework
- **Dapper** 2.0 - ORM
- **SQL Server** - Database
- **Swagger** - API documentation

---

## 🔄 Data Flow

### Adding an Employee

```
User Form Input
    ↓
React Component (AddEmployee.js)
    ↓
dispatch(addEmployee)
    ↓
API Call: POST /api/employee
    ↓
.NET Controller: EmployeeController.cs
    ↓
EmployeeService.cs → Dapper Query
    ↓
SQL Server Database Insert
    ↓
Return New ID
    ↓
Redux Update
    ↓
React Re-render
    ↓
Employee List Updates
```

### Retrieving Employees

```
Component Mount
    ↓
useSelector(state => state.employees)
    ↓
API Call: GET /api/employee
    ↓
EmployeeService.cs → Dapper Query
    ↓
SQL Server Select
    ↓
Return Employee Array
    ↓
Redux Store Update
    ↓
Component Re-render with Data
```

---

## 💾 Database Schema

```sql
CREATE TABLE Employees
(
    Id INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Department NVARCHAR(100) NOT NULL,
    Salary DECIMAL(10, 2) NOT NULL,
    CreatedDate DATETIME NOT NULL DEFAULT GETUTCDATE()
);
```

**Sample Data:**
| ID | Name | Department | Salary |
|---|---|---|---|
| 1 | John Doe | IT | 50000 |
| 2 | Jane Smith | HR | 45000 |
| 3 | Mike Johnson | Sales | 55000 |
| 4 | Sarah Williams | IT | 60000 |
| 5 | Robert Brown | Finance | 52000 |

---

## 🔌 API Endpoints

### Get All
```
GET /api/employee
Response:
{
  "success": true,
  "data": [
    { "id": 1, "name": "John", "department": "IT", "salary": 50000 }
  ]
}
```

### Get by ID
```
GET /api/employee/1
```

### Create
```
POST /api/employee
Body:
{
  "name": "Tom Wilson",
  "department": "Marketing",
  "salary": 48000
}
```

### Update
```
PUT /api/employee/1
Body:
{
  "name": "Tom Updated",
  "department": "Marketing",
  "salary": 50000
}
```

### Delete
```
DELETE /api/employee/1
```

### Search
```
GET /api/employee/search/john
```

### By Department
```
GET /api/employee/department/IT
```

---

## 🛠️ Dapper Usage Examples

### Query All Records
```csharp
var query = "SELECT * FROM Employees";
using var connection = new SqlConnection(_connectionString);
var employees = await connection.QueryAsync<Employee>(query);
```

### Query Single Record
```csharp
var query = "SELECT * FROM Employees WHERE Id = @Id";
using var connection = new SqlConnection(_connectionString);
var employee = await connection.QueryFirstOrDefaultAsync<Employee>(query, new { Id = id });
```

### Insert
```csharp
var query = @"INSERT INTO Employees (Name, Department, Salary, CreatedDate) 
             VALUES (@Name, @Department, @Salary, @CreatedDate);
             SELECT CAST(SCOPE_IDENTITY() as int)";
using var connection = new SqlConnection(_connectionString);
var newId = await connection.QuerySingleAsync<int>(query, new { employee properties });
```

### Update
```csharp
var query = @"UPDATE Employees 
             SET Name = @Name, Department = @Department, Salary = @Salary 
             WHERE Id = @Id";
using var connection = new SqlConnection(_connectionString);
var rowsAffected = await connection.ExecuteAsync(query, parameters);
```

### Delete
```csharp
var query = "DELETE FROM Employees WHERE Id = @Id";
using var connection = new SqlConnection(_connectionString);
var rowsAffected = await connection.ExecuteAsync(query, new { Id = id });
```

---

## ✅ What's Included

### Ready to Use
- ✅ React components (Add & List)
- ✅ Redux store with actions & reducer
- ✅ .NET Core 8.0 API controller
- ✅ Dapper data access layer
- ✅ SQL Server database script
- ✅ API documentation (Swagger)
- ✅ CORS configuration
- ✅ Error handling
- ✅ Logging

### How to Use
- 📖 QUICK_START.md - 5-minute setup
- 📖 INTEGRATION_GUIDE.md - Detailed integration
- 📖 EmployeeAPI/README.md - API documentation
- 📖 README.md - Frontend documentation

---

## 🔐 Configuration

### Connection String
File: `EmployeeAPI/appsettings.json`
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=EmployeeDB;Trusted_Connection=true;Encrypt=false;"
}
```

### CORS Settings
File: `EmployeeAPI/Program.cs`
```csharp
options.WithOrigins("http://localhost:3000")
```

### API Base URL
File: `src/services/employeeApiService.js`
```javascript
const API_BASE_URL = 'https://localhost:5001/api/employee';
```

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| API not starting | Check .NET 8.0 SDK: `dotnet --version` |
| Database connection failed | Verify SQL Server running & connection string |
| CORS errors | Ensure React is on `http://localhost:3000` |
| 404 endpoints | Check endpoint spelling and HTTP method |
| SSL certificate error | Normal for local HTTPS - ignore or bypass |

---

## 📚 Learning Resources

### Redux
- [Redux Official Docs](https://redux.js.org/)
- [React-Redux Hooks](https://react-redux.js.org/api/hooks)

### Dapper
- [Dapper GitHub](https://github.com/DapperLib/Dapper)
- [Dapper Tutorial](https://www.learndapper.com/)

### .NET Core
- [Microsoft .NET Docs](https://learn.microsoft.com/dotnet/)
- [ASP.NET Core](https://learn.microsoft.com/aspnet/core/)

### React
- [React Official](https://react.dev/)
- [Create React App](https://create-react-app.dev/)

---

## 🎓 Key Concepts Learned

### Redux
- **Store** - Centralized state
- **Actions** - Describe events
- **Reducers** - Pure state transformations
- **useSelector** - Read state
- **useDispatch** - Send actions

### Dapper
- **QueryAsync** - Select query
- **QueryFirstOrDefaultAsync** - Single record
- **ExecuteAsync** - Insert/Update/Delete
- **Parameter binding** - SQL injection protection
- **Async/await** - Non-blocking operations

### .NET Core
- **Controllers** - API endpoints
- **Services** - Business logic
- **Dependency Injection** - Service registration
- **CORS** - Cross-origin requests
- **Configuration** - Settings management

---

## 🚀 Next Steps

1. ✅ Run both frontend and backend
2. ✅ Test all CRUD operations
3. Add Authentication (JWT)
4. Add Validation (Data Annotations)
5. Add Pagination
6. Add Caching (Redis)
7. Write Unit Tests
8. Deploy to Cloud (Azure/AWS)

---

## 📞 Support

For each component:
- **React Issues**: Check `src/` and console errors
- **API Issues**: Check Swagger at `https://localhost:5001/swagger`
- **Database Issues**: Check SQL Server Management Studio
- **Integration Issues**: See `INTEGRATION_GUIDE.md`

---

**Project is ready for development and learning!** 🎉

All files are documented with comments and examples. Start with `QUICK_START.md` for immediate execution.
