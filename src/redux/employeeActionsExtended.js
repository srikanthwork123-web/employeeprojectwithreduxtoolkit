// Extended actions for API integration (Redux Toolkit version)
// All actions are now available from employeeSlice.js
// These are re-exported here for backward compatibility

export {
  addEmployee,
  removeEmployee,
  updateEmployee,
  setLoading,
  clearEmployees,
  setError,
  clearError,
  setEmployees
} from "./employeeSlice";

// Optional: If you need async thunk examples, here's how you'd use createAsyncThunk with Redux Toolkit:
// import { createAsyncThunk } from "@reduxjs/toolkit";
// 
// export const fetchEmployeesAsync = createAsyncThunk(
//   'employees/fetchAll',
//   async (_, { rejectWithValue }) => {
//     try {
//       const data = await fetchAllEmployees();
//       return data;
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

