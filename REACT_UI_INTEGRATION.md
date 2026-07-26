# React UI Integration with Stored Procedures

## Overview

The React frontend has been completely updated to integrate with the .NET Core API backend that uses SQL Server stored procedures for all CRUD operations. This document explains the architecture and how everything works together.

## Architecture Flow

```
React Component
    ↓
Redux Store (State Management)
    ↓
API Service (employeeApiService.js)
    ↓
HTTP Request to .NET API
    ↓
EmployeeService (C#)
    ↓
Dapper + SQL Server Stored Procedures
    ↓
Database
```

## Updated Components

### 1. **EmployeeList.js**
The main employee list component with advanced filtering and statistics.

**Features:**
- Fetch all employees on component mount
- Filter by department using dropdown
- View salary statistics by department
- Delete employees with confirmation
- Auto-refresh functionality
- Loading and error states

**Key Methods:**
```javascript
// Fetches employees from sp_GetAllEmployees
loadEmployees() - Loads all employees

// Filters employees by department via sp_GetEmployeesByDepartment
handleFilterByDepartment(dept) - Filters by selected department

// Displays statistics from sp_GetSalaryStatistics
handleShowStatistics() - Shows salary analytics

// Deletes employee via sp_DeleteEmployee
handleDelete(id) - Removes employee from both API and Redux
```

**Redux Integration:**
- Uses `useSelector` to read employees from Redux store
- Uses `useDispatch` to update store after API calls
- Clears store before loading filtered data

### 2. **AddEmployee.js**
Form component for creating new employees via stored procedure.

**Features:**
- Form validation
- API call to create employee (sp_AddEmployee)
- Disabled state during submission
- Loading indicator on button
- Redux store update after successful creation

**Stored Procedure Integration:**
```javascript
const newEmployee = await createEmployee({
  name: formData.name,
  department: formData.department,
  salary: parseFloat(formData.salary),
  createdDate: new Date().toISOString()
});
```

The API backend executes `sp_AddEmployee` and returns the new employee with auto-generated ID.

### 3. **EmployeeApiService.js**
Central service for all API communication.

**Available Functions:**
```javascript
// Get all employees - calls sp_GetAllEmployees
fetchAllEmployees()

// Get single employee - calls sp_GetEmployeeById
fetchEmployeeById(id)

// Create new employee - calls sp_AddEmployee
createEmployee(employee)

// Update employee - calls sp_UpdateEmployee
updateEmployeeAPI(id, employee)

// Delete employee - calls sp_DeleteEmployee
deleteEmployee(id)

// Search by name - calls sp_SearchEmployeesByName
searchEmployees(searchTerm)

// Filter by department - calls sp_GetEmployeesByDepartment
getEmployeesByDepartment(department)

// Get statistics - calls sp_GetSalaryStatistics
getSalaryStatistics()
```

### 4. **Redux Store**
Updated to handle API-driven state management.

**Actions:**
- `ADD_EMPLOYEE` - Add employee to store
- `REMOVE_EMPLOYEE` - Remove from store
- `UPDATE_EMPLOYEE` - Update employee details
- `SET_LOADING` - Set loading state
- `CLEAR_EMPLOYEES` - Clear all employees (used when filtering)

**Initial State:**
```javascript
{
  employees: [],  // Loaded from API, not hardcoded
  isLoading: false
}
```

## Stored Procedures Called

### From Frontend Actions:

| Action | Stored Procedure | Endpoint |
|--------|-----------------|----------|
| List All | `sp_GetAllEmployees` | GET /api/employee |
| Get One | `sp_GetEmployeeById` | GET /api/employee/{id} |
| Create | `sp_AddEmployee` | POST /api/employee |
| Update | `sp_UpdateEmployee` | PUT /api/employee/{id} |
| Delete | `sp_DeleteEmployee` | DELETE /api/employee/{id} |
| Search | `sp_SearchEmployeesByName` | GET /api/employee/search/{term} |
| Filter Dept | `sp_GetEmployeesByDepartment` | GET /api/employee/department/{dept} |
| Stats | `sp_GetSalaryStatistics` | GET /api/employee/statistics |

## UI Features

### Employee List View
- **Columns:** ID, Name, Department, Salary, Created Date, Actions
- **Filter Dropdown:** Select department to filter
- **Statistics Button:** Shows avg/min/max salary by department
- **Refresh Button:** Reload all employees
- **Delete Button:** Remove employee with confirmation

### Statistics Modal
- **Department** - Unique department names
- **Count** - Number of employees in department
- **Avg Salary** - Average salary (formatted to 2 decimals)
- **Min Salary** - Minimum salary in department
- **Max Salary** - Maximum salary in department
- **Total Salary** - Total payroll for department

### Add Employee Form
- **Name Field** - Required text input
- **Department Field** - Required text input
- **Salary Field** - Required number input (min 0, decimal step 0.01)
- **Submit Button** - Shows "Adding..." during API call
- **Auto Clear** - Form clears after successful submission

## Styling

