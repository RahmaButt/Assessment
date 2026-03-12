import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import TracesPage from "./pages/Traces";
import ChatPage from "./pages/Chat";
import { ThemeProvider } from "./theme.jsx";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/traces" element={<TracesPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
