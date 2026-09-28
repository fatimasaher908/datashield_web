import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/login";
import Dashboard from "./pages/Dashboard";
import ChangePin from "./pages/ChangePin";
import DecryptedFiles from "./pages/DecryptedFiles";
import ProtectedFiles from "./pages/protectedFiles";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/change-pin" element={<ChangePin />} />
        <Route path="/files" element={<ProtectedFiles />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
