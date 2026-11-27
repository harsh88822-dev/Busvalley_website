import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaChevronDown } from "react-icons/fa";
import { textMatchesQuery } from "../../../helpers/locationSearch";
import {
  Chevron,
  Menu,
  OptionButton,
  Placeholder,
  SearchField,
  Trigger,
  Wrap,
} from "./ThemeSelect.styles";

const ThemeSelect = ({
  value = "",
  onChange,
  options = [],
  placeholder = "",
  isRTL = false,
  themeColor = "#1e40af",
  id,
  name,
  title,
  compact = false,
  clearable = false,
  disabled = false,
  plain = false,
  searchable = false,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(false);
  const [menuBox, setMenuBox] = useState(null);
  const wrapRef = useRef(null);
  const menuRef = useRef(null);
  const inputRef = useRef(null);
  const blurTimer = useRef(null);
  const listId = useRef(`theme-select-${name || id || "list"}`).current;
  const selected = options.find((option) => String(option.value) === String(value));
  const label = selected?.label || "";

  const headerBottom = () => {
    const header = document.querySelector(".headerWrapper");
    return header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  };

  const placeMenu = () => {
    const node = wrapRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const gap = 6;
    const margin = 8;
    const width = Math.min(
      Math.max(Math.round(rect.width), searchable ? 280 : Math.round(rect.width)),
      window.innerWidth - margin * 2
    );
    const alignedLeft = isRTL ? rect.right - width : rect.left;
    const left = Math.round(Math.min(
      Math.max(margin, alignedLeft),
      window.innerWidth - width - margin
    ));
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - gap - margin);
    const spaceAbove = Math.max(0, rect.top - headerBottom() - gap - margin);
    const openUp = spaceBelow < 96 && spaceAbove > spaceBelow;
    const room = openUp ? spaceAbove : spaceBelow;
    const maxHeight = Math.round(Math.max(72, Math.min(320, room || 72)));
    const next = openUp
      ? {
          left,
          width,
          maxHeight,
          top: undefined,
          bottom: Math.round(window.innerHeight - rect.top + gap),
        }
      : {
          left,
          width,
          maxHeight,
          top: Math.round(rect.bottom + gap),
          bottom: undefined,
        };
    setMenuBox((prev) => (
      prev
      && prev.left === next.left
      && prev.width === next.width
      && prev.maxHeight === next.maxHeight
      && prev.top === next.top
      && prev.bottom === next.bottom
        ? prev
        : next
    ));
  };

  const openMenu = () => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    const node = wrapRef.current;
    if (node) {
      const rect = node.getBoundingClientRect();
      const wanted = 240;
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < wanted) {
        const maxShift = Math.max(0, rect.top - headerBottom() - 12);
        const shift = Math.min(wanted - spaceBelow, maxShift);
        if (shift > 8) window.scrollBy(0, shift);
      }
    }
    setEditing(true);
    setQuery("");
    setOpen(true);
    placeMenu();
  };

  useEffect(() => {
    if (!open) return undefined;
    let frame = 0;
    const track = () => {
      placeMenu();
      frame = window.requestAnimationFrame(track);
    };
    frame = window.requestAnimationFrame(track);
    const close = (event) => {
      if (wrapRef.current?.contains(event.target)) return;
      if (menuRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, compact, isRTL, searchable]);

  const choose = (next) => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    onChange?.(next);
    setQuery("");
    setEditing(false);
    setOpen(false);
  };

  useEffect(() => () => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
  }, []);

  const visibleOptions = searchable && query.trim()
    ? options.filter((option) =>
        textMatchesQuery(option.searchText || option.label, query)
      )
    : options;

  return (
    <Wrap ref={wrapRef} isRTL={isRTL}>
      <Trigger
        as={searchable ? "div" : "button"}
        type={searchable ? undefined : "button"}
        id={id}
        name={name}
        $themeColor={themeColor}
        $compact={compact}
        $filled={Boolean(value)}
        $open={open}
        $disabled={disabled}
        $plain={plain}
        disabled={disabled}
        isRTL={isRTL}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        title={title || label || placeholder}
        onMouseDown={(event) => {
          if (disabled || !searchable || event.button !== 0) return;
          if (event.target !== inputRef.current) event.preventDefault();
          openMenu();
          inputRef.current?.focus({ preventScroll: true });
        }}
        onClick={() => {
          if (disabled) return;
          if (searchable) {
            openMenu();
            inputRef.current?.focus({ preventScroll: true });
            return;
          }
          setQuery("");
          setOpen((current) => !current);
          placeMenu();
        }}
      >
        {searchable ? (
          <SearchField
            ref={inputRef}
            dir={isRTL ? "rtl" : "ltr"}
            value={editing ? query : label}
            placeholder={placeholder}
            aria-autocomplete="list"
            aria-controls={listId}
            onFocus={() => {
              if (disabled) return;
              openMenu();
            }}
            onBlur={() => {
              blurTimer.current = setTimeout(() => {
                setEditing(false);
                setOpen(false);
              }, 180);
            }}
            onChange={(event) => {
              setEditing(true);
              setQuery(event.target.value);
              setOpen(true);
              placeMenu();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setEditing(false);
                setOpen(false);
                event.currentTarget.blur();
              }
              if (event.key === "Enter") {
                event.preventDefault();
                const first = visibleOptions[0];
                if (first) choose(first.value);
              }
            }}
          />
        ) : label ? (
          <span
            dir={selected?.dir || (isRTL ? "rtl" : "ltr")}
            style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          >
            {label}
          </span>
        ) : (
          <Placeholder>{placeholder}</Placeholder>
        )}
        <Chevron $open={open} aria-hidden>
          <FaChevronDown />
        </Chevron>
      </Trigger>
      {open && !disabled && menuBox
        ? createPortal(
        <Menu
          ref={menuRef}
          id={listId}
          role="listbox"
          isRTL={isRTL}
          style={menuBox}
        >
          {clearable && !searchable && placeholder ? (
            <OptionButton
              type="button"
              role="option"
              aria-selected={!value}
              $muted
              $themeColor={themeColor}
              onClick={() => choose("")}
            >
              {placeholder}
            </OptionButton>
          ) : null}
          {visibleOptions.length === 0 && options.length > 0 ? (
            <OptionButton type="button" $muted $themeColor={themeColor} disabled>
              No matches
            </OptionButton>
          ) : null}
          {visibleOptions.map((option) => {
            const active = String(option.value) === String(value);
            const optionDir = option.dir || (isRTL ? "rtl" : "ltr");
            return (
              <OptionButton
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                $active={active}
                $themeColor={themeColor}
                title={option.label}
                dir={optionDir}
                onMouseDown={(event) => {
                  event.preventDefault();
                  if (blurTimer.current) clearTimeout(blurTimer.current);
                  choose(option.value);
                }}
              >
                {option.label}
              </OptionButton>
            );
          })}
        </Menu>,
        document.body
      )
        : null}
    </Wrap>
  );
};

export default ThemeSelect;
