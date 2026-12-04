import "./Footer.css";
import { INITIAL_GAME_STATE } from "../utils/constants.js";

export default function Footer({ githubUrl = "https://github.com/HenriqueDrago/simple-game" }) {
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
            <span className="footer-version">v{INITIAL_GAME_STATE.ivn}</span>
        </footer>
    );
}
