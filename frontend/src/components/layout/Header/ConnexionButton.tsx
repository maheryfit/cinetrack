import { Link } from "react-router-dom";
import { Button } from "../../common/Button/Button";

interface ConnexionButtonProps {
    onClick?: () => void;
}

export const ConnexionButton: React.FC<ConnexionButtonProps> = ({ onClick }) => (
    <Button variant="ghost" onClick={onClick}>
        <Link to="/login">Connexion</Link>
    </Button>
);
