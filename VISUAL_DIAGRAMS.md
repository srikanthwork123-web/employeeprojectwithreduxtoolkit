# Visual Architecture & Diagrams

## 1. Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    CLIENT BROWSER                              │
│                  http://localhost:3000                          │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │           React Application (React 18)                    │ │
│  │  ┌─────────────────┬──────────────────────────────────┐  │ │
│  │  │ AddEmployee.js  │      EmployeeList.js            │  │ │
│  │  │ - Form         │  - Table Display                │  │ │
│  │  │ - Validation   │  - Delete Button                │  │ │
│  │  │ - API Call     │  - Lifecycle Hook               │  │ │
│  │  └────────┬────────┴───────────┬─────────────────────┘  │ │
│  │           │                    │                        │ │
│  │  useDispatch()          useSelector()                   │ │
│  │           │                    ▲                        │ │
│  │           ▼                    │                        │ │
│  │  ┌─────────────────────────────┴────────────────────┐  │ │
│  │  │         Redux Store State                        │  │ │
│  │  │ {                                                │  │ │
│  │  │   employees: [                                   │  │ │
│  │  │     {id:1, name:"John", dept:"IT", sal:50000},  │  │ │
│  │  │     {id:2, name:"Jane", dept:"HR", sal:45000}   │  │ │
│  │  │   ],                                             │  │ │
│  │  │   isLoading: false,                              │  │ │
│  │  │   error: null                                    │  │ │
│  │  │ }                                                │  │ │
│  │  └─────────────────┬──────────────────────────────┘  │ │
│  │                    │                                  │ │
│  │           Reducer + Actions                           │ │
│  │    (employeeActions.js)                               │ │
│  │    (employeeReducer.js)                               │ │
│  │                    │                                  │ │
│  │           dispatch(action)                            │ │
│  │                    │                                  │ │
│  │           {type, payload}                             │ │
│  └────────────────────┼──────────────────────────────────┘ │
│                       │                                    │
│        fetch() / axios API Call                            │
│        JSON over HTTP                                      │
└───────────────────────┼────────────────────────────────────┘
                        │
           HTTP/HTTPS (SSL/TLS)
                        │
┌───────────────────────▼────────────────────────────────────────┐
│              BACKEND SERVER                                   │
│          https://localhost:5001                               │
│  ┌───────────────────────────────────────────────────────┐   │
│  │  .NET Core 8.0 Application                             │   │
│  │  ┌─────────────────────────────────────────────────┐  │   │
│  │  │  EmployeeController                             │  │   │
│  │  │  [ApiController]                                │  │   │
│  │  │  Route: /api/employee                           │  │   │
│  │  │  ┌──────────────────────────────────────────┐  │  │   │
│  │  │  │ HttpGet() - Get all employees           │  │  │   │
│  │  │  │ HttpGet({id}) - Get by ID              │  │  │   │
│  │  │  │ HttpPost() - Add new employee          │  │  │   │
│  │  │  │ HttpPut({id}) - Update employee        │  │  │   │
│  │  │  │ HttpDelete({id}) - Delete employee     │  │  │   │
│  │  │  │ HttpGet(search/{term}) - Search        │  │  │   │
│  │  │  │ HttpGet(department/{dept}) - By Dept   │  │  │   │
│  │  │  └────────────┬─────────────────────────────┘  │  │   │
│  │  └───────────────┼────────────────────────────────┘  │   │
│  │                  │ (Calls)                            │   │
│  │  ┌───────────────▼────────────────────────────────┐  │   │
│  │  │  EmployeeService                               │  │   │
│  │  │  [IEmployeeService]                            │  │   │
│  │  │  Dependency Injected                           │  │   │
│  │  │  ┌───────────────────────────────────────────┐│  │   │
│  │  │  │ GetAllEmployeesAsync()                   ││  │   │
│  │  │  │ GetEmployeeByIdAsync(id)                 ││  │   │
│  │  │  │ AddEmployeeAsync(employee)               ││  │   │
│  │  │  │ UpdateEmployeeAsync(employee)            ││  │   │
│  │  │  │ DeleteEmployeeAsync(id)                  ││  │   │
│  │  │  │ SearchEmployeesByNameAsync(term)         ││  │   │
│  │  │  │ GetEmployeesByDepartmentAsync(dept)      ││  │   │
│  │  │  └────────────┬──────────────────────────────┘│  │   │
│  │  └───────────────┼──────────────────────────────┘  │   │
│  │                  │ (Uses Dapper)                     │   │
│  │  ┌───────────────▼──────────────────────────────┐  │   │
│  │  │  Dapper ORM                                  │  │   │
│  │  │  ┌──────────────────────────────────────┐   │  │   │
│  │  │  │ QueryAsync<T>(sql, parameters)      │   │  │   │
│  │  │  │ ExecuteAsync(sql, parameters)       │   │  │   │
│  │  │  │ Parameter Binding @Name, @Id        │   │  │   │
│  │  │  │ Connection Management               │   │  │   │
│  │  │  └────────────┬─────────────────────────┘   │  │   │
│  │  └───────────────┼────────────────────────────┘  │   │
│  │                  │ (T-SQL Queries)                │   │
│  │        Configuration (appsettings.json)           │   │
│  │        Connection String to SQL Server            │   │
│  └────────────────────┼─────────────────────────────┘   │
└───────────────────────┼────────────────────────────────────┘
                        │ SQL Queries
                        │ TCP/IP Protocol
                        │ Port 1433
                        │
