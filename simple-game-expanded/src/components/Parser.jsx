import {
    keywordDictionary,
    markerRegex,
    roundingMarkerMap,
    sortedKeywordList,
} from "../utils/dictionary";
import { toWholeWord } from "../utils/general";
import KeywordTooltip from "./KeywordTooltip";
import QualifierWord from "./QualifierWord";
import RoundingMarker from "./RoundingMarker";
import "./Parser.css";

// Regex to capture and list the keys found
const keywordRegex = new RegExp(
    toWholeWord(`(${sortedKeywordList.join("|")})`),
    "gu",
);

function Parser({ rawText, depth, color = true, onSelect = null }) {
    if (!rawText) {
        return null;
    }

    // Splits the text, keeping the keywords as separate items
    const parseKeywords = (text) =>
        text.split(keywordRegex).map((textChunk, index) => {
            // For every text chunk the array returned, we check if it's in the dict
            const dictionaryEntry = keywordDictionary[textChunk];
            if (dictionaryEntry) {
                return (
                    <KeywordTooltip
                        key={index}
                        originalKey={dictionaryEntry.originalKey}
                        keyword={textChunk}
                        type={dictionaryEntry.type}
                        depth={depth}
                        onSelect={onSelect}
                        color={color}
                    />
                );
            }

            // If not in dictionary, render as normal text
            return <span key={index}>{textChunk}</span>;
        });

    return (
        <span className="parsed-description-container">
            {rawText.split(markerRegex).map((textChunk, index) => {
                const roundingKey = roundingMarkerMap[textChunk[0]];
                if (roundingKey) {
                    return (
                        <RoundingMarker
                            key={index}
                            roundingKey={roundingKey}
                            depth={depth}
                            onSelect={onSelect}
                            color={color}
                        >
                            {parseKeywords(textChunk.slice(1, -1))}
                        </RoundingMarker>
                    );
                }

                if (textChunk[0] === "{") {
                    return (
                        <QualifierWord
                            key={index}
                            word={textChunk.slice(1, -1)}
                            depth={depth}
                            onSelect={onSelect}
                            color={color}
                        />
                    );
                }

                return <span key={index}>{parseKeywords(textChunk)}</span>;
            })}
        </span>
    );
}

export default Parser;
