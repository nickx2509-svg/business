"use client";

import { useState, useRef } from "react";
import RegisterForm from "./RegisterForm";
import RegisterSlider from "./RegisterSlider";

function RegisterContainer() {
  const [focused, setFocused] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (formRef.current && !formRef.current.contains(e.target as Node)) {
      setFocused(false); // reopen slider
    }
  };

  return (
    <div
      className="w-full h-screen flex relative"
      onClick={handleBackgroundClick}
    >
      {/* Left Slider */}
      <div
        className={`transition-all duration-500 ease-in-out ${
          focused
            ? "w-0 opacity-0 -translate-x-full"
            : "w-1/2 opacity-100 translate-x-0"
        } overflow-hidden`}
      >
        <RegisterSlider />
      </div>

      {/* Right / Center Form Area */}
      <div
        className={`flex transition-all duration-500 ease-in-out items-center justify-center ${
          focused ? "w-full" : "w-1/2"
        }`}
      >
        <div ref={formRef}>
          <RegisterForm onFocus={() => setFocused(true)} />
        </div>
      </div>
    </div>
  );
}
export default RegisterContainer;
