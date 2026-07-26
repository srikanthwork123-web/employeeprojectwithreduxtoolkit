// API Service - Handles all communication with .NET Core API
// Backend uses Stored Procedures for all CRUD operations
const API_BASE_URL = 'http://localhost:5239/api/Employee';

// Fetch all employees from API
// Backend stored procedure: sp_GetAllEmployees
export const fetchAllEmployees = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/GetAllEmployees`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch employees');
    }
    
    return data.data; // Return employees array
  } catch (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }
};



// Fetch single employee by ID
// Backend stored procedure: sp_GetEmployeeById
export const fetchEmployeeById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/GetEmployeeById/${id}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch employee');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error fetching employee:', error);
    throw error;
  }
};

// Create new employee
// Backend stored procedure: sp_AddEmployee
export const createEmployee = async (employee) => {
  try {
    const response = await fetch(`${API_BASE_URL}/AddEmployee`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(employee),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to add employee');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error creating employee:', error);
    throw error;
  }
};

// Add new employee (alias for createEmployee)
// Backend stored procedure: sp_AddEmployee
export const addNewEmployee = createEmployee;

// Update employee
// Backend stored procedure: sp_UpdateEmployee
export const updateEmployeeAPI = async (id, employee) => {
  try {
    const response = await fetch(`${API_BASE_URL}/UpdateEmployee`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(employee),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update employee');
    }
    
    return data;
  } catch (error) {
    console.error('Error updating employee:', error);
    throw error;
  }
};

// Delete employee
// Backend stored procedure: sp_DeleteEmployee
export const deleteEmployee = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/DeleteEmployee/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete employee');
    }
    
    return data;
  } catch (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
};

// Search employees by name
// Backend stored procedure: sp_SearchEmployeesByName
export const searchEmployees = async (searchTerm) => {
  try {
    const response = await fetch(`${API_BASE_URL}/SearchEmployeesByName//${searchTerm}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to search');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error searching employees:', error);
    throw error;
  }
};

// Get employees by department
// Backend stored procedure: sp_GetEmployeesByDepartment
export const getEmployeesByDepartment = async (department) => {
  try {
    const response = await fetch(`${API_BASE_URL}/GetEmployeesByDepartment/${department}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error fetching by department:', error);
    throw error;
  }
};

// Get salary statistics by department
// Backend stored procedure: sp_GetSalaryStatistics
export const getSalaryStatistics = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/GetSalaryStatistics`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch statistics');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error fetching statistics:', error);
    throw error;
  }
};
