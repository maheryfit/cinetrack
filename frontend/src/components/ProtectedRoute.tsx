import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { state } = useAuth();
    const location = useLocation();

    // Pendant la vérification du token au mount, on ne redirige pas encore
    if (state.status === "loading") {
        return (
            <main style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
                <p style={{ color: "#536471" }}>Vérification…</p>
            </main>
        );
    }

    if (state.status !== "authed") {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
}
