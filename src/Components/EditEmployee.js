import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { updateEmployee } from "../redux/employeeActions";
import { updateEmployeeAPI } from "../services/employeeApiService";

function EditEmployee({ employee, onClose, onUpdateSuccess }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    department: "",
    salary: ""
  });

  // Initialize form with employee data
  useEffect(() => {
    if (employee) {
      setFormData({
        id: employee.id,
        name: employee.name || "",
        department: employee.department || "",
        salary: employee.salary || ""
      });
    }
  }, [employee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!formData.name.trim()) {
      setError("Employee name is required");
      return;
    }

    if (!formData.department.trim()) {
      setError("Department is required");
      return;
    }

    if (parseFloat(formData.salary) < 0) {
      setError("Salary cannot be negative");
      return;
    }

    try {
      setLoading(true);

      // Update employee via API (sp_UpdateEmployee stored procedure)
      const updatedEmployee = {
        id: formData.id,
        name: formData.name.trim(),
        department: formData.department.trim(),
        salary: parseFloat(formData.salary),
        createdDate: employee.createdDate // Keep original creation date
      };

      await updateEmployeeAPI(formData.id, updatedEmployee);

      // Update Redux store
      dispatch(updateEmployee(updatedEmployee));

      // Call success callback
      if (onUpdateSuccess) {
        onUpdateSuccess();
      }

      alert("Employee updated successfully!");
      onClose();
    } catch (err) {
      setError(`Failed to update employee: ${err.message}`);
      console.error("Update error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <div className="edit-employee-modal-overlay">
      <div className="edit-employee-modal">
        <div className="modal-header">
          <h2>Edit Employee</h2>
          <button 
            className="close-modal-btn" 
            onClick={handleCancel}
            title="Close"
          >
            ✕
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-group">
            <label>ID:</label>
            <input
              type="text"
              name="id"
              value={formData.id}
              disabled
              className="form-input-readonly"
            />
          </div>

          <div className="form-group">
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter employee name"
              disabled={loading}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Department:</label>
            <input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder="Enter department"
              disabled={loading}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Salary:</label>
            <input
              type="number"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              placeholder="Enter salary"
              disabled={loading}
              required
              min="0"
              step="0.01"
              className="form-input"
            />
          </div>

          <div className="modal-buttons">
            <button 
              type="submit" 
              disabled={loading}
              className="save-btn"
            >
              {loading ? "Updating..." : "💾 Update Employee"}
            </button>
            <button 
              type="button" 
              onClick={handleCancel}
              disabled={loading}
              className="cancel-btn"
            >
              ✕ Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditEmployee;
