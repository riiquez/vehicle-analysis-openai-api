import { LucideIcon } from "lucide-react";

interface InputFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon: LucideIcon;
  multiline?: boolean;
  disabled?: boolean;
}

export function InputField({
  label,
  placeholder,
  value,
  onChange,
  icon: Icon,
  multiline = false,
  disabled = false,
}: InputFieldProps) {
  const baseClasses = `w-full bg-input border border-border rounded-xl px-4 py-3
                       text-foreground placeholder:text-muted-foreground/60
                       focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                       transition-all duration-200
                       ${disabled ? "opacity-50 cursor-not-allowed" : ""}`;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        <Icon className="w-4 h-4 inline mr-2 text-primary" />
        {label}
      </label>

      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={4}
          disabled={disabled}
          className={`${baseClasses} resize-none`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={baseClasses}
        />
      )}
    </div>
  );
}