┌───────────────────────▼────────────────────────────────────────┐
│           SQL SERVER DATABASE                                │
│           (Localhost or Remote)                               │
│  ┌───────────────────────────────────────────────────────┐   │
│  │  EmployeeDB Database                                 │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │  dbo.Employees Table                           │ │   │
│  │  │  ┌──────┬──────────┬──────────┬────────┐       │ │   │
│  │  │  │ Id   │ Name     │ Dept     │ Salary │       │ │   │
│  │  │  ├──────┼──────────┼──────────┼────────┤       │ │   │
│  │  │  │  1   │ John Doe │ IT       │ 50000  │       │ │   │
│  │  │  │  2   │ Jane     │ HR       │ 45000  │       │ │   │
│  │  │  │  3   │ Mike     │ Sales    │ 55000  │       │ │   │
│  │  │  └──────┴──────────┴──────────┴────────┘       │ │   │
│  │  │                                                 │ │   │
│  │  │  Indexes:                                       │ │   │
│  │  │  - IX_Employees_Name (for search)              │ │   │
│  │  │  - IX_Employees_Department (by department)     │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  └───────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────┘
```

---

## 2. Request-Response Flow

### GET Request (Retrieve All Employees)

```
CLIENT                          NETWORK                      SERVER                    DATABASE
┌─────────────┐
│   Browser   │
│  React App  │
└──────┬──────┘
       │
       │ 1. User loads page
       │    useEffect()
       │    useSelector()
       │
       │ 2. No data in Redux
       │    dispatch(addEmployee)
       │    await fetchAllEmployees()
       │
       │ 3. HTTP GET Request
       ├─────────────────────────>
       │ GET /api/employee         │
       │ Host: localhost:5001      │
       │ Accept: application/json  │
       │
       │                           4. EmployeeController
       │                              received request
       │
       │                           5. Call IEmployeeService
       │                              .GetAllEmployeesAsync()
       │
       │                           6. Dapper executes:
       │                              SELECT * FROM Employees
       │                              ┌──────────────────────┐
       │                              │ Connected to:        │
       │                              │ Server=.             │
       │                              │ Database=EmployeeDB  │
       │                              │ Using SqlConnection  │
       │                              └──────────────────────┘
       │                                   │
       │                                   │ Query
       │                                   ├──────────────>
       │                                   │
       │                                   │ Result Set:
       │                           7. <─────┤ [
       │                              Mapped to │   {Id:1, Name:John...},
       │                              List<Employee> │   {Id:2, Name:Jane...}
       │                                   │ ]
       │                           8. ApiResponse wrapped
       │                           {
       │                             success: true,
       │                             message: "...",
       │                             data: [...]
       │                           }
       │
       │                           9. Serialized to JSON
       │
       │ 4. HTTP 200 OK Response
       │ Content-Type: application/json
       |<─────────────────────────
       │ {
       │   "success": true,
       │   "message": "Employees retrieved successfully",
       │   "data": [
       │     {"id":1,"name":"John","department":"IT","salary":50000},
       │     {"id":2,"name":"Jane","department":"HR","salary":45000}
       │   ]
       │ }
       │
       │ 5. React processes response
       │    dispatch(addEmployee) for each
       │
       │ 6. Redux state updated
       │    employees: [...]
       │
       │ 7. Components re-render
       │    useSelector picks up new state
       │
