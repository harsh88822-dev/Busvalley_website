import React from "react";
import {
  getTicketCompanyName,
  isArabicText,
} from "../../../helpers";
import { CompanyNameInline, CompanyNameRoot } from "./TicketCompanyName.styles";

const renderCompanyName = (name, arabic) => {
  if (!arabic || !/\s/.test(name)) {
    return name;
  }

  const words = name.split(/[\s\u00A0]+/).filter(Boolean);
  return words.map((word, index) => (
    <React.Fragment key={`${word}-${index}`}>
      {index > 0 ? (
        <span className="arabic-word-gap" aria-hidden="true">
          {"\u00A0"}
        </span>
      ) : null}
      <span className="arabic-word">{word}</span>
    </React.Fragment>
  ));
};

const TicketCompanyName = ({
  ticket,
  accent,
  variant = "header",
  className,
}) => {
  const name = getTicketCompanyName(ticket);
  if (!name) return null;

  const arabic = isArabicText(name);
  const Root = variant === "inline" ? CompanyNameInline : CompanyNameRoot;

  return (
    <Root
      $accent={accent}
      className={`ticket-company-name arabic-safe-text ${className || ""}`.trim()}
      dir={arabic ? "rtl" : "auto"}
      lang={arabic ? "ar" : undefined}
    >
      {renderCompanyName(name, arabic)}
    </Root>
  );
};

export default TicketCompanyName;
