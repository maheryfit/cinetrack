import { Link } from "react-router-dom";
import { Button } from "../../common/Button/Button";

interface InscriptionButtonProps {
    onClick?: () => void;
}

export const InscriptionButton: React.FC<InscriptionButtonProps> = ({ onClick }) => (
    <Button variant="primary" onClick={onClick}>
        <Link to="/register">Inscription</Link>
    </Button>
);
