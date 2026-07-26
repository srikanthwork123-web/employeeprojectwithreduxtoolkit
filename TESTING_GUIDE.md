# 🧪 Testing & Validation Guide

## Complete Testing Workflow

This guide walks you through testing every feature of the Employee Management System.

---

## Phase 1: Database Setup

### Step 1.1: Verify SQL Server Installation
```powershell
# Open Command Prompt or PowerShell
# Check if SQL Server is running
sqlcmd -S localhost -U sa -P <your_password> -Q "SELECT @@VERSION"
```

If successful, you should see SQL Server version information.

### Step 1.2: Execute Database Script
```sql
1. Open SQL Server Management Studio (SSMS)
2. Connect to your SQL Server instance
3. Open file: f:\employeeproject\EmployeeAPI\Database\CreateDatabase.sql
4. Select all (Ctrl+A)
5. Execute (F5 or Ctrl+Shift+E)
6. Verify: Should see "Command(s) completed successfully"
```

### Step 1.3: Verify Database Objects
```sql
-- Run this query in SSMS to verify everything was created
SELECT name FROM sys.tables WHERE name = 'Employees';
-- Should return: Employees

SELECT name FROM sys.procedures WHERE name LIKE 'sp_%';
-- Should return: 10 stored procedures
```

**Expected Output:**
```
sp_AddEmployee
sp_DeleteAllEmployees
sp_DeleteEmployee
sp_GetAllEmployees
sp_GetEmployeeById
sp_GetEmployeesByDepartment
sp_GetEmployeeCount
sp_GetSalaryStatistics
sp_SearchEmployeesByName
sp_UpdateEmployee
```

### Step 1.4: Verify Sample Data
```sql
SELECT * FROM Employees;
-- Should return 3 sample employees
```

**Expected Output:**
```
Id | Name           | Department | Salary | CreatedDate
1  | John Doe       | IT         | 75000  | 2024-01-15
2  | Jane Smith     | HR         | 65000  | 2024-01-16
3  | Mike Johnson   | Sales      | 70000  | 2024-01-17
```

✅ **Database Ready!**

---

## Phase 2: Backend API Testing

### Step 2.1: Start the .NET API
```powershell
# Navigate to project folder
cd f:\employeeproject\EmployeeAPI

# Run the API
dotnet run

# Expected output:
# info: Microsoft.Hosting.Lifetime[14]
#   Now listening on: https://localhost:5001
#   Now listening on: http://localhost:5000
```

Let the API run in the terminal. Keep this window open.

### Step 2.2: Test API with Postman or Browser

**Test 1: Get All Employees**
```
Method: GET
URL: https://localhost:5001/api/employee
Expected: 200 OK
Response: 
{
  "success": true,
  "data": [
    { "id": 1, "name": "John Doe", "department": "IT", "salary": 75000, ... },
    { "id": 2, "name": "Jane Smith", "department": "HR", "salary": 65000, ... },
    { "id": 3, "name": "Mike Johnson", "department": "Sales", "salary": 70000, ... }
  ]
}
```

**Test 2: Get Single Employee**
```
Method: GET
URL: https://localhost:5001/api/employee/1
Expected: 200 OK
Response:
{
  "success": true,
  "data": { "id": 1, "name": "John Doe", "department": "IT", ... }
}
```

**Test 3: Get Salary Statistics**
```
Method: GET
URL: https://localhost:5001/api/employee/statistics
Expected: 200 OK
Response:
{
  "success": true,
  "data": [
    { "department": "IT", "employeeCount": 1, "averageSalary": 75000, ... },
    { "department": "HR", "employeeCount": 1, "averageSalary": 65000, ... },
    { "department": "Sales", "employeeCount": 1, "averageSalary": 70000, ... }
  ]
}
```

**Test 4: Filter by Department**
```
Method: GET
URL: https://localhost:5001/api/employee/department/IT
Expected: 200 OK
Response:
{
  "success": true,
  "data": [ { "id": 1, "name": "John Doe", "department": "IT", ... } ]
}
```

**Test 5: Search by Name**
```
Method: GET
URL: https://localhost:5001/api/employee/search/john
Expected: 200 OK
Response:
{
  "success": true,
  "data": [ { "id": 1, "name": "John Doe", "department": "IT", ... } ]
}
```

**Test 6: Create Employee**
```
Method: POST
URL: https://localhost:5001/api/employee
Headers: Content-Type: application/json
Body:
{
  "name": "Sarah Williams",
  "department": "Finance",
  "salary": 72000
}
Expected: 200 OK or 201 Created
Response:
{
  "success": true,
  "data": {
    "id": 4,
    "name": "Sarah Williams",
    "department": "Finance",
    "salary": 72000,
    "createdDate": "2024-01-20T10:30:00"
  }
}
```

**Test 7: Update Employee**
```
Method: PUT
URL: https://localhost:5001/api/employee/4
Headers: Content-Type: application/json
Body:
{
  "id": 4,
  "name": "Sarah Williams",
  "department": "Finance",
  "salary": 75000
}
Expected: 200 OK
Response:
{
  "success": true,
  "data": { ... updated employee ... }
}
```

