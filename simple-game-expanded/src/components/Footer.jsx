import "./Footer.css";
import { createInitialGameState } from "../utils/entities.js";
import { useUI } from "../contexts/UIContext";

export default function Footer({
    githubUrl = "https://github.com/HenriqueDrago/simple-game",
}) {
    const { persistentUI } = useUI();
    const { showGithub, showVersion } = persistentUI;

    if (!showGithub && !showVersion) {
        return null;
    }

    return (
        <footer className="app-footer">
            {showGithub && (
                <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-github-link"
                >
                    GitHub
                </a>
            )}
            {showVersion && (
                <span className="footer-version">
                    v{createInitialGameState().ivn}
                </span>
            )}
        </footer>
    );
}
