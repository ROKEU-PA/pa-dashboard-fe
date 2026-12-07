import React from "react";

// *teks* = tebal, @628xxxx = mention PIC
const FORMAT_REGEX = /(\*[^*\n]+\*|@\d{6,})/g;
const MENTION_SPLIT_REGEX = /(@\d{6,})/g;
const MENTION_REGEX = /^@\d{6,}$/;

// ==========================================
// MENTION
// ==========================================

function Mention({ children }) {
  return (
    <span className="rounded bg-emerald-200 px-1 font-semibold text-emerald-900">
      {children}
    </span>
  );
}

// Isi di dalam *...* tetap bisa memuat mention, mis. *@6281234567*
const renderBoldContent = (text) =>
  text.split(MENTION_SPLIT_REGEX).map((part, index) => {
    if (!part) return null;

    if (MENTION_REGEX.test(part)) {
      return <Mention key={index}>{part}</Mention>;
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });

// ==========================================
// FORMAT MESSAGE
// ==========================================

export const formatMessage = (message) => {
  if (!message) return null;

  const lines = String(message).split("\n");

  return lines.map((line, lineIndex) => {
    const parts = line.split(FORMAT_REGEX);

    return (
      <React.Fragment key={lineIndex}>
        {parts.map((part, partIndex) => {
          if (!part) return null;

          // Format bold WhatsApp: *teks*
          if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
            return (
              <strong key={partIndex}>
                {renderBoldContent(part.slice(1, -1))}
              </strong>
            );
          }

          // Format mention PIC: @628xxxx
          if (MENTION_REGEX.test(part)) {
            return <Mention key={partIndex}>{part}</Mention>;
          }

          return <span key={partIndex}>{part}</span>;
        })}

        {lineIndex < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
};

export default formatMessage;