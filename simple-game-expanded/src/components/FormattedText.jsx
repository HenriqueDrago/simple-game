import { Fragment } from "react";

// Text with each {placeholder} replaced by its element
export default function FormattedText({ text, values }) {
    return text.split(/(\{\w+\})/).map((part, index) => {
        const name = /^\{(\w+)\}$/.exec(part)?.[1];
        return <Fragment key={index}>{name ? values[name] : part}</Fragment>;
    });
}