**Test 8: Delete Employee**
```
Method: DELETE
URL: https://localhost:5001/api/employee/4
Expected: 200 OK
Response:
{
  "success": true,
  "data": { }
}
```

✅ **API Endpoints Verified!**

---

## Phase 3: Frontend Setup & Testing

### Step 3.1: Install React Dependencies
```powershell
# From root directory (f:\employeeproject)
npm install

# Expected: npm WARN (usually harmless)
# Should complete with "added X packages"
```

### Step 3.2: Start React Development Server
```powershell
# From root directory (f:\employeeproject)
npm start

# Expected:
# Compiled successfully!
# Local:   http://localhost:3000
# Browser should open automatically
```

If browser doesn't open, manually go to: `http://localhost:3000`

### Step 3.3: Browser Console Check
```javascript
1. Open DevTools (F12)
2. Go to Console tab
3. You should see NO red errors
4. May see yellow warnings (safe to ignore)
5. Check Network tab for API calls
```

✅ **Frontend Running!**

---

## Phase 4: Feature Testing

### Test Feature 1: Load Employees List ✅
```
Expected Behavior:
1. Page loads showing "Loading employees..."
2. After ~1 second, shows table of 3 employees
3. Columns: ID, Name, Department, Salary, Created, Action
4. Shows summary "Total Employees: 3"
5. Shows average salary calculation

Verification:
- Check DevTools Network tab
- Should see GET /api/employee request
- Status: 200
- Response contains 3 employees
```

### Test Feature 2: Add New Employee ✅
```
Steps:
1. Fill form:
   - Name: "Alice Brown"
   - Department: "Marketing"
   - Salary: 68000
2. Click "Add Employee" button
3. Button shows "Adding..." briefly
4. Success alert appears
5. Form clears
6. New employee appears in table

Verification:
- Check Network tab
- Should see POST /api/employee
- Status: 200
- New employee has auto-generated ID
- Stored in database (verify in SSMS)
```

### Test Feature 3: Filter by Department ✅
```
Steps:
1. Click "Filter by Department" dropdown
2. Select "IT"
3. Table updates showing only IT department
4. Shows "Filtered: IT" badge

Verification:
- Should see GET /api/employee/department/IT
- Status: 200
- Only 1 employee (John Doe) shows
- Total changes to 1
```

### Test Feature 4: View Statistics ✅
```
Steps:
1. Click "📊 View Statistics" button
2. Statistics modal appears above table
3. Shows table with columns:
   - Department
   - Count
   - Avg Salary
   - Min Salary
   - Max Salary
   - Total Salary
4. Shows all departments (IT, HR, Sales, Marketing)

Verification:
- Check Network tab
- Should see GET /api/employee/statistics
- Status: 200
- Numbers match your data
- Click "✕ Close" to hide
```

### Test Feature 5: Refresh Data ✅
```
Steps:
1. Add another employee from Postman
2. Click "🔄 Refresh" button
3. New employee appears in list

Verification:
- Should fetch fresh data
- GET /api/employee called
- New data loaded into Redux
```

### Test Feature 6: Delete Employee ✅
```
Steps:
1. Click any "🗑️ Delete" button
2. Confirmation dialog appears
3. Click OK to confirm
4. Employee disappears from list
5. Total count decreases

Verification:
- Check Network tab
- Should see DELETE /api/employee/{id}
- Status: 200
- Employee removed from table
- Verify in database: SELECT * FROM Employees
```

### Test Feature 7: Filter Dropdown Updates ✅
```
Expected:
1. Department dropdown shows all departments
2. Departments update dynamically when employees added/deleted
3. Selecting "All Departments" reloads all employees

Verification:
- Add employee to new department
- Refresh page
- New department appears in dropdown
```

### Test Feature 8: Error Handling ✅
```
Steps:
1. Stop the .NET API
2. Try to load employees
3. Error message appears:
   "Error: Failed to load employees"
4. Start API again
5. Click refresh to retry

Verification:
- Error displays in red
- No page crash
- Can recover gracefully
```

---

## Phase 5: Redux State Verification

### Check Redux Store
```javascript
// In Browser DevTools Console
// (if Redux DevTools extension installed)

1. Install Redux DevTools browser extension
2. Open DevTools
3. Go to Redux tab
4. Perform actions (add, delete, filter)
5. Watch state changes in real-time

Expected:
- employees array updates
- shows all employee objects
- clears/rebuilds on filter
- removes on delete
```

---

## Phase 6: Database Verification

### Verify Data Persistence
```sql
-- In SSMS, run after each test

-- Check all employees
SELECT * FROM Employees ORDER BY Id;

-- Check specific department
SELECT * FROM Employees WHERE Department = 'IT';

-- Get statistics
SELECT 
  Department,
  COUNT(*) as EmployeeCount,
  AVG(Salary) as AvgSalary,
  MIN(Salary) as MinSalary,
  MAX(Salary) as MaxSalary,
  SUM(Salary) as TotalSalary
FROM Employees
GROUP BY Department
ORDER BY Department;
```

---

## Phase 7: Network Request Verification

