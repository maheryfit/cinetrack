import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/account_and_authentication/LoginPage/LoginPage";
import RegisterPage from "./pages/account_and_authentication/RegisterPage/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import UserSettingsPage from "./pages/account_and_authentication/UserSettingsPage/UserSettingsPage";
import { HomePage } from "./pages/HomePage/HomePage";
import "./App.css";
import { LibraryPage } from "./pages/LibraryPage";
import { StatsPage } from "./pages/StatsPage";
import { BrowsePage } from "./pages/BrowsePage/BrowsePage";
import { NotFoundPage } from "./pages/NotFoundPage";

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route
                        path="/u/:username"
                        element={
                            <ProfilePage />
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <ProtectedRoute>
                                <UserSettingsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/library"
                        element={
                            <ProtectedRoute>
                                <LibraryPage />
                            </ProtectedRoute>
                        }
                    ></Route>
                    <Route
                        path="/stats"
                        element={
                            <ProtectedRoute>
                                <StatsPage />
                            </ProtectedRoute>
                        }
                    ></Route>
                    <Route
                        path="/browse"
                        element={
                            <ProtectedRoute>
                                <BrowsePage />
                            </ProtectedRoute>
                        }
                    ></Route>
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
