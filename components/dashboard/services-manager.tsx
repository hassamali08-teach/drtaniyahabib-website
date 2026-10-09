"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronDown,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createCategory,
  updateCategory,
  toggleCategoryActive,
  deleteCategory,
  createService,
  updateService,
  toggleServiceActive,
  deleteService,
} from "@/lib/actions/settings";
import { formatPKR } from "@/lib/dashboard-utils";

type ServiceRow = {
  id: string;
  name: string;
  description: string;
  active: boolean;
  categoryId: string;
  price: number | null;
  priceNote: string | null;
  group: string | null;
};

type CategoryRow = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  active: boolean;
  services: ServiceRow[];
};

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mt-2 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 text-xs text-destructive">
      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </div>
  );
}

export function ServicesManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [expanded, setExpanded] = React.useState<Set<string>>(
    new Set(categories.map((c) => c.id))
  );

  const [categorySheet, setCategorySheet] = React.useState<{
    mode: "create" | "edit";
    category?: CategoryRow;
  } | null>(null);

  const [serviceSheet, setServiceSheet] = React.useState<{
    mode: "create" | "edit";
    categoryId: string;
    service?: ServiceRow;
  } | null>(null);

  function toggleExpanded(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function refresh() {
    router.refresh();
  }

  return (
    <div>
      <div className="flex justify-end">
        <Button
          className="cursor-pointer rounded-full"
          onClick={() => setCategorySheet({ mode: "create" })}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      <div className="mt-4 space-y-4">
        {categories.map((category) => (
          <div
            key={category.id}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="flex items-center justify-between gap-3 p-4">
              <button
                type="button"
                onClick={() => toggleExpanded(category.id)}
                className="flex flex-1 cursor-pointer items-center gap-2 text-left"
              >
                <ChevronDown
                  className={`size-4 shrink-0 text-muted-foreground transition-transform ${
                    expanded.has(category.id) ? "" : "-rotate-90"
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-base font-semibold text-foreground">
                      {category.name}
                    </span>
                    <Badge variant={category.active ? "secondary" : "outline"}>
                      {category.active ? "Active" : "Hidden"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {category.services.length} services
                    </span>
                  </div>
                  {category.tagline && (
                    <p className="text-xs text-muted-foreground">{category.tagline}</p>
                  )}
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="cursor-pointer"
                  onClick={() => setCategorySheet({ mode: "edit", category })}
                  aria-label={`Edit ${category.name}`}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                </Button>
                <CategoryToggle category={category} onDone={refresh} />
                <CategoryDeleteButton category={category} onDone={refresh} />
              </div>
            </div>

            {expanded.has(category.id) && (
              <div className="border-t border-border">
                {category.services.length === 0 && (
                  <p className="p-4 text-sm text-muted-foreground">
                    No services in this category yet.
                  </p>
                )}
                {category.services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {service.name}
                        </p>
                        <Badge variant={service.active ? "secondary" : "outline"}>
                          {service.active ? "Active" : "Hidden"}
                        </Badge>
                        {service.group && (
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {service.group}
                          </span>
                        )}
                        <span className="ml-auto shrink-0 text-sm font-medium tabular-nums text-foreground">
                          {service.price == null
                            ? "On request"
                            : formatPKR(service.price)}
                          {service.priceNote && (
                            <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                              {service.priceNote}
                            </span>
                          )}
                        </span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {service.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="icon-sm"
                        className="cursor-pointer"
                        onClick={() =>
                          setServiceSheet({
                            mode: "edit",
                            categoryId: category.id,
                            service,
                          })
                        }
                        aria-label={`Edit ${service.name}`}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Button>
                      <ServiceToggle service={service} onDone={refresh} />
                      <ServiceDeleteButton service={service} onDone={refresh} />
                    </div>
                  </div>
                ))}
                <div className="p-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="cursor-pointer rounded-full"
                    onClick={() =>
                      setServiceSheet({ mode: "create", categoryId: category.id })
                    }
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Add service
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <CategorySheet
        state={categorySheet}
        onClose={() => setCategorySheet(null)}
        onDone={refresh}
      />
      <ServiceSheet
        state={serviceSheet}
        categories={categories}
        onClose={() => setServiceSheet(null)}
        onDone={refresh}
      />
    </div>
  );
}

function CategoryToggle({
  category,
  onDone,
}: {
  category: CategoryRow;
  onDone: () => void;
}) {
  const [loading, setLoading] = React.useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={loading}
      className="cursor-pointer"
      onClick={async () => {
        setLoading(true);
        try {
          await toggleCategoryActive(category.id, !category.active);
          onDone();
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : category.active ? (
        "Hide"
      ) : (
        "Show"
      )}
    </Button>
  );
}

function CategoryDeleteButton({
  category,
  onDone,
}: {
  category: CategoryRow;
  onDone: () => void;
}) {
  const [loading, setLoading] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <Button
          variant="destructive"
          size="sm"
          disabled={loading}
          className="cursor-pointer"
          onClick={async () => {
            setLoading(true);
            setError(null);
            try {
              await deleteCategory(category.id);
              onDone();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Failed to delete.");
              setConfirming(false);
            } finally {
              setLoading(false);
            }
          }}
        >
          Confirm
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          onClick={() => setConfirming(false)}
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="icon-sm"
        className="cursor-pointer text-destructive hover:bg-destructive/10"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${category.name}`}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </Button>
      {error && (
        <span className="ml-1 text-xs text-destructive">{error}</span>
      )}
    </>
  );
}

function ServiceToggle({
  service,
  onDone,
}: {
  service: ServiceRow;
  onDone: () => void;
}) {
  const [loading, setLoading] = React.useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={loading}
      className="cursor-pointer"
      onClick={async () => {
        setLoading(true);
        try {
          await toggleServiceActive(service.id, !service.active);
          onDone();
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
      ) : service.active ? (
        "Hide"
      ) : (
        "Show"
      )}
    </Button>
  );
}

function ServiceDeleteButton({
  service,
  onDone,
}: {
  service: ServiceRow;
  onDone: () => void;
}) {
  const [loading, setLoading] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <Button
          variant="destructive"
          size="sm"
          disabled={loading}
          className="cursor-pointer"
          onClick={async () => {
            setLoading(true);
            setError(null);
            try {
              await deleteService(service.id);
              onDone();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Failed to delete.");
              setConfirming(false);
            } finally {
              setLoading(false);
            }
          }}
        >
          Confirm
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          onClick={() => setConfirming(false)}
        >
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        size="icon-sm"
        className="cursor-pointer text-destructive hover:bg-destructive/10"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${service.name}`}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </Button>
      {error && <span className="ml-1 text-xs text-destructive">{error}</span>}
    </>
  );
}

function CategorySheet({
  state,
  onClose,
  onDone,
}: {
  state: { mode: "create" | "edit"; category?: CategoryRow } | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [name, setName] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (state?.category) {
      setName(state.category.name);
      setTagline(state.category.tagline);
      setDescription(state.category.description);
    } else {
      setName("");
      setTagline("");
      setDescription("");
    }
    setError(null);
  }, [state]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (state?.mode === "edit" && state.category) {
        await updateCategory(state.category.id, { name, tagline, description });
      } else {
        await createCategory({ name, tagline, description });
      }
      onDone();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={!!state} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">
            {state?.mode === "edit" ? "Edit Category" : "Add Category"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          <ErrorNote message={error} />
          <div>
            <Label htmlFor="cat-name">Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="cat-tagline">Tagline</Label>
            <Input
              id="cat-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="cat-description">Description</Label>
            <Textarea
              id="cat-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1.5"
            />
          </div>
          <div className="mt-2 flex gap-2">
            <SheetClose
              render={<Button type="button" variant="outline" className="cursor-pointer" />}
            >
              Cancel
            </SheetClose>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 cursor-pointer rounded-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Save
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function ServiceSheet({
  state,
  categories,
  onClose,
  onDone,
}: {
  state: { mode: "create" | "edit"; categoryId: string; service?: ServiceRow } | null;
  categories: CategoryRow[];
  onClose: () => void;
  onDone: () => void;
}) {
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [priceNote, setPriceNote] = React.useState("");
  const [group, setGroup] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (state?.service) {
      setName(state.service.name);
      setDescription(state.service.description);
      setCategoryId(state.service.categoryId);
      setPrice(state.service.price == null ? "" : String(state.service.price));
      setPriceNote(state.service.priceNote ?? "");
      setGroup(state.service.group ?? "");
    } else if (state) {
      setName("");
      setDescription("");
      setCategoryId(state.categoryId);
      setPrice("");
      setPriceNote("");
      setGroup("");
    }
    setError(null);
  }, [state]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (state?.mode === "edit" && state.service) {
        await updateService(state.service.id, {
          name,
          description,
          categoryId,
          price: price.trim() === "" ? null : Number(price),
          priceNote,
          group,
        });
      } else {
        await createService({
          name,
          description,
          categoryId,
          price: price.trim() === "" ? null : Number(price),
          priceNote,
          group,
        });
      }
      onDone();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={!!state} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-left font-heading">
            {state?.mode === "edit" ? "Edit Service" : "Add Service"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4 px-4 pb-6">
          <ErrorNote message={error} />
          <div>
            <Label htmlFor="svc-name">Name</Label>
            <Input
              id="svc-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-10"
            />
          </div>
          <div>
            <Label htmlFor="svc-category">Category</Label>
            <Select value={categoryId} onValueChange={(v) => setCategoryId(v ?? "")}>
              <SelectTrigger id="svc-category" className="mt-1.5 h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="svc-price">Price (PKR)</Label>
              <Input
                id="svc-price"
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="On request"
                className="mt-1.5 h-10"
              />
            </div>
            <div>
              <Label htmlFor="svc-price-note">Price note</Label>
              <Input
                id="svc-price-note"
                value={priceNote}
                onChange={(e) => setPriceNote(e.target.value)}
                placeholder="e.g. per tooth"
                className="mt-1.5 h-10"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="svc-group">Menu group</Label>
            <Input
              id="svc-group"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="e.g. Injectables & Fillers"
              className="mt-1.5 h-10"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Subheading within the category. Leave blank for none.
            </p>
          </div>
          <div>
            <Label htmlFor="svc-description">Description</Label>
            <Textarea
              id="svc-description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1.5"
            />
          </div>
          <div className="mt-2 flex gap-2">
            <SheetClose
              render={<Button type="button" variant="outline" className="cursor-pointer" />}
            >
              Cancel
            </SheetClose>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 cursor-pointer rounded-full"
            >
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Save
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
