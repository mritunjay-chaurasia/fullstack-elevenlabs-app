import React from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';
import Login from './pages/auth/Login.jsx';
import SignUp from './pages/auth/SignUp.jsx';
import Users from './pages/Users.jsx';
import Agents from './pages/Agents.jsx';
import Conversations from './pages/Conversations.jsx';
import Logs from './pages/Logs.jsx';
import { useAuth } from './hooks/useAuth.jsx';

function Nav() {
  const { session, signOut } = useAuth();
  return (
    <nav style={{ display: 'flex', gap: 12, padding: 12, borderBottom: '1px solid #ddd' }}>
      <Link to="/">Users</Link>
      <Link to="/agents">Agents</Link>
      <Link to="/conversations">Conversations</Link>
      <Link to="/logs">Activity Logs</Link>
      <span style={{ marginLeft: 'auto' }}>
        {session ? (
          <>
            <span style={{ marginRight: 8 }}>{session.user?.email}</span>
            <button onClick={signOut}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ marginRight: 8 }}>Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
      </span>
    </nav>
  );
}

export default function App() {
  return (
    <div>
      <Nav />
      <div style={{ padding: 16 }}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Users />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agents"
            element={
              <ProtectedRoute>
                <Agents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/conversations"
            element={
              <ProtectedRoute>
                <Conversations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/logs"
            element={
              <ProtectedRoute>
                <Logs />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  );
}



