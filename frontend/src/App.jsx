import { useCallback, useEffect, useState } from "react";
import {
  createEmployee,
  deleteEmployee,
  getEmployees,
  updateEmployee,
} from "./services/employeeService";

const emptyForm = {
  name: "",
  email: "",
  department: "",
  salary: "",
};

const pageSize = 5;

function App() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmployeeData = useCallback(() => {
    return getEmployees({
      page,
      limit: pageSize,
      search,
    });
  }, [page, search]);

  const refreshEmployees = useCallback(async () => {
    try {
      const res = await fetchEmployeeData();

      setEmployees(res.data.data ?? []);
      setTotalPages(res.data.totalPages ?? 1);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load employees. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [fetchEmployeeData]);

  useEffect(() => {
    let ignore = false;

    fetchEmployeeData()
      .then((res) => {
        if (ignore) return;

        setEmployees(res.data.data ?? []);
        setTotalPages(res.data.totalPages ?? 1);
        setError("");
      })
      .catch((err) => {
        if (ignore) return;

        console.error(err);
        setError("Unable to load employees. Check that the backend is running.");
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [fetchEmployeeData]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      salary: employee.salary,
    });
    setEditingId(employee._id);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?",
    );

    if (!confirmDelete) return;

    try {
      setLoading(true);
      await deleteEmployee(id);
      await refreshEmployees();
    } catch (err) {
      console.error(err);
      setError("Unable to delete employee.");
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      if (editingId) {
        await updateEmployee(editingId, formData);
      } else {
        await createEmployee(formData);
      }

      resetForm();
      await refreshEmployees();
    } catch (err) {
      console.error(err);
      setError("Unable to save employee. Please check the form values.");
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
    setLoading(true);
  };

  const goToPreviousPage = () => {
    setPage((currentPage) => Math.max(currentPage - 1, 1));
    setLoading(true);
  };

  const goToNextPage = () => {
    setPage((currentPage) => Math.min(currentPage + 1, totalPages));
    setLoading(true);
  };

  return (
    <main className="container py-4">
      <h1 className="h3 mb-4">Employee Management</h1>

      <form className="card p-4 mb-4" onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-3">
            <input
              className="form-control"
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-3">
            <input
              className="form-control"
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-3">
            <input
              className="form-control"
              type="text"
              name="department"
              placeholder="Department"
              value={formData.department}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-2">
            <input
              className="form-control"
              type="number"
              name="salary"
              placeholder="Salary"
              value={formData.salary}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="col-md-1 d-grid">
            <button className="btn btn-primary" type="submit">
              {editingId ? "Update" : "Add"}
            </button>
          </div>
        </div>

        {editingId && (
          <button
            className="btn btn-link align-self-start px-0 mt-3"
            type="button"
            onClick={resetForm}
          >
            Cancel edit
          </button>
        )}
      </form>

      <input
        className="form-control mb-3"
        type="text"
        placeholder="Search employee..."
        value={search}
        onChange={handleSearch}
      />

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div className="alert alert-info">Loading employees...</div>}

      <div className="table-responsive">
        <table className="table table-bordered table-striped align-middle">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {!loading && employees.length === 0 && (
              <tr>
                <td className="text-center" colSpan="5">
                  No employees found.
                </td>
              </tr>
            )}

            {employees.map((employee) => (
              <tr key={employee._id}>
                <td>{employee.name}</td>
                <td>{employee.email}</td>
                <td>{employee.department}</td>
                <td>{employee.salary}</td>
                <td>
                  <button
                    className="btn btn-warning btn-sm me-2"
                    type="button"
                    onClick={() => handleEdit(employee)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-danger btn-sm"
                    type="button"
                    onClick={() => handleDelete(employee._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex align-items-center gap-2 mt-3">
        <button
          className="btn btn-secondary"
          type="button"
          disabled={page === 1 || loading}
          onClick={goToPreviousPage}
        >
          Previous
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button
          className="btn btn-secondary"
          type="button"
          disabled={page === totalPages || loading}
          onClick={goToNextPage}
        >
          Next
        </button>
      </div>
    </main>
  );
}

export default App;
