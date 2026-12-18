import { LockKeyhole } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button, SubmitButton } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { FormField, PasswordFormField } from "@/components/ui/form/form";
import { Input } from "@/components/ui/input";
import { queryClient } from "@/lib/react-query";
import { useAppStore } from "@/lib/store";
import type { VaultItem } from "@/types/entity";
import { useCreatePassword } from "../api/create-password";
import { useCreateApiKey } from "../api/create-api-key";
import { useCreateNote } from "../api/create-note";
import { useUpdateVault } from "../api/update-item";
import {
  encryptFields,
  typeLabels,
  useItemFields,
  type ItemFields,
  type ItemType,
} from "../lib/item-fields";

type EditorProps = { type: ItemType; item?: VaultItem; onClose: () => void };

export function VaultEditor(props: EditorProps) {
  const { fields, failed, masterKey, salt } = useItemFields(props.item);
  if (!masterKey || !salt || (props.item && !fields)) {
    return (
      <Dialog open onOpenChange={props.onClose}>
        <DialogContent>
          <DialogTitle>
            {failed ? "Gagal membuka formulir" : "Memuat formulir…"}
          </DialogTitle>
          <DialogDescription>
            {failed ? "Tutup formulir lalu coba lagi." : "Menyiapkan brankas."}
          </DialogDescription>
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <EditorForm {...props} fields={fields} masterKey={masterKey} salt={salt} />
  );
}

function EditorForm({
  type,
  item,
  fields,
  masterKey,
  salt,
  onClose,
}: EditorProps & {
  fields?: ItemFields;
  masterKey: Uint8Array;
  salt: string;
}) {
  const form = useForm<ItemFields & { title: string }>({
    defaultValues: { title: item?.title ?? "", description: "", ...fields },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const [visible, setVisible] = useState(false);
  const [noteVisible, setNoteVisible] = useState(!fields?.description);
  const [discard, setDiscard] = useState(false);
  const discardTrigger = useRef<HTMLElement | null>(null);
  const password = useCreatePassword();
  const apiKey = useCreateApiKey();
  const note = useCreateNote();
  const update = useUpdateVault();
  const secretName = type === "password" ? "password" : "key";

  function requestClose() {
    if (isSubmitting) return;
    if (!isDirty) {
      onClose();
      return;
    }
    discardTrigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setDiscard(true);
  }
  const save = form.handleSubmit(
    async ({ title, description = "", url, password: secret, key }) => {
      const payload: ItemFields = { description };
      if (type === "password")
        Object.assign(payload, { url, password: secret });
      if (type === "apiKey") payload.key = key;
      try {
        const encrypted = await encryptFields(payload, masterKey, salt);
        if (useAppStore.getState().appCrypto.masterKey !== masterKey) return;
        const input = { title, itemType: type, ...encrypted };
        if (item) await update.mutateAsync({ ...input, id: item.id });
        else await { password, apiKey, note }[type].mutateAsync(input);
        await queryClient.invalidateQueries({ queryKey: ["vault", "items"] });
        toast.success("Item disimpan.");
        onClose();
      } catch {
        toast.error("Gagal menyimpan item. Coba lagi.");
      }
    },
  );
  return (
    <Dialog open onOpenChange={requestClose}>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle className="border-b pb-4">
          {item ? "Ubah" : "Tambah"} {typeLabels[type]}
        </DialogTitle>
        <form onSubmit={save}>
          <FormField label="Judul" error={errors.title}>
            <Input
              {...form.register("title", { required: "Masukkan judul." })}
            />
          </FormField>
          {type === "password" && (
            <FormField label="URL (opsional)" error={errors.url}>
              <Input
                {...form.register("url", {
                  validate: (value) =>
                    !item ||
                    !value ||
                    URL.canParse(value) ||
                    "Masukkan URL yang valid.",
                })}
              />
            </FormField>
          )}
          {type !== "note" && (
            <PasswordFormField
              label={typeLabels[type]}
              error={errors[secretName]}
              showPassword={visible}
              setShowPassword={setVisible}
            >
              <Input
                type={visible ? "text" : "password"}
                autoComplete="off"
                className="font-mono"
                {...form.register(secretName, {
                  required: type === "apiKey" || !item ? "Wajib diisi." : false,
                })}
              />
            </PasswordFormField>
          )}
          {noteVisible ? (
            <FormField label="Catatan">
              <textarea
                rows={4}
                className="w-full rounded-md border border-input bg-background p-3 font-mono"
                {...form.register("description")}
              />
            </FormField>
          ) : (
            <div className="my-4 flex items-center justify-between">
              <span>Catatan</span>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setNoteVisible(true);
                  requestAnimationFrame(() => form.setFocus("description"));
                }}
              >
                Tampilkan catatan
              </Button>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              className="sm:mr-auto"
              onClick={() => useAppStore.getState().appCrypto.clear()}
            >
              <LockKeyhole /> Kunci
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={requestClose}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <SubmitButton loading={isSubmitting} type="submit">
              Simpan
            </SubmitButton>
          </DialogFooter>
        </form>
        <Dialog open={discard} onOpenChange={setDiscard}>
          <DialogContent
            onCloseAutoFocus={(event) => {
              if (!discardTrigger.current?.isConnected) return;
              event.preventDefault();
              discardTrigger.current.focus();
            }}
          >
            <DialogTitle>Buang perubahan?</DialogTitle>
            <DialogDescription>
              Perubahan pada item ini belum disimpan.
            </DialogDescription>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDiscard(false)}>
                Lanjut mengedit
              </Button>
              <Button variant="destructive" onClick={onClose}>
                Buang perubahan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
