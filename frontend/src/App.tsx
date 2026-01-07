import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import ProtectedRoute from './ProtectedRoute';
import ZohoSetup from './ZohoSetup';
import ZohoCallback from './ZohoCallback';

function App() {
  const token = localStorage.getItem('access_token');

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.reload();
  };

  return (
    <Router>
      <div style={{ fontFamily: 'Arial, sans-serif' }}>
        <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc', marginBottom: '1rem' }}>
          <Link to="/" style={{ marginRight: '1rem' }}>Home</Link>
          {!token ? (
            <>
              <Link to="/login" style={{ marginRight: '1rem' }}>Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              <Link to="/zoho-setup" style={{ marginRight: '1rem' }}>Zoho Setup</Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </nav>

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/zoho-setup" element={<ZohoSetup />} />
            <Route path="/zoho-callback" element={<ZohoCallback />} />
          </Route>

          <Route
            path="/"
            element={
              <div style={{ padding: '1rem' }}>
                <h1>Welcome to the App</h1>
                {token ? <p>You are logged in! Token stored in localStorage.</p> : <p>Please login or register.</p>}
              </div>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