┌──────┴──────┐
│   Display   │
│   Updated   │
│   List      │
└─────────────┘
```

### POST Request (Add Employee)

```
CLIENT                    API                        DATABASE
┌─────────────┐
│ User fills  │
│ form        │
└──────┬──────┘
       │
       │ Click "Add Employee"
       │ handleSubmit()
       │
       │ POST Request
       ├─────────────────────────>
       │ POST /api/employee
       │ Content-Type: application/json
       │ {
       │   "name": "Tom Wilson",
       │   "department": "Marketing",
       │   "salary": 48000
       │ }
       │
       │                       EmployeeController
       │                       Validation checks:
       │                       - Name not empty? ✓
       │                       - Department not empty? ✓
       │                       - Salary > 0? ✓
       │
       │                       EmployeeService.Add()
       │
       │                       Dapper executes:
       │                       INSERT INTO Employees
       │                       (Name, Department, Salary, CreatedDate)
       │                       VALUES (@Name, @Department, @Salary, @CreatedDate)
       │                       SELECT SCOPE_IDENTITY()
       │                              │
       │                              ├─────────────────>
       │                              │
       │                              │ Inserted
       │                              │ New ID: 6
       │                              │
       │                       <──────┤
       │
       │                       Response 201 Created
       │<─────────────────────
       │ {
       │   "success": true,
       │   "message": "Employee added successfully",
       │   "data": {
       │     "id": 6,
       │     "name": "Tom Wilson",
       │     "department": "Marketing",
       │     "salary": 48000
       │   }
       │ }
       │
       │ dispatch(addEmployee)
       │ Redux state updated
       │
       │ Form cleared
       │ List re-renders with new employee
       │
```

---

## 3. Redux State Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    REDUX STORE                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │  {                                                         │ │
│  │    employees: [                                            │ │
│  │      {id:1, name:"John", dept:"IT", salary:50000},        │ │
│  │      {id:2, name:"Jane", dept:"HR", salary:45000}         │ │
│  │    ],                                                      │ │
│  │    isLoading: false,                                       │ │
│  │    error: null                                             │ │
│  │  }                                                         │ │
│  └───────────────┬──────────────────────────────────────────┘ │
│                  │                                             │
│    ┌─────────────┴──────────────┬────────────────┐            │
│    │                            │                │            │
│    ▼ useSelector()              │                ▼            │
│ AddEmployee        EmployeeList │          Other Components   │
│ component          component    │                            │
│    │                │           │                            │
│    │                │           │                            │
│    ▼ (reads)        ▼ (reads)    ▼ (reads)                    │
│ employees    employees[]   isLoading                          │
│              (filtered)                                       │
└─────────────────────────────────────────────────────────────────┘
     │                │                           │
     │ dispatch       │ dispatch                  │
     │ (sends)        │ (sends)                   │
     │                │                           │
     ▼                ▼                           ▼
┌──────────────────────────────────────────────────────┐
│  ACTION TYPES                                        │
│  ┌───────────────────────────────────────────────┐  │
│  │ ADD_EMPLOYEE                                  │  │
│  │ {                                             │  │
│  │   type: "ADD_EMPLOYEE",                       │  │
│  │   payload: {id:3, name:"Mike", ...}          │  │
│  │ }                                             │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │ REMOVE_EMPLOYEE                              │  │
│  │ {                                             │  │
│  │   type: "REMOVE_EMPLOYEE",                    │  │
│  │   payload: 1                                  │  │
│  │ }                                             │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │ UPDATE_EMPLOYEE                              │  │
│  │ {                                             │  │
│  │   type: "UPDATE_EMPLOYEE",                    │  │
│  │   payload: {id:1, name:"John Updated", ...}  │  │
│  │ }                                             │  │
│  └───────────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────┐
│  REDUCER                                             │
│  function employeeReducer(state, action) {          │
│    switch(action.type) {                            │
│      case "ADD_EMPLOYEE":                           │
│        return {                                     │
│          ...state,                                 │
│          employees: [                              │
│            ...state.employees,                     │
│            action.payload                          │
│          ]                                         │
│        };                                          │
│                                                    │
│      case "REMOVE_EMPLOYEE":                       │
│        return {                                    │
│          ...state,                                │
│          employees: state.employees.filter(       │
│            e => e.id !== action.payload           │
│          )                                        │
│        };                                         │
│    }                                              │
│  }                                                │
└──────────────────────┬───────────────────────────────┘
                       │
                       ▼
              NEW STATE CREATED
                       │
              ┌────────┴────────┐
              ▼                 ▼
         Components        Components
         subscribed to     subscribed to
         state update      state update
              │                 │
              ▼                 ▼
         RE-RENDER          RE-RENDER
         with new data      with new data
```

---

## 4. Dapper Query Execution