The app now features:
- **Modern Gradient Design** - Purple gradient background
- **Enhanced Visual Hierarchy** - Better spacing and sizing
- **Responsive Layout** - Works on mobile, tablet, desktop
- **Interactive Elements** - Hover effects, transitions
- **Professional Color Scheme** - Purple (#667eea) primary color
- **Data Visualization** - Color-coded columns, badges for filters

## API Configuration

**Base URL:**
```javascript
const API_BASE_URL = 'https://localhost:5001/api/employee';
```

**CORS Requirements:**
The .NET API must have CORS enabled to accept requests from React development server.

## Error Handling

All API calls include try-catch blocks:
```javascript
try {
  const data = await fetchAllEmployees();
  // Handle success
} catch (err) {
  // Display error message
  setError(err.message);
}
```

## Loading States

- **Component Mount** - Shows "Loading employees..."
- **During API Call** - Button shows "Adding..."
- **Filter Changes** - Shows loading state while fetching
- **Error Display** - Red error banner with message

## Testing the Integration

### Step 1: Start the Database
```sql
-- Run CreateDatabase.sql in SQL Server Management Studio
-- Creates all stored procedures and sample data
```

### Step 2: Start the .NET API
```bash
cd EmployeeAPI
dotnet run
```

API should be running on `https://localhost:5001`

### Step 3: Install React Dependencies
```bash
npm install
```

### Step 4: Start React Dev Server
```bash
npm start
```

React should open at `http://localhost:3000`

### Step 5: Test Features
1. **List:** See employees load from database
2. **Add:** Create new employee via form
3. **Filter:** Select department to filter
4. **Statistics:** View salary analytics by department
5. **Delete:** Remove employee with confirmation

## Data Flow Example

### Creating an Employee:
```
User fills form → Submits → AddEmployee.js
  ↓
createEmployee(employeeData) called
  ↓
POST /api/employee with JSON
  ↓
EmployeeController.Post() called
  ↓
EmployeeService.AddEmployeeAsync() called
  ↓
Executes: sp_AddEmployee with parameters
  ↓
SQL outputs new employee ID via SCOPE_IDENTITY()
  ↓
Returns ApiResponse with new employee
  ↓
React dispatch addEmployee() to Redux
  ↓
UI updates with new employee in list
```

### Filtering by Department:
```
User selects department → handleFilterByDepartment() called
  ↓
Clear Redux store
  ↓
getEmployeesByDepartment(dept) API call
  ↓
GET /api/employee/department/IT
  ↓
EmployeeController.GetByDepartment() called
  ↓
EmployeeService.GetEmployeesByDepartmentAsync() called
  ↓
Executes: sp_GetEmployeesByDepartment with @Department parameter
  ↓
Returns filtered employees
  ↓
Dispatch each to Redux store
  ↓
UI updates showing only filtered employees
```

## Security Features

### Input Validation
- **Frontend:** HTML5 validation (required, min, step)
- **Backend:** Parameter validation in service layer
- **Database:** Stored procedures prevent SQL injection via parameterized queries

### Parameter Binding
All stored procedure calls use Dapper's `DynamicParameters` for safe binding:
```csharp
var parameters = new DynamicParameters();
parameters.Add("@Id", id);
var result = await connection.QueryAsync<Employee>(
    "sp_GetEmployeeById", 
    parameters,
    commandType: CommandType.StoredProcedure
);
```

## Performance Optimizations

1. **Stored Procedures** - Compiled SQL, faster execution
2. **Dapper ORM** - Lightweight mapping, minimal overhead
3. **Redux Caching** - Avoid unnecessary API calls
4. **React Memoization** - Prevent unnecessary re-renders
5. **Loading States** - Better UX during data fetching

## Debugging

### Check Console Logs
```javascript
// API service logs all requests
console.log('Error fetching employees:', error);
```

### Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Perform action
4. Check request/response of /api/employee calls

### Check Redux State
Install Redux DevTools browser extension to inspect state changes.

### Check Backend Logs
.NET API logs all stored procedure calls:
```csharp
_logger.LogInformation($"Executing sp_GetAllEmployees");
```

## Future Enhancements

- [ ] Edit/Update UI for modifying employees
- [ ] Search box for real-time filtering
- [ ] Export to CSV/Excel
- [ ] Pagination for large datasets
- [ ] Bulk operations
- [ ] User authentication
- [ ] Audit logging
- [ ] Advanced analytics dashboard

## Troubleshooting

**Issue: CORS Error**
```
Solution: Ensure .NET API has CORS enabled for localhost:3000
```

**Issue: API returns 404**
```
Solution: Check if API is running on https://localhost:5001
```

**Issue: Data not loading**
```
Solution: Check browser console for errors, verify stored procedures exist
```

**Issue: Adding employee fails**
```
Solution: Check form validation, verify database permissions
```

## File Locations

- **React Components:** `/src/components/`
  - `AddEmployee.js` - Add employee form
  - `EmployeeList.js` - List and filter employees
- **Redux:** `/src/redux/`
  - `store.js` - Redux store setup
  - `employeeActions.js` - Action creators
  - `employeeReducer.js` - State reducer
- **Services:** `/src/services/`
  - `employeeApiService.js` - API communication
- **Styling:** `/src/App.css` - Global styles

## Summary

The React frontend is now fully integrated with the stored procedure-based backend. All CRUD operations flow through the .NET API to SQL Server, providing:

✅ **Type Safety** - C# backend with strong typing
✅ **Security** - SQL injection prevention via stored procedures
✅ **Performance** - Compiled SQL execution
✅ **Maintainability** - Centralized database logic
✅ **Scalability** - Enterprise-ready architecture
✅ **User Experience** - Modern, responsive UI with loading states
