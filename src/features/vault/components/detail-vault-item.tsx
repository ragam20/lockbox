import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, Eye, EyeOff, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { VaultItem } from "@/types/entity";
import { typeLabels, useItemFields } from "../lib/item-fields";

function DetailField({
  label,
  value,
  secret = false,
}: {
  label: string;
  value?: string;
  secret?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  if (!value) return null;
  async function copy() {
    try {
      await navigator.clipboard.writeText(value!);
      toast.success("Berhasil disalin.");
    } catch {
      toast.error("Gagal menyalin. Periksa izin clipboard.");
    }
  }
  return (
    <div className="border-b py-3">
      <dt className="font-medium text-muted-foreground">{label}</dt>
      <dd className="flex items-start gap-1">
        <span className="min-w-0 flex-1 self-center whitespace-pre-wrap break-all font-mono">
          {secret && !visible ? "••••••••" : value}
        </span>
        {secret && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${visible ? "Sembunyikan" : "Tampilkan"} ${label}`}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Salin ${label}`}
          onClick={copy}
        >
          <Copy />
        </Button>
      </dd>
    </div>
  );
}

export function VaultItemDetail({
  item,
  onBack,
  onEdit,
}: {
  item: VaultItem;
  onBack: () => void;
  onEdit?: () => void;
}) {
  const { fields, failed } = useItemFields(item);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [item.id]);
  return (
    <section
      aria-labelledby="detail-title"
      className="min-w-0 self-start rounded-lg border bg-card p-4 md:p-6"
    >
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft /> Kembali
      </Button>
      <p className="mt-4 text-muted-foreground">{typeLabels[item.itemType]}</p>
      <h2
        id="detail-title"
        ref={heading}
        tabIndex={-1}
        className="break-words text-xl font-semibold"
      >
        {item.title}
      </h2>
      {failed ? (
        <p role="alert" className="my-4 text-destructive">
          Gagal membuka item. Tutup lalu coba lagi.
        </p>
      ) : !fields ? (
        <p role="status">Memuat detail…</p>
      ) : (
        <dl>
          <DetailField label="URL" value={fields.url} />
          <DetailField label="Password" value={fields.password} secret />
          <DetailField label="API key" value={fields.key} secret />
          <DetailField label="Catatan" value={fields.description} secret />
        </dl>
      )}
      <dl className="my-4 grid gap-2 text-xs text-muted-foreground">
        {(
          [
            ["Dibuat", item.createdAt],
            ["Diperbarui", item.updatedAt],
          ] as const
        ).map(
          ([label, date]) =>
            date && (
              <div key={label} className="flex justify-between gap-2">
                <dt>{label}</dt>
                <dd className="tabular-nums">
                  {new Date(date).toLocaleString("id-ID")}
                </dd>
              </div>
            ),
        )}
      </dl>
      {onEdit && (
        <Button variant="outline" onClick={onEdit}>
          <Pencil /> Ubah
        </Button>
      )}
    </section>
  );
}
