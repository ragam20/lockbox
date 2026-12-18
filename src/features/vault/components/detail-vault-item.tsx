import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Pencil } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";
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
  return (
    <div className="border-b py-4">
      <dt className="text-[13px] font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-2 flex items-start gap-1 rounded-md border bg-background py-1 pr-1 pl-3">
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
        <CopyButton value={value} label={`Salin ${label}`} iconOnly />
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
      className="min-w-0 self-start rounded-lg border bg-card p-4 duration-180 ease-out motion-safe:animate-in motion-safe:slide-in-from-right-2 md:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" onClick={onBack} className="-ml-3">
          <ArrowLeft /> Kembali
        </Button>
        {onEdit && (
          <Button variant="outline" onClick={onEdit}>
            <Pencil /> Ubah
          </Button>
        )}
      </div>
      <p className="mt-4 text-muted-foreground">{typeLabels[item.itemType]}</p>
      <h2
        id="detail-title"
        ref={heading}
        tabIndex={-1}
        className="type-heading-2 mt-1 scroll-mt-48 border-b pb-5 wrap-anywhere"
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
      <dl className="mt-5 grid gap-2 text-xs text-muted-foreground">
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
    </section>
  );
}