```
┌──────────────────────────────────────────────────────────────┐
│  C# CODE: await connection.QueryAsync<Employee>(query, @Id)  │
└──────────────┬───────────────────────────────────────────────┘
               │
               ▼
    ┌────────────────────────────────────┐
    │  SQL Connection Created            │
    │  using SqlConnection()             │
    │  ConnectionString = "Server=..."   │
    └────────────────────────┬───────────┘
                             │
                             ▼
                ┌─────────────────────────────┐
                │  Connection Pooling        │
                │  (Reuses if available)     │
                │  TCP/IP to SQL Server      │
                │  Port 1433                 │
                └────────┬────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  SQL Query Prepared  │
              │  SELECT * FROM       │
              │  Employees WHERE     │
              │  Id = @Id            │
              └────────┬─────────────┘
                       │
                       ▼
            ┌─────────────────────────┐
            │  Parameters Bound       │
            │  @Id = 1               │
            │  (Type Safe)           │
            │  (SQL Injection Safe)  │
            └────────┬────────────────┘
                     │
                     ▼
          ┌──────────────────────────┐
          │  Query Executed          │
          │  on SQL Server           │
          │  Execution Plan Created  │
          │  Indexes Used            │
          └────────┬─────────────────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │  Result Set from Database        │
    │  ┌──────────────────────────────┐│
    │  │ Id │ Name │ Dept │ Salary  ││
    │  ├────┼──────┼──────┼─────────┤│
    │  │ 1  │ John │ IT   │ 50000   ││
    │  └────┴──────┴──────┴─────────┘│
    └────────────┬────────────────────┘
                 │
                 ▼
        ┌───────────────────────────┐
        │  Dapper Mapping           │
        │  ┌─────────────────────┐  │
        │  │ Employee Object     │  │
        │  │ ─────────────────── │  │
        │  │ Id: 1               │  │
        │  │ Name: "John"        │  │
        │  │ Department: "IT"    │  │
        │  │ Salary: 50000       │  │
        │  └─────────────────────┘  │
        └───────────────┬────────────┘
                        │
                        ▼
               ┌──────────────────┐
               │ IEnumerable<T>   │
               │ Returned to App  │
               │ for use          │
               └──────────────────┘
```

---

## 5. Component Lifecycle

```
┌─────────────────────────────────────────────────────┐
│  ADDEMPLOYEE COMPONENT LIFECYCLE                   │
└─────────────────────┬───────────────────────────────┘
                      │
          ┌───────────▼────────────┐
          │  Component Mounts      │
          │  render() called       │
          │  return JSX            │
          └───────────┬────────────┘
                      │
                      ▼
          ┌─────────────────────┐
          │  Show Empty Form    │
          │  - Name input       │
          │  - Department input │
          │  - Salary input     │
          │  - Submit button    │
          └─────────┬───────────┘
                    │
                    │ User Interaction
                    ▼
          ┌─────────────────────┐
          │ User fills form     │
          │ onChange events     │
          │ state updates       │
          │ formData object     │
          └─────────┬───────────┘
                    │
                    │ User clicks Submit
                    ▼
          ┌─────────────────────┐
          │ handleSubmit()      │
          │ called              │
          │ preventDefault()    │
          └─────────┬───────────┘
                    │
                    ▼
          ┌─────────────────────┐
          │ Validation          │
          │ Check all fields    │
          │ filled              │
          └──────┬──────────────┘
                 │
        ┌────────┴────────┐
        │ (Valid)         │ (Invalid)
        ▼                 ▼
     (Continue)      Show Error
                       Return
                    
                    │
                    ▼
          ┌─────────────────────┐
          │ setLoading(true)    │
          │ Show "Adding..."    │
          │ Disable button      │
          └─────────┬───────────┘
                    │
                    ▼
          ┌─────────────────────┐
          │ await               │
          │ addNewEmployee(emp) │
          │ HTTP POST to API    │
          └─────────┬───────────┘
                    │
        ┌───────────┴───────────┐
        │ (Success)  (Error)    │
        ▼                       ▼
      (Continue)           Show Error Message
                              setError()
        │                      Return
        │
        ▼
  ┌──────────────────┐
  │ Response data    │
  │ has new employee │
  │ with ID          │
  └────────┬─────────┘
           │
           ▼
  ┌──────────────────────┐
  │ dispatch(            │
  │  addEmployee(data)   │
  │ )                    │
  │ Redux Store updates  │
  └────────┬─────────────┘
           │
           ▼
  ┌──────────────────────────┐
  │ Connected Components    │
  │ (EmployeeList) detect   │
  │ Redux state change      │
  │ via useSelector()       │
  └────────┬─────────────────┘
           │
           ▼
  ┌──────────────────────────┐
  │ EmployeeList re-renders  │
  │ Shows new employee       │
  └────────┬─────────────────┘
           │
           ▼
  ┌──────────────────────────┐
  │ setLoading(false)        │
  │ Show "Add Employee" again│
  │ Enable button            │
  │ Clear form               │
  │ Show success message     │
  └──────────────────────────┘
```

