import "./Admin.css";
import { useState } from "react";

function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState("");

  /* ================= ADMIN LOGIN ================= */

  const login = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        setLoggedIn(true);
        loadRegistrations();
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error(error);

      setError(
        "Backend se connection nahi ho raha."
      );
    }
  };

  /* ================= LOAD REGISTRATIONS ================= */

  const loadRegistrations = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/registrations"
      );

      const result = await response.json();

      if (result.success) {
        setRegistrations(result.registrations);
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error(error);

      setError(
        "Registrations load nahi ho rahi."
      );
    }
  };

  /* ================= UPDATE PAYMENT ================= */

  const updatePayment = async (
    id,
    paymentStatus
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/registrations/${id}/payment`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentStatus,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        loadRegistrations();
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error(error);

      alert(
        "Payment status update nahi ho saka."
      );
    }
  };

  /* ================= ADMIN LOGIN PAGE ================= */

  if (!loggedIn) {
    return (
      <div className="admin-page">

        <div className="admin-login">

          <div className="admin-logo">
            ⚖
          </div>

          <div className="eyebrow">
            RELIEF LAW COMPANY
          </div>

          <h1>
            Admin Login
          </h1>

          <p>
            Authorized administration only.
          </p>

          <form onSubmit={login}>

            <label>
              Email Address
            </label>

            <input
              type="email"
              placeholder="Admin email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <label>
              Password
            </label>

            <input
              type="password"
              placeholder="Admin password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

            {error && (
              <div className="admin-error">
                {error}
              </div>
            )}

            <button type="submit">
              Login to Dashboard →
            </button>

          </form>

        </div>

      </div>
    );
  }

  /* ================= DASHBOARD DATA ================= */

  const total = registrations.length;

  const pending = registrations.filter(
    (client) =>
      client.registrationStatus === "Pending"
  ).length;

  const paid = registrations.filter(
    (client) =>
      client.paymentStatus === "Paid"
  ).length;

  const pendingPayment =
    registrations.filter(
      (client) =>
        client.paymentStatus === "Pending"
    ).length;

  /* ================= ADMIN DASHBOARD ================= */

  return (
    <div className="admin-dashboard">

      {/* HEADER */}

      <header className="admin-header">

        <div>

          <div className="admin-brand">
            ⚖ RELIEF LAW COMPANY
          </div>

          <span>
            ADMINISTRATION PANEL
          </span>

        </div>

        <button
          className="logout-button"
          onClick={() => {
            setLoggedIn(false);
            setEmail("");
            setPassword("");
            setRegistrations([]);
          }}
        >
          Logout
        </button>

      </header>


      {/* MAIN */}

      <main className="admin-main">

        {/* TITLE */}

        <div className="admin-title">

          <div>

            <div className="eyebrow">
              PRIVATE ADMIN AREA
            </div>

            <h1>
              Client Dashboard
            </h1>

          </div>

          <button
            className="refresh-button"
            onClick={loadRegistrations}
          >
            ↻ Refresh
          </button>

        </div>


        {/* STATS */}

        <section className="admin-stats">

          <div className="stat-card">

            <span>
              Total Clients
            </span>

            <strong>
              {total}
            </strong>

          </div>


          <div className="stat-card">

            <span>
              Pending
            </span>

            <strong>
              {pending}
            </strong>

          </div>


          <div className="stat-card">

            <span>
              Paid
            </span>

            <strong>
              {paid}
            </strong>

          </div>


          <div className="stat-card">

            <span>
              Pending Payment
            </span>

            <strong>
              {pendingPayment}
            </strong>

          </div>

        </section>


        {/* REGISTRATIONS */}

        <section className="registrations-section">

          <div className="section-heading">

            <div>

              <div className="eyebrow">
                CLIENT RECORDS
              </div>

              <h2>
                Registrations
              </h2>

            </div>

          </div>


          {registrations.length === 0 ? (

            <div className="empty-state">

              <div>
                ⚖
              </div>

              <h3>
                No registrations yet
              </h3>

              <p>
                New client registrations will
                appear here.
              </p>

            </div>

          ) : (

            <div className="table-wrapper">

              <table>

                <thead>

                  <tr>

                    <th>
                      Name
                    </th>

                    <th>
                      Phone
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Legal Matter
                    </th>

                    <th>
                      Fee
                    </th>

                    <th>
                      Payment
                    </th>

                    <th>
                      Date
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {registrations.map(
                    (client) => (

                      <tr key={client.id}>

                        <td>
                          <strong>
                            {client.name}
                          </strong>
                        </td>

                        <td>
                          {client.phone}
                        </td>

                        <td>
                          {client.email}
                        </td>

                        <td>
                          {client.legalMatter}
                        </td>

                        <td>
                          Rs.{" "}
                          {client.registrationFee}
                        </td>

                        <td>

                          <select
                            value={
                              client.paymentStatus
                            }
                            onChange={(e) =>
                              updatePayment(
                                client.id,
                                e.target.value
                              )
                            }
                          >

                            <option value="Pending">
                              Pending
                            </option>

                            <option value="Paid">
                              Paid
                            </option>

                            <option value="Failed">
                              Failed
                            </option>

                          </select>

                        </td>

                        <td>
                          {new Date(
                            client.registeredAt
                          ).toLocaleDateString()}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Admin;