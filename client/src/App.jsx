import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";

import PatientLogin from "./pages/Patient/PatientLogin";
import PatientSignUp from "./pages/Patient/PatientSignup";
import PatientHome from "./pages/Patient/PatientHome";

import DoctorHome from "./pages/Doctor/DoctorHome";
import DoctorLogin from "./pages/Doctor/DoctorLogin";
import DoctorSignUp from "./pages/Doctor/DoctorSignup";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/patient" element={<PatientHome />} />
        <Route path="/patient/login" element={<PatientLogin />} />
        <Route path="/patient/signup" element={<PatientSignUp />} />

        <Route path="/doctor" element={<DoctorHome />} />
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/doctor/signup" element={<DoctorSignUp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
