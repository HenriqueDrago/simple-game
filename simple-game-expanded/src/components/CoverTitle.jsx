import "./CoverTitle.css";
import { interfaceText } from "../utils/constants";

export default function CoverTitle() {
    return (
        <div className="cover-container">
            <div className="cover-box">
                <h1 className="cover-title">
                    <span>{interfaceText.screens.cover.simple}</span>
                    <span>{interfaceText.screens.cover.game}</span>
                </h1>
                <p className="cover-subtitle">
                    {interfaceText.screens.cover.subtitle}
                </p>
            </div>
        </div>
    );
}
