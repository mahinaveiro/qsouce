"use client";

import { Check, ChevronDown } from "lucide-react";
import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ButtonHTMLAttributes,
  ChangeEvent,
  InputHTMLAttributes,
  KeyboardEvent,
  OptionHTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const fieldClass =
  "w-full rounded-md border border-transparent bg-surface-2 px-3 py-2 text-sm text-text outline-none transition-colors duration-150 placeholder:text-muted hover:bg-surface-hover focus:border-transparent focus:bg-surface-hover focus:shadow-[inset_0_-1px_0_rgba(225,132,34,0.42)] focus-visible:outline-none";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(fieldClass, className)} {...props} />;
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(fieldClass, "min-h-28 resize-y leading-6", className)}
        {...props}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select(
    {
      className,
      children,
      defaultValue,
      value,
      onChange,
      name,
      disabled,
      required,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) {
    const id = useId();
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const options = useMemo(() => parseOptions(children), [children]);
    const initialValue = String(value ?? defaultValue ?? options.find((option) => !option.disabled)?.value ?? "");
    const [internalValue, setInternalValue] = useState(initialValue);
    const selectedValue = String(value ?? internalValue);
    const selected = options.find((option) => option.value === selectedValue);
    const enabledOptions = options.filter((option) => !option.disabled);
    const selectedIndex = Math.max(0, options.findIndex((option) => option.value === selectedValue));

    useEffect(() => {
      function onPointerDown(event: PointerEvent) {
        if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
      }
      function onKeyDown(event: globalThis.KeyboardEvent) {
        if (event.key === "Escape") setOpen(false);
      }
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, []);

    function choose(nextValue: string) {
      const option = options.find((item) => item.value === nextValue);
      if (!option || option.disabled) return;
      setInternalValue(nextValue);
      setOpen(false);
      buttonRef.current?.focus();
      onChange?.({ target: { value: nextValue, name } } as unknown as ChangeEvent<HTMLSelectElement>);
    }

    function onButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (disabled) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setOpen((current) => !current);
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) setOpen(true);
        const direction = event.key === "ArrowDown" ? 1 : -1;
        let nextIndex = activeIndex;
        for (let step = 0; step < options.length; step += 1) {
          nextIndex = (nextIndex + direction + options.length) % options.length;
          if (!options[nextIndex]?.disabled) break;
        }
        setActiveIndex(nextIndex);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    }

    function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      if (event.key === "Enter") {
        event.preventDefault();
        choose(options[activeIndex]?.value ?? "");
      }
    }

    return (
      <div ref={wrapperRef} className={cn("relative min-w-0", className)}>
        <input
          ref={ref as Ref<HTMLInputElement>}
          type="hidden"
          name={name}
          value={selectedValue}
          required={required}
          readOnly
        />
        <button
          {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
          ref={buttonRef}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          onClick={() => {
            if (disabled) return;
            setActiveIndex(selectedIndex);
            setOpen((current) => !current);
          }}
          onKeyDown={onButtonKeyDown}
          className={cn(
            fieldClass,
            "flex min-h-10 items-center justify-between gap-2 text-left disabled:opacity-55",
            open && "bg-surface-hover",
          )}
        >
          <span className={cn("truncate", !selected?.value && "text-muted")}>
            {selected?.label ?? enabledOptions[0]?.label ?? "Choose"}
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-150", open && "rotate-180")} />
        </button>
        {open ? (
          <div
            id={`${id}-listbox`}
            role="listbox"
            tabIndex={-1}
            onKeyDown={onListKeyDown}
            className="no-scrollbar absolute left-0 right-0 top-[calc(100%+4px)] z-50 max-h-64 overflow-y-auto rounded-md border border-line bg-surface p-1 shadow-xl shadow-black/30"
          >
            {options.map((option, index) => (
              <button
                key={`${option.value}-${option.label}`}
                type="button"
                role="option"
                aria-selected={option.value === selectedValue}
                disabled={option.disabled}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(option.value)}
                className={cn(
                  "flex min-h-9 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-45",
                  index === activeIndex && "bg-surface-hover text-text",
                  option.value === selectedValue && "text-text",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {option.value === selectedValue ? <Check className="h-4 w-4 shrink-0 text-accent-strong" /> : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
);

function parseOptions(children: ReactNode) {
  return Children.toArray(children)
    .filter(isValidElement)
    .map((child) => {
      const element = child as ReactElement<OptionHTMLAttributes<HTMLOptionElement>>;
      const label = typeof element.props.children === "string" ? element.props.children : String(element.props.children ?? "");
      return {
        value: String(element.props.value ?? label),
        label,
        disabled: Boolean(element.props.disabled),
      };
    });
}

export function CustomMultiSelect({
  name,
  options,
  selected,
  onChange,
  max,
  placeholder = "Choose",
  label,
  className,
}: {
  name: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
  max: number;
  placeholder?: string;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function toggle(option: string) {
    if (selected.includes(option)) {
      onChange(selected.filter((item) => item !== option));
      return;
    }
    if (selected.length >= max) return;
    onChange([...selected, option]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((current) => !current);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length,
      );
    }
  }

  return (
    <div ref={wrapperRef} className={cn("relative min-w-0", className)}>
      <input type="hidden" name={name} value={selected.join(",")} readOnly />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onKeyDown}
        className={cn(
          fieldClass,
          "flex min-h-10 items-center justify-between gap-2 text-left",
          open && "bg-surface-hover",
        )}
      >
        <span className={cn("truncate", !selected.length && "text-muted")}>
          {selected.length ? `${selected.length} selected` : placeholder}
        </span>
        <span className="shrink-0 text-[11px] text-muted">
          {selected.length}/{max}
        </span>
      </button>
      {selected.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => toggle(item)}
              className="inline-flex min-h-7 items-center gap-1 rounded-md bg-surface-hover px-2 text-xs text-text"
              aria-label={`Remove ${item}`}
            >
              {item}
              <span className="text-muted">x</span>
            </button>
          ))}
        </div>
      ) : null}
      {open ? (
        <div
          id={`${id}-listbox`}
          role="listbox"
          aria-label={label}
          className="no-scrollbar absolute left-0 right-0 top-[calc(100%+4px)] z-50 max-h-72 overflow-y-auto rounded-md border border-line bg-surface p-1 shadow-xl shadow-black/30"
        >
          {options.map((option, index) => {
            const checked = selected.includes(option);
            const disabled = !checked && selected.length >= max;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={checked}
                disabled={disabled}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => toggle(option)}
                className={cn(
                  "flex min-h-9 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-45",
                  index === activeIndex && "bg-surface-hover text-text",
                  checked && "text-text",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{option}</span>
                {checked ? <Check className="h-4 w-4 shrink-0 text-accent-strong" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function FieldLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid gap-1.5 text-xs font-medium text-muted", className)}>
      {children}
    </label>
  );
}
