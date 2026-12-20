import "./Footer.css";
import { createInitialGameState } from "../utils/entities.js";

export default function Footer({
    githubUrl = "https://github.com/HenriqueDrago/simple-game",
}) {
    return (
        <footer className="app-footer">
            <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-github-link"
            >
                GitHub
            </a>
            <span className="footer-version">
                v{createInitialGameState().ivn}
            </span>
        </footer>
    );
}