---

## 6. Database Query Execution Plan

```
┌─────────────────────────────────────────────────────┐
│  QUERY: SELECT * FROM Employees WHERE Id = 1       │
└──────────────────┬────────────────────────────────┘
                   │
                   ▼
        ┌─────────────────────────┐
        │ SQL Parser              │
        │ - Syntax check          │
        │ - Validate statements   │
        └──────────┬──────────────┘
                   │
                   ▼
        ┌─────────────────────────┐
        │ Query Optimizer         │
        │ Creates execution plan  │
        │ Chooses best path       │
        └──────────┬──────────────┘
                   │
        ┌──────────┴──────────────┐
        │                         │
        ▼                         ▼
   ┌─────────┐           ┌──────────────┐
   │ Plan A  │           │ Plan B       │
   │ ─────── │           │ ─────────    │
   │ Full    │           │ Use Index    │
   │ Table   │           │ IX_Id        │
   │ Scan    │           │ (Faster)     │
   │ Cost:   │           │ Cost: 0.01   │
   │ 0.5     │           │ ◄ CHOSEN     │
   │         │           │              │
   └─────────┘           └──────────────┘
        │                    │
        │         ┌──────────▼─────┐
        │         │                │
        │         ▼                │
        │     ┌─────────────────┐  │
        │     │ Index Seek      │  │
        │     │ IX_Id           │  │
        │     │                 │  │
        │     │ ┌─────────────┐ │  │
        │     │ │ Index:      │ │  │
        │     │ │ Id = 1 ──ȸ  │ │  │
        │     │ │             │ │  │
        │     │ └────┬────────┘ │  │
        │     └──────┼──────────┘  │
        │            │             │
        │            ▼             │
        │      ┌──────────────┐    │
        │      │ RID Lookup   │    │
        │      │ Go to row    │    │
        │      │ in table     │    │
        │      └───┬──────────┘    │
        │          │               │
        │          ▼               │
        │   ┌──────────────────┐   │
        │   │ Fetch columns    │   │
        │   │ Id, Name,        │   │
        │   │ Department,      │   │
        │   │ Salary           │   │
        │   └────┬─────────────┘   │
        │        │                 │
        └────────┼─────────────────┘
                 │
                 ▼
        ┌────────────────────┐
        │ Result: 1 row      │
        │ ┌────────────────┐ │
        │ │ Id: 1          │ │
        │ │ Name: John Doe │ │
        │ │ Dept: IT       │ │
        │ │ Salary: 50000  │ │
        │ └────────────────┘ │
        └────┬───────────────┘
             │
             ▼
        Return to Dapper
        Map to Employee
        Return to App
```

---

## 7. Complete Request Timeline

```
TIME    CLIENT                 NETWORK              SERVER           DATABASE
────────────────────────────────────────────────────────────────────────────
T+0ms   User clicks button     
        handleSubmit()         
                                                   
T+5ms   Validation passes      
        setLoading(true)       
        Form disabled          
                                
T+10ms  fetch() called                             
        HTTP POST              
        Body: {emp data}       ──────────────────>
                                                   
T+50ms                                            Request received  
                                                  Deserialize JSON  
                                                  
T+55ms                                            Validation check  
                                                  All fields OK     
                                                  
T+60ms                                            EmployeeService  
                                                  .Add() called     
                                                  
T+65ms                                            Dapper prepares   
                                                  SQL query         
                                                  
T+70ms                                            SqlConnection     ──>
                                                  open              
                                                  
T+80ms                                                              SQL query
                                                                    executed
                                                                    INSERT
                                                                    IDENTITY
                                                                    <──
T+90ms                                            New ID: 6         
                                                  Create response   
                                                  
T+100ms                                           Serialize JSON    
        Response received                         Send response     <──
        HTTP 201 Created       <─────────────────
        {data...}             
        
T+105ms Parse JSON            
        const newEmployee      
        
T+110ms dispatch()            
        Redux action          
        
T+115ms Reducer executes      
        State immutably       
        updated               
        
T+120ms useSelector triggers  
        EmployeeList re-render
        
T+125ms New employee renders  
        in table              
        
T+130ms setLoading(false)     
        Form re-enabled       
        
T+135ms Display success msg   
        Clear form            
        
────────────────────────────────────────────────────────────────────────────
Total Round Trip: ~135ms (sub 200ms = good UX)
```

---

**These diagrams show exactly how everything connects and flows!**

Save this file for reference when building or debugging your application.
