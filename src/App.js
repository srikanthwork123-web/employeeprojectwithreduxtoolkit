import React from "react";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import AddEmployee from "./Components/AddEmployee";
import EmployeeList from "./Components/EmployeeList";
import "./App.css";

function App() {
  return (
    <Provider store={store}>
      <div className="app">
        <h1>Employee Management System</h1>
        <div className="container">
          <div className="form-section">
            <AddEmployee />
          </div>
          <div className="list-section">
            <EmployeeList />
          </div>
        </div>
      </div>
    </Provider>
  );
}

export default App;
