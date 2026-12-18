import { SkeletonLoading } from "@/components/effects/skeleton-loading";
import { EmptyState } from "@/components/ui/chip/empty-state";
import { useRef, useState } from "react";
import {
  Archive,
  Ellipsis,
  KeyRound,
  LockKeyhole,
  NotebookText,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { AppPagination } from "@/components/ui/pagination/app-pagination";
import { VaultFilter } from "@/components/ui/popover/vault-filter";
import { queryClient } from "@/lib/react-query";
import type { VaultItem } from "@/types/entity";
import { getSortQuery, type SortValue } from "@/types/params";
import { useGetItemsQuery } from "../api/get-items";
import { useArchive } from "../api/archive";
import { useUnArchive } from "../api/unarchive";
import { useVaultDelete } from "../api/delete-item";
import { useSetFavorite } from "../api/set-favorite";
import { useDeleteFavorite } from "../api/delete-favorite";
import { typeLabels, type ItemType } from "../lib/item-fields";
import { VaultItemDetail } from "./detail-vault-item";
import { VaultEditor } from "./vault-editor";

const icons = {
  password: LockKeyhole,
  note: NotebookText,
  apiKey: KeyRound,
  favorite: Star,
};
const categories = { ...typeLabels, favorite: "Favorit" };
type Category = keyof typeof categories;
type Editor = { type: ItemType; item?: VaultItem };

export function VaultWorkspace({ archived = false }: { archived?: boolean }) {
  const [category, setCategory] = useState<Category>("password");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortValue>("newest");
  const [selectedId, setSelectedId] = useState<string>();
  const [editor, setEditor] = useState<Editor>();
  const [deleting, setDeleting] = useState<VaultItem>();
  const rowTrigger = useRef<HTMLButtonElement | null>(null);
  const dialogTrigger = useRef<HTMLElement | null>(null);
  function restoreDialogFocus() {
    requestAnimationFrame(() =>
      (dialogTrigger.current?.isConnected
        ? dialogTrigger.current
        : titleRef.current
      )?.focus(),
    );
  }
  const titleRef = useRef<HTMLHeadingElement>(null);
  const order = getSortQuery(sort);
  const query = useGetItemsQuery({
    type: archived || category === "favorite" ? "all" : category,
    favorite: (!archived && category === "favorite") || undefined,
    archive: archived || undefined,
    search: search || undefined,
    page,
    limit: 10,
    sortBy: order.field + "," + order.order,
  });
  const rows = query.data?.data ?? [];
  const selected = rows.find((row) => row.id === selectedId);
  const archive = useArchive();
  const restore = useUnArchive();
  const remove = useVaultDelete();
  const favorite = useSetFavorite();
  const unfavorite = useDeleteFavorite();
  const busy = [archive, restore, remove, favorite, unfavorite].some(
    (action) => action.isPending,
  );

  function closeDetail() {
    setSelectedId(undefined);
    requestAnimationFrame(() =>
      (rowTrigger.current?.isConnected
        ? rowTrigger.current
        : titleRef.current
      )?.focus(),
    );
  }
  function changeSearch(value: string) {
    setSearch(value.trim());
    setPage(1);
    setSelectedId(undefined);
  }
  async function changeItem(
    action: typeof remove,
    item: VaultItem,
    message: string,
  ) {
    try {
      await action.mutateAsync(item.id);
      if (action === remove) setDeleting(undefined);
      await queryClient.invalidateQueries({ queryKey: ["vault", "items"] });
      toast.success(message);
    } catch {
      toast.error("Gagal memperbarui item. Coba lagi.");
    }
  }
  const totalPages = query.data?.meta.totalPages;
  if (totalPages !== undefined && page > Math.max(1, totalPages))
    setPage(Math.max(1, totalPages));

  return (
    <div className="mx-auto w-full max-w-screen-2xl p-4 md:p-6">
      <div className={selected ? "hidden lg:block" : ""}>
        <header className="mb-6 flex items-center justify-between gap-4">
          <h1 ref={titleRef} tabIndex={-1} className="type-heading-1 scroll-mt-20">
            {archived ? "Arsip" : "Brankas"}
          </h1>
          {!archived && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  onFocus={(e) => {
                    dialogTrigger.current = e.currentTarget;
                  }}
                >
                  <Plus /> Item baru
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {(Object.keys(typeLabels) as ItemType[]).map((type) => {
                  const Icon = icons[type];
                  return (
                    <DropdownMenuItem
                      key={type}
                      onSelect={() => setEditor({ type })}
                    >
                      <Icon />
                      {typeLabels[type]}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>
        {!archived && (
          <nav
            aria-label="Kategori brankas"
            className="mb-6 grid grid-cols-2 gap-1 border-b pb-3 sm:flex sm:flex-wrap"
          >
            {(Object.keys(categories) as Category[]).map((value) => {
              const Icon = icons[value];
              return (
                <Button
                  key={value}
                  variant="ghost"
                  aria-pressed={category === value}
                  className="px-3 text-muted-foreground aria-pressed:bg-primary/15 aria-pressed:text-foreground aria-pressed:font-semibold aria-pressed:[&_svg]:text-highlight"
                  onClick={() => {
                    if (category !== value) {
                      setCategory(value);
                      changeSearch("");
                      setDraft("");
                      setSort("newest");
                    }
                  }}
                >
                  <Icon />
                  {categories[value]}
                </Button>
              );
            })}
          </nav>
        )}
      </div>
      <div
        className={
          selected
            ? "grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_min(42%,420px)] xl:gap-6"
            : ""
        }
      >
        <section
          aria-label="Daftar item"
          className={selected ? "hidden min-w-0 lg:block" : "min-w-0"}
        >
          <form
            className="mb-4 flex flex-wrap items-end gap-2 rounded-lg border bg-card p-3"
            onSubmit={(event) => {
              event.preventDefault();
              changeSearch(draft);
            }}
          >
            <label className="min-w-28 flex-1 text-[13px] font-medium">
              Cari berdasarkan judul
              <Input
                type="search"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (!e.target.value) changeSearch("");
                }}
                className="mt-2"
                placeholder="Cari item…"
              />
            </label>
            <Button variant="outline" size="icon" aria-label="Cari">
              <Search />
            </Button>
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Hapus pencarian"
                onClick={() => {
                  setDraft("");
                  changeSearch("");
                }}
              >
                <X />
              </Button>
            )}
            <VaultFilter
              value={sort}
              onValueChange={(value) => {
                setSort(value);
                setPage(1);
                setSelectedId(undefined);
              }}
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Urutkan item"
              >
                <SlidersHorizontal />
              </Button>
            </VaultFilter>
          </form>
          {query.isError ? (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/50 bg-card p-6">
              Gagal memuat item.{" "}
              <Button variant="outline" onClick={() => query.refetch()}>
                Coba lagi
              </Button>
            </div>
          ) : query.isPending ? (
            <div role="status">
              <span className="sr-only">Memuat item…</span>
              <SkeletonLoading />
            </div>
          ) : !rows.length ? (
            <EmptyState>
              {search
                ? "Tidak ada judul yang cocok. Coba kata lain."
                : archived
                  ? "Arsip masih kosong."
                  : category === "favorite"
                    ? "Belum ada item favorit."
                    : "Belum ada item di kategori ini. Pilih “Item baru” untuk menambahkan."}
            </EmptyState>
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {rows.map((item) => {
                const Icon = icons[item.itemType];
                const starred =
                  Boolean(item.favoriteAt) ||
                  (!archived && category === "favorite");
                return (
                  <li
                    key={item.id}
                    className="flex items-center gap-1 px-2 transition-colors duration-150 first:rounded-t-lg last:rounded-b-lg hover:bg-secondary/40 aria-current:bg-primary/15 aria-current:inset-ring-1 aria-current:inset-ring-highlight/60"
                    aria-current={selectedId === item.id || undefined}
                  >
                    <button
                      aria-label={item.title}
                      aria-description={
                        typeLabels[item.itemType] + (starred ? ", favorit" : "")
                      }
                      className="flex min-h-16 min-w-0 flex-1 scroll-mt-20 cursor-pointer items-center gap-3 rounded-md px-2 text-left font-medium"
                      onClick={(event) => {
                        rowTrigger.current = event.currentTarget;
                        setSelectedId(item.id);
                      }}
                    >
                      <Icon
                        size={20}
                        className="size-9 shrink-0 rounded-md border bg-background p-2 text-highlight"
                        aria-label={typeLabels[item.itemType]}
                      />
                      <span className="truncate">{item.title}</span>
                      {starred && (
                        <Star
                          size={16}
                          aria-label="Favorit"
                          className="shrink-0 fill-current text-warning"
                        />
                      )}
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          onFocus={(e) => {
                            dialogTrigger.current = e.currentTarget;
                          }}
                          disabled={busy}
                          variant="ghost"
                          size="icon"
                          aria-label={`Menu ${item.title}`}
                        >
                          <Ellipsis />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {!archived && (
                          <DropdownMenuItem
                            onSelect={() =>
                              setEditor({ type: item.itemType, item })
                            }
                          >
                            <Pencil />
                            Ubah
                          </DropdownMenuItem>
                        )}
                        {!archived && (
                          <DropdownMenuItem
                            onSelect={() =>
                              changeItem(
                                starred ? unfavorite : favorite,
                                item,
                                "Favorit diperbarui.",
                              )
                            }
                          >
                            <Star />
                            {starred ? "Hapus favorit" : "Tambah ke favorit"}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onSelect={() =>
                            changeItem(
                              archived ? restore : archive,
                              item,
                              archived
                                ? "Item dipulihkan."
                                : "Item diarsipkan.",
                            )
                          }
                        >
                          {archived ? <RotateCcw /> : <Archive />}
                          {archived ? "Pulihkan" : "Arsipkan"}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => setDeleting(item)}
                        >
                          <Trash2 />
                          Hapus
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                );
              })}
            </ul>
          )}
          {!!totalPages && totalPages > 1 && (
            <AppPagination
              className="mt-4"
              page={page}
              totalPages={totalPages}
              onPageChange={(value) => {
                setPage(value);
                setSelectedId(undefined);
              }}
            />
          )}
        </section>
        {selected && !editor && (
          <VaultItemDetail
            key={selected.id + selected.ciphertext}
            item={selected}
            onBack={closeDetail}
            onEdit={
              archived
                ? undefined
                : () => setEditor({ type: selected.itemType, item: selected })
            }
          />
        )}
      </div>
      {editor && (
        <VaultEditor
          {...editor}
          onClose={() => {
            setEditor(undefined);
            restoreDialogFocus();
          }}
        />
      )}
      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setDeleting(undefined);
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreDialogFocus();
          }}
        >
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="size-5 text-destructive" /> Hapus item?
          </DialogTitle>
          <DialogDescription>
            Item yang dihapus tidak dapat dipulihkan.
          </DialogDescription>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={remove.isPending}
              onClick={() => setDeleting(undefined)}
            >
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() =>
                deleting && changeItem(remove, deleting, "Item dihapus.")
              }
            >
              Hapus item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
