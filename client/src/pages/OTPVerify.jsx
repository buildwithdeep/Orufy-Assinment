import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const OTPVerify = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  // --- AAPKA LOGIC: Verify function ---
  const handleVerify = () => {
    const enteredOtp = otp.join('');
    const correctOtp = localStorage.getItem('generatedOTP');
    if (enteredOtp === correctOtp) {
      localStorage.setItem('token', 'valid');
      navigate('/dashboard');
    } else {
      setError(true); //
    }
  };

  // --- NAYA LOGIC: Paste functionality ---
  const handlePaste = (e) => {
    e.preventDefault();
    const data = e.clipboardData.getData('text').trim();
    if (!/^\d+$/.test(data)) return; // Sirf numbers allow hain

    const pasteData = data.slice(0, 6).split('');
    const newOtp = [...otp];
    
    pasteData.forEach((char, index) => {
      if (index < 6) newOtp[index] = char;
    });

    setOtp(newOtp);
    // Focus ko aakhri filled box par le jao
    const nextIndex = pasteData.length < 6 ? pasteData.length : 5;
    const nextInput = document.getElementById(`otp-${nextIndex}`);
    if (nextInput) nextInput.focus();
  };

  return (
    <div className="flex min-h-screen bg-white font-sans">
      {/* Left Section: Runner Image with exact styling */}
      <div className="hidden lg:flex w-1/2 p-10 items-center justify-center">
        <div className="relative w-full h-full max-w-xl rounded-[48px] overflow-hidden shadow-2xl">
          <img src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=2070" 
               className="w-full h-full object-cover" alt="Runner" />
          <div className="absolute inset-0 bg-black/5 flex flex-col items-center justify-end pb-24">
            <div className="bg-[#b35e38]/90 p-10 rounded-[40px] text-center backdrop-blur-md border border-white/20 mx-8">
              <p className="text-white font-bold text-3xl leading-tight">Uplist your <br/> product to market</p>
            </div>
          </div>
          <div className="absolute top-10 left-10 text-white text-2xl font-bold italic">
            Productr <span className="text-orange-500 text-3xl">∞</span>
          </div>
        </div>
      </div>

      {/* Right Section: OTP Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 bg-gray-50/20">
        <div className="w-full max-w-sm text-left">
          <h2 className="text-3xl font-bold text-[#0a124a] mb-10">Login to your Productr Account</h2>
          <label className="block text-sm font-bold text-gray-700 mb-4">Enter OTP</label>
          
          <div className="flex gap-2 mb-1" onPaste={handlePaste}>
            {otp.map((data, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                maxLength="1"
                className={`w-12 h-12 border-2 rounded-xl text-center text-xl font-bold outline-none transition-all 
                ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'}`}
                value={data}
                onChange={(e) => {
                  let newOtp = [...otp];
                  newOtp[index] = e.target.value;
                  setOtp(newOtp);
                  // AAPKA LOGIC: Auto-focus next input
                  if (e.target.value && e.target.nextSibling) {
                    e.target.nextSibling.focus();
                  }
                }}
              />
            ))}
          </div>

          {/* AAPKA LOGIC: Error message placement */}
          {error && <p className="text-red-500 text-[11px] font-bold mt-2 ml-1 italic">Please enter a valid OTP</p>}

          <button 
            onClick={handleVerify} 
            className="w-full bg-[#0a124a] text-white py-4 rounded-2xl font-bold hover:bg-blue-900 transition-all mt-10 shadow-xl shadow-blue-900/10 active:scale-95"
          >
            Enter your OTP
          </button>
          
          <div className="mt-8 text-center text-gray-400 text-sm">
            Didnt receive OTP ? <span className="text-[#0a124a] font-bold cursor-pointer hover:underline">Resend</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerify;