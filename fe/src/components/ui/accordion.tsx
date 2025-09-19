"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionItemProps {
  value: string;
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  defaultOpen?: boolean;
}

interface AccordionProps {
  type?: "single" | "multiple";
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  children: React.ReactNode;
  className?: string;
  collapsible?: boolean;
}

const AccordionContext = React.createContext<{
  value: string | string[] | undefined;
  onValueChange: (value: string | string[]) => void;
  type: "single" | "multiple";
  collapsible: boolean;
}>({
  value: undefined,
  onValueChange: () => {},
  type: "single",
  collapsible: false,
});

export const Accordion = ({
  type = "single",
  value,
  defaultValue,
  onValueChange,
  children,
  className,
  collapsible = false,
}: AccordionProps) => {
  const [internalValue, setInternalValue] = React.useState<string | string[]>(
    value || defaultValue || (type === "multiple" ? [] : "")
  );

  React.useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  const handleValueChange = React.useCallback(
    (newValue: string | string[]) => {
      setInternalValue(newValue);
      onValueChange?.(newValue);
    },
    [onValueChange]
  );

  return (
    <AccordionContext.Provider
      value={{
        value: value !== undefined ? value : internalValue,
        onValueChange: handleValueChange,
        type,
        collapsible,
      }}
    >
      <div className={cn("space-y-1", className)}>{children}</div>
    </AccordionContext.Provider>
  );
};

export const AccordionItem: React.FC<AccordionItemProps> = ({
  value,
  trigger,
  children,
  className,
  defaultOpen,
}) => {
  const { value: contextValue, onValueChange, type, collapsible } = React.useContext(AccordionContext);
  const [isOpen, setIsOpen] = React.useState(defaultOpen || false);

  React.useEffect(() => {
    if (type === "single") {
      setIsOpen(contextValue === value);
    } else {
      setIsOpen(Array.isArray(contextValue) && contextValue.includes(value));
    }
  }, [contextValue, value, type]);

  const handleToggle = () => {
    if (type === "single") {
      if (contextValue === value) {
        if (collapsible) {
          onValueChange("");
        }
      } else {
        onValueChange(value);
      }
    } else {
      if (Array.isArray(contextValue)) {
        if (contextValue.includes(value)) {
          onValueChange(contextValue.filter(v => v !== value));
        } else {
          onValueChange([...contextValue, value]);
        }
      }
    }
  };

  return (
    <div className={cn("border-b", className)}>
      <div
        onClick={handleToggle}
        className="flex cursor-pointer items-center justify-between py-3 font-medium transition-all rounded-md hover:bg-gray-700/50"
      >
        {trigger}
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-300",
            isOpen && "rotate-180"
          )}
        />
      </div>
      {isOpen && (
        <div className="overflow-hidden text-sm animate-accordion-down">
          <div className="pb-2 pt-1 border-l-2 border-primary/30 ml-2">{children}</div>
        </div>
      )}
    </div>
  );
};

// For compatibility with the original API
export const AccordionTrigger = ({ children }: { children: React.ReactNode }) => children;
export const AccordionContent = ({ children }: { children: React.ReactNode }) => children;