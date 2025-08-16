import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Home from "./pages/Home";
import RegisterForm from "./pages/RegisterForm";
import Navbar from "./components/navbar";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import Profile from "./pages/profile";
import CreateOffer from "./pages/CreateOffer";
import Offers from "./pages/Offers";
import OfferDetail from "./pages/OfferDetail";
import EditOffer from "./pages/EditOffer";
import MyApplications from "./pages/MyApplications";
function App() {
  const [authenticated, setAuthenticated] = useState(
    !!localStorage.getItem("token")
  );
  // Get the navigate function from the hook
  const navigate = useNavigate();

  // A single, clean function to handle login success
  const handleLoginSuccess = () => {
    setAuthenticated(true);
    // Use the navigate function to redirect the user to the home page
    navigate("/");
  };

  const theme = createTheme({
    palette: {
      mode: 'light',
      primary: { main: '#1976d2' },
      secondary: { main: '#9c27b0' },
      background: { default: '#f4f6f8', paper: '#ffffff' }
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'Inter, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
      h4: { fontWeight: 700 },
      button: { textTransform: 'none', fontWeight: 600 }
    },
    components: {
      MuiButton: { styleOverrides: { root: { borderRadius: 8 } } },
      MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
    }
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
      <Route
        path="/login"
        element={<Login onLogin={handleLoginSuccess} />}
      />
      <Route
        path="/"
        element={authenticated ? <Home /> : <Navigate to="/login" />}
      />
      <Route path="/offers" element={<Offers />} />
      <Route path="/offers/:id" element={<OfferDetail />} />
      <Route path="/offers/:id/edit" element={<EditOffer />} />
      <Route path="/offers/create" element={<CreateOffer />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/applications" element={<MyApplications />} />
    </Routes>
    </ThemeProvider>
  );
}

// A wrapper component is needed to use the useNavigate hook
const AppWrapper = () => (
  <BrowserRouter>
  <Navbar />
    <App />
  </BrowserRouter>
);

export default AppWrapper;