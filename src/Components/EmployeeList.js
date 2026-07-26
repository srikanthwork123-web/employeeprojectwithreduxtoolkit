import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removeEmployee, addEmployee, clearEmployees, setEmployees } from "../redux/employeeActions";
import { 
  fetchAllEmployees, 
  deleteEmployee, 
  getEmployeesByDepartment,
  getSalaryStatistics 
} from "../services/employeeApiService";
import EditEmployee from "./EditEmployee";

function EmployeeList() {
  const employees = useSelector(state => state.employees.employees);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [statistics, setStatistics] = useState([]);
  const [showStatistics, setShowStatistics] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Fetch employees on component mount
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchAllEmployees();
      
      // Load all employees to Redux using Redux Toolkit action
      dispatch(setEmployees(data));
      
      // Extract unique departments
      const depts = [...new Set(data.map(emp => emp.department))].sort();
      setDepartments(depts);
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

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingEmployee(null);
  };

  const handleUpdateSuccess = () => {
    // Reload employees to refresh the list
    loadEmployees();
  };

  const handleFilterByDepartment = async (dept) => {
    if (!dept) {
      // Load all employees
      loadEmployees();
      setSelectedDepartment("");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await getEmployeesByDepartment(dept);
      
      // Load filtered employees to Redux using Redux Toolkit action
      dispatch(setEmployees(data));
      setSelectedDepartment(dept);
    } catch (err) {
      setError(err.message || "Failed to filter employees");
    } finally {
      setLoading(false);
    }
  };

  const handleShowStatistics = async () => {
    try {
      setLoading(true);
      const data = await getSalaryStatistics();
      setStatistics(data);
      setShowStatistics(true);
    } catch (err) {
      alert(`Failed to load statistics: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !showStatistics) return <div className="loading">Loading employees...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="employee-list">
      <h2>Employee Management</h2>
      
      {/* Filter Controls */}
      <div className="filter-section">
        <div className="filter-controls">
          <label>Filter by Department:</label>
          <select 
            value={selectedDepartment} 
            onChange={(e) => handleFilterByDepartment(e.target.value)}
            className="filter-select"
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          
          <button 
            onClick={handleShowStatistics}
            className="stats-btn"
          >
            📊 View Statistics
          </button>
          
          <button 
            onClick={loadEmployees}
            className="refresh-btn"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Statistics Display */}
      {showStatistics && statistics.length > 0 && (
        <div className="statistics-section">
          <h3>Salary Statistics by Department</h3>
          <table className="stats-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Count</th>
                <th>Avg Salary</th>
                <th>Min Salary</th>
                <th>Max Salary</th>
                <th>Total Salary</th>
              </tr>
            </thead>
            <tbody>
              {statistics.map((stat, idx) => (
                <tr key={idx}>
                  <td>{stat.department}</td>
                  <td>{stat.employeeCount}</td>
                  <td>${stat.averageSalary?.toFixed(2)}</td>
                  <td>${stat.minSalary?.toFixed(2)}</td>
                  <td>${stat.maxSalary?.toFixed(2)}</td>
                  <td>${stat.totalSalary?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button 
            onClick={() => setShowStatistics(false)}
            className="close-stats-btn"
          >
            ✕ Close 
          </button>
        </div>
      )}

      {/* Employee List */}
      <div className="employees-section">
        {employees.length === 0 ? (
          <p className="no-employees">No employees found</p>
        ) : (
          <>
            <div className="table-header">
              <h3>Employee List ({employees.length})</h3>
              {selectedDepartment && (
                <span className="filter-badge">
                  Filtered: {selectedDepartment}
                </span>
              )}
            </div>
            <table border="1" cellPadding="10" className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id} className="employee-row">
                    <td>{emp.id}</td>
                    <td className="emp-name">{emp.name}</td>
                    <td className="emp-dept">{emp.department}</td>
                    <td className="emp-salary">${emp.salary?.toLocaleString()}</td>
                    <td className="emp-date">
                      {new Date(emp.createdDate).toLocaleDateString()}
                    </td>
                    <td className="action-buttons">
                      <button 
                        onClick={() => handleEdit(emp)}
                        className="edit-btn"
                        title="Edit employee"
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="delete-btn"
                        title="Delete employee"
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
      
      {/* Summary */}
      <div className="summary">
        <p>
          <strong>Total Employees: {employees.length}</strong>
          {employees.length > 0 && (
            <span className="summary-stats">
              {" "}| Avg Salary: ${(employees.reduce((sum, e) => sum + (e.salary || 0), 0) / employees.length).toFixed(2)}
            </span>
          )}
        </p>
      </div>

      {/* Edit Employee Modal */}
      {showEditModal && (
        <EditEmployee 
          employee={editingEmployee}
          onClose={handleCloseEditModal}
          onUpdateSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
}

export default EmployeeList;
