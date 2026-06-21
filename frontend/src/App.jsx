import { useEffect, useState } from "react";
import axios from "axios";

function App() {

  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
  name: "",
  email: "",
  department: "",
  salary: ""
});
const [editingId, setEditingId] = useState(null);

  const fetchEmployees = async () => {

  try {

    setLoading(true);

    const res = await axios.get(
      `http://localhost:5000/api/employees?page=${page}&limit=5&search=${search}`
    );

    setEmployees(res.data.data);
    setTotalPages(res.data.totalPages);

  } catch (error) {

    console.log(error);

  } finally {

    setLoading(false);

  }
};

  const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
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
    "Are you sure you want to delete this employee?"
  );

  if (!confirmDelete) return;

  try {

    await axios.delete(
      `http://localhost:5000/api/employees/${id}`
    );

    fetchEmployees();

  } catch (error) {
    console.log(error);
  }
};

employees.filter(emp =>
  emp.name.toLowerCase()
  .includes(search.toLowerCase())
)

const getEmployees = async (req, res) => {
    try {

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const search = req.query.search || "";

        const query = {
            name: {
                $regex: search,
                $options: "i"
            }
        };

        const total = await Employee.countDocuments(query);

        const employees = await Employee.find(query)
            .skip((page - 1) * limit)
            .limit(limit)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            page,
            totalPages: Math.ceil(total / limit),
            totalEmployees: total,
            data: employees
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};
const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [search, setSearch] = useState("");
const [loading, setLoading] = useState(false);
const handleSubmit = async (e) => {
  e.preventDefault();

  try {

    if (editingId) {

      await axios.put(
        `http://localhost:5000/api/employees/${editingId}`,
        formData
      );

    } else {

      await axios.post(
        "http://localhost:5000/api/employees",
        formData
      );

    }

    fetchEmployees();

    setFormData({
      name: "",
      email: "",
      department: "",
      salary: ""
    });

    setEditingId(null);

  } catch (error) {
    console.log(error);
  }
};

  useEffect(() => {
  fetchEmployees();
}, [page, search]);

  return (
    <div className="card p-4 mb-4">

  <div className="row">

    <div className="col-md-3">
      <input
        className="form-control"
        type="text"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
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
      />
    </div>

    <div className="col-md-1">
      <button
        className="btn btn-primary w-100"
        onClick={handleSubmit}
      >
        {editingId ? "Update" : "Add"}
      </button>
    </div>
    <input
  className="form-control mb-3"
  type="text"
  placeholder="Search Employee..."
  value={search}
  onChange={(e) => {
    setSearch(e.target.value);
    setPage(1);
  }}
/>
{
  loading && (
    <h5>Loading...</h5>
  )
}
<table className="table table-bordered table-striped">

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

    {employees.map((emp) => (
      <tr key={emp._id}>

        <td>{emp.name}</td>
        <td>{emp.email}</td>
        <td>{emp.department}</td>
        <td>{emp.salary}</td>

        <td>

          <button
            className="btn btn-warning btn-sm me-2"
            onClick={() => handleEdit(emp)}
          >
            Edit
          </button>

          <button
            className="btn btn-danger btn-sm"
            onClick={() => handleDelete(emp._id)}
          >
            Delete
          </button>

        </td>

      </tr>
    ))}

  </tbody>

</table>
<div className="d-flex gap-2 mt-3">

  <button
    className="btn btn-secondary"
    disabled={page === 1}
    onClick={() => setPage(page - 1)}
  >
    Previous
  </button>

  <span className="mt-2">
    Page {page} of {totalPages}
  </span>

  <button
    className="btn btn-secondary"
    disabled={page === totalPages}
    onClick={() => setPage(page + 1)}
  >
    Next
  </button>

</div>
  </div>

</div>
  );
}

export default App;