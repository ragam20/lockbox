import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "./button";

export function CopyButton({ value, label, iconOnly = false }: {
  value: string;
  label: string;
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Berhasil disalin.");
    } catch {
      setCopied(false);
      toast.error("Gagal menyalin. Periksa izin clipboard.");
    }
  }

  return (
    <Button
      type="button"
      disabled={!value}
      variant={iconOnly ? "ghost" : "outline"}
      size={iconOnly ? "icon" : "default"}
      aria-label={label}
      onClick={copy}
    >
      {copied ? (
        <Check className="text-success motion-safe:animate-in motion-safe:zoom-in-75 duration-150" />
      ) : (
        <Copy />
      )}
      {!iconOnly && label}
    </Button>
  );
}
