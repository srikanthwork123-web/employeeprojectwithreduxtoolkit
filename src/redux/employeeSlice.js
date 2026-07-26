// Redux Toolkit Slice - Combined actions, reducers, and action creators
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  employees: [],
  isLoading: false,
  error: null
};

const employeeSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {
    // Add a single employee
    addEmployee: (state, action) => {
      state.employees.push(action.payload);
    },

    // Remove employee by ID
    removeEmployee: (state, action) => {
      state.employees = state.employees.filter(emp => emp.id !== action.payload);
    },

    // Update existing employee
    updateEmployee: (state, action) => {
      const index = state.employees.findIndex(emp => emp.id === action.payload.id);
      if (index !== -1) {
        state.employees[index] = action.payload;
      }
    },

    // Set loading state
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },

    // Clear all employees
    clearEmployees: (state) => {
      state.employees = [];
    },

    // Set error message
    setError: (state, action) => {
      state.error = action.payload;
    },

    // Clear error message
    clearError: (state) => {
      state.error = null;
    },

    // Load multiple employees (replaces current list)
    setEmployees: (state, action) => {
      state.employees = action.payload;
    }
  }
});

// Export actions
export const {
  addEmployee,
  removeEmployee,
  updateEmployee,
  setLoading,
  clearEmployees,
  setError,
  clearError,
  setEmployees
} = employeeSlice.actions;

// Export reducer as default
export default employeeSlice.reducer;
