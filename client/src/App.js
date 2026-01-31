// import React from 'react';
// import { CheckCircle, X } from 'lucide-react';

// const Toast = ({ message, onClose }) => {
//   if (!message) return null;

//   return (
//     <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-white border border-green-500 shadow-2xl rounded-lg px-6 py-3 flex items-center gap-3 z-[100] animate-bounce">
//       <div className="bg-green-100 p-1 rounded-full">
//         <CheckCircle className="text-green-600" size={20} />
//       </div>
//       <span className="text-gray-800 font-medium text-sm">{message}</span>
//       <button onClick={onClose} className="ml-4 text-gray-400 hover:text-gray-600">
//         <X size={18} />
//       </button>
//     </div>
//   );
// };

// export default Toast;

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import OTPVerify from './pages/OTPVerify';
import Dashboard from './pages/Dashboard';

// Security Guard: Check karega ki user login hai ya nahi
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<OTPVerify />} />
        
        {/* Ab bina login ke dashboard access nahi hoga */}
        <Route 
          path="/dashboard" 
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } 
        />
        
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;