### Inspect Network Calls
```
1. Open DevTools (F12)
2. Go to Network tab
3. Clear existing requests
4. Perform each action
5. Observe network activity

Expected Requests:
✅ GET /api/employee (load list)
✅ GET /api/employee/statistics (statistics)
✅ GET /api/employee/department/{dept} (filter)
✅ POST /api/employee (create)
✅ DELETE /api/employee/{id} (delete)

All should have:
- Status: 200
- Response Type: json
- Response has "success": true
```

---

## Phase 8: Performance Testing

### Load Testing
```
Steps:
1. Create 20+ employees via Postman
2. Click refresh in React app
3. Observe load time

Expected:
- Should load in < 2 seconds
- No UI lag
- Smooth scrolling
```

### Storage Testing
```
Steps:
1. Add and delete many employees
2. Monitor browser memory (DevTools)
3. Check no memory leaks

Expected:
- Memory stable after 2 seconds
- No increasing memory usage
- Redux store doesn't grow excessively
```

---

## Phase 9: Responsive Design Testing

### Mobile View
```
Steps:
1. Press F12 to open DevTools
2. Click mobile icon (top-left of viewport)
3. Select iPhone 12 or similar
4. Test all features

Expected:
- Layout adapts to smaller screen
- Form fields stack vertically
- Table scrollable horizontally
- Buttons remain accessible
```

### Tablet View
```
1. Select iPad or similar in DevTools
2. Verify form is side-by-side with list
3. All controls accessible
```

### Desktop View
```
1. Toggle device toolbar off
2. Expand to full width
3. Verify two-column layout
4. Professional appearance
```

---

## Phase 10: Data Validation Testing

### Form Validation
```
Test 1: Empty name field
- Don't fill name
- Try to submit
- Should show browser validation

Test 2: Invalid salary
- Enter negative salary
- Should not accept (min="0")

Test 3: Zero salary
- Enter "0"
- Should accept (valid but low)

Test 4: Decimal salary
- Enter "50000.50"
- Should accept and store
```

### API Validation
```
Test with Postman:

Test 1: Missing required field
- POST without name
- Should get 400 Bad Request

Test 2: Invalid ID
- GET /api/employee/99999
- Should get 404 Not Found or empty

Test 3: Invalid department
- GET /api/employee/department/INVALID
- Should get empty array (OK)
```

---

## Phase 11: Security Testing

### SQL Injection Test
```
In search box, try:
"John'; DROP TABLE Employees; --"

Expected:
- No error
- Safe parameterized query
- No data loss
- Treated as literal text
```

### XSS Test
```
In name field, try:
"<script>alert('xss')</script>"

Expected:
- Submitted and stored
- Rendered as text, not executed
- No script runs
```

---

## Phase 12: Browser Compatibility

Test in multiple browsers:
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari (if on Mac)

Expected: Works identically in all

---

## Quick Checklist

### Setup Phase
- [ ] SQL Server running
- [ ] Database script executed
- [ ] Sample data loaded (3 employees)
- [ ] 10 stored procedures created

### API Phase
- [ ] .NET API starts without errors
- [ ] All 8 endpoints respond with 200
- [ ] Sample data loads via API
- [ ] Create endpoint returns new ID

### Frontend Phase
- [ ] npm install completes
- [ ] npm start opens browser
- [ ] No console errors
- [ ] Page displays employees

### Feature Testing
- [ ] Load employees list ✅
- [ ] Add new employee ✅
- [ ] Filter by department ✅
- [ ] View statistics ✅
- [ ] Refresh data ✅
- [ ] Delete employee ✅
- [ ] Department dropdown updates ✅
- [ ] Error handling works ✅

### Data Phase
- [ ] Data persists in database
- [ ] CRUD operations reflected in DB
- [ ] Statistics calculated correctly
- [ ] Department filtering accurate

### Production Ready
- [ ] No console errors
- [ ] All features working
- [ ] Responsive on mobile
- [ ] Fast loading (< 2 sec)
- [ ] No memory leaks
- [ ] Error handling graceful

---

## Troubleshooting During Testing

| Issue | Fix |
|-------|-----|
| API returns 404 | Ensure dotnet run is executing |
| Employees not loading | Check DevTools Network for failed requests |
| Delete not working | Verify DELETE endpoint is configured |
| Statistics button errors | Ensure /statistics endpoint exists |
| Form won't submit | Check browser console for errors |
| Styling looks broken | Clear browser cache (Ctrl+Shift+Delete) |

---

## Success Criteria

✅ **You know the system is working when:**

1. ✅ Employee list loads immediately on page open
2. ✅ You can add a new employee and see it in the list
3. ✅ You can filter by department
4. ✅ Statistics show correct calculations
5. ✅ You can delete employees
6. ✅ All data persists in database
7. ✅ No console errors appear
8. ✅ Works on mobile view

---

## Next Steps After Testing

Once all tests pass:

1. ✅ Document any customizations
2. ✅ Backup database
3. ✅ Consider authentication layer
4. ✅ Plan deployment strategy
5. ✅ Set up monitoring

---

**Testing Complete! System is Production Ready! 🎉**
