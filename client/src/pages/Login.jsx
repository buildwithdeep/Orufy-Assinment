import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [id, setId] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (id) {
      const randomOTP = Math.floor(100000 + Math.random() * 900000).toString();
      localStorage.setItem('generatedOTP', randomOTP);
      alert(`Demo OTP: ${randomOTP}`);
      navigate('/otp');
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Section: Image with Runner Overlay */}
      <div className="hidden lg:flex w-1/2 p-12 items-center justify-center">
        <div className="relative w-full h-full max-w-xl rounded-[40px] overflow-hidden shadow-2xl">
          <img src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2070&auto=format&fit=crop" 
               className="w-full h-full object-cover" alt="Runner" />
          <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-end pb-20">
            <div className="bg-orange-500/80 p-8 rounded-3xl text-center backdrop-blur-sm border border-white/20">
              <p className="text-white font-bold text-2xl leading-tight">Uplist your <br/> product to market</p>
            </div>
          </div>
          <div className="absolute top-8 left-8 text-white text-2xl font-bold flex items-center gap-1">
            Productr <span className="text-orange-500">∞</span>
          </div>
        </div>
      </div>

      {/* Right Section: Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 bg-gray-50/30">
        <div className="w-full max-w-sm">
          <h2 className="text-3xl font-bold text-[#1e266d] mb-8 text-left">Login to your Productr Account</h2>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="text-left">
              <label className="block text-sm font-bold text-gray-700 mb-2">Email or Phone number</label>
              <input type="text" className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white"
                     placeholder="Enter email or phone number" value={id} onChange={(e)=>setId(e.target.value)} required />
            </div>
            <button className="w-full bg-[#0a124a] text-white py-4 rounded-xl font-bold hover:bg-blue-900 transition-all shadow-lg">Login</button>
          </form>
          <div className="mt-20 border border-gray-100 rounded-2xl p-6 text-center bg-white shadow-sm">
            <p className="text-gray-400 text-sm mb-1">Don't have a Productr Account</p>
            <button className="text-[#1e266d] font-bold text-sm hover:underline">SignUp Here</button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;