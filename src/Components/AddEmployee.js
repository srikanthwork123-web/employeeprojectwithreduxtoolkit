import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { addEmployee } from "../redux/employeeActions";
import { createEmployee } from "../services/employeeApiService";

function AddEmployee() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    salary: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.department || !formData.salary) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
      
      // Create employee via API (sp_AddEmployee stored procedure)
      const newEmployee = await createEmployee({
        name: formData.name,
        department: formData.department,
        salary: parseFloat(formData.salary),
        createdDate: new Date().toISOString()
      });

      // Add to Redux store
      dispatch(addEmployee(newEmployee));

      // Clear form
      setFormData({ name: "", department: "", salary: "" });
      alert("Employee added successfully!");
    } catch (err) {
      alert(`Failed to add employee: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-employee">
      <h2>Add New Employee</h2>
      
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
            required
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
            required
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
            required
            min="0"
            step="0.01"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="add-btn"
        >
          {loading ? "Adding..." : "➕ Add Employee"}
        </button>
      </form>
    </div>
  );
}

export default AddEmployee;
