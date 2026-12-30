"use client";

import { useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { useToast } from "@/context/ToastContext";
import { EmptyRow, Field, Modal, PageHeader, Toggle } from "@/components/admin/ui";
import { IMG, sized } from "@/lib/image";
import { MYSTERY_SLUG } from "@/lib/mystery";
import { uploadPhoto } from "@/lib/upload";
import { slugify } from "@/lib/utils";
import type { ArtKind, Category, Collection } from "@/types/shop";

const KINDS: ArtKind[] = ["watch", "necklace", "chain-necklace", "pendant", "mangalsutra", "combo", "bangle", "bracelet", "chain-bracelet", "ring", "hoop", "stud", "drop"];
const MAX_HOME = 8;

export default function AdminCategories() {
  const { categories, collections, categoryCounts, saveCollection, deleteCollection, saveCategory, deleteCategory } = useAdmin();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<{ cat: Category; isNew: boolean } | null>(null);
  const [editingCol, setEditingCol] = useState<{ col: Collection; isNew: boolean } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const homeCount = categories.filter((c) => c.showOnHome).length;
  const count = (id: string) => categoryCounts[id] ?? 0;
  const fail = (e: unknown) => showToast(e instanceof Error ? e.message : "Something went wrong");

  const openCollection = (col: Collection | null) => {
    setError(null);
    const lastOrder = Math.max(-1, ...collections.filter((c) => c.slug !== MYSTERY_SLUG).map((c) => c.sortOrder));
    setEditingCol(col ? { col, isNew: false } : { isNew: true, col: { id: "new", name: "", slug: "", tagline: "", description: "", sortOrder: lastOrder + 1 } });
  };
  const setCol = (patch: Partial<Collection>) => setEditingCol((x) => x && { ...x, col: { ...x.col, ...patch } });

  const pickPhoto = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      setCol({ imageUrl: await uploadPhoto(file) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const saveCol = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCol) return;
    setSaving(true);
    setError(null);
    try {
      await saveCollection(editingCol.col, editingCol.isNew);
      showToast(editingCol.isNew ? "Collection added. Now add a category to it." : "Collection saved");
      setEditingCol(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const removeCol = (col: Collection) => {
    if (categories.some((c) => c.collectionId === col.id)) return showToast("Move or delete the categories in this collection first");
    if (confirm(`Delete collection “${col.name}”?`)) deleteCollection(col.id).then(() => showToast("Collection deleted")).catch(fail);
  };

  const startNew = (collectionId: string) =>
    setEditing({ isNew: true, cat: { id: "new", name: "", slug: "", collectionId, kind: "ring", description: "", active: true, showOnHome: false, sortOrder: categories.filter((c) => c.collectionId === collectionId).length + 1 } });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await saveCategory({ ...editing.cat, slug: editing.cat.slug || slugify(editing.cat.name) }, editing.isNew);
      showToast("Category saved");
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Categories" subtitle={`Every category belongs to a collection. ${homeCount} of ${MAX_HOME} categories shown on the homepage.`} actions={<button onClick={() => openCollection(null)} className="a-btn-dark"><Plus className="h-4 w-4" /> Add collection</button>} />

      <div className="space-y-8">
        {collections.map((col) => (
          <section key={col.id} className="a-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream/60 p-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold">{col.name}</h2>
                <p className="text-xs text-muted">{col.tagline}</p>
                {col.slug !== MYSTERY_SLUG && !categories.some((c) => c.collectionId === col.id && count(c.id) > 0) && (
                  <p className="mt-1 text-xs text-gold-deep">Not on the website yet. It appears once one of its categories has a live product.</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                {col.slug !== MYSTERY_SLUG && (
                  <>
                    <button onClick={() => openCollection(col)} className="rounded-md p-2 text-muted hover:bg-cream hover:text-ink" aria-label={`Edit collection ${col.name}`}><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => removeCol(col)} className="rounded-md p-2 text-muted hover:bg-red-50 hover:text-red-700" aria-label={`Delete collection ${col.name}`}><Trash2 className="h-4 w-4" /></button>
                  </>
                )}
                <button onClick={() => { setError(null); startNew(col.id); }} className="a-btn-ghost ml-1"><Plus className="h-4 w-4" /> Add category</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead><tr><th className="a-th w-14">Order</th><th className="a-th">Name</th><th className="a-th">URL</th><th className="a-th">Products</th><th className="a-th">Visible</th><th className="a-th">On homepage</th><th className="a-th text-right">Actions</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {categories.filter((c) => c.collectionId === col.id).sort((a, b) => a.sortOrder - b.sortOrder).map((c) => (
                    <tr key={c.id} className="hover:bg-cream/40">
                      <td className="a-td text-muted">{c.sortOrder}</td>
                      <td className="a-td font-medium">{c.name}</td>
                      <td className="a-td text-muted">/collections/{col.slug}/{c.slug}</td>
                      <td className="a-td">{count(c.id)}</td>
                      <td className="a-td"><Toggle checked={c.active} onChange={(v) => saveCategory({ ...c, active: v }).catch(fail)} label={`Show ${c.name}`} /></td>
                      <td className="a-td"><Toggle checked={c.showOnHome} onChange={(v) => saveCategory({ ...c, showOnHome: v }).catch(fail)} label={`Homepage ${c.name}`} /></td>
                      <td className="a-td">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => { setError(null); setEditing({ cat: c, isNew: false }); }} className="rounded-md p-2 text-muted hover:bg-cream hover:text-ink" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                          <button
                            onClick={() => {
                              if (count(c.id) > 0) return showToast(`Move or delete its ${count(c.id)} products first`);
                              if (confirm(`Delete category “${c.name}”?`)) deleteCategory(c.id).then(() => showToast("Category deleted")).catch(fail);
                            }}
                            className="rounded-md p-2 text-muted hover:bg-red-50 hover:text-red-700" aria-label="Delete"
                          ><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!categories.some((c) => c.collectionId === col.id) && <EmptyRow cols={7} text="No categories yet. Add one, then add products to it." />}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      <Modal open={!!editingCol} onClose={() => setEditingCol(null)} title={editingCol?.isNew ? "New collection" : "Edit collection"}>
        {editingCol && (
          <form onSubmit={saveCol} className="space-y-4">
            {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
            <Field label="Name"><input required minLength={2} maxLength={60} className="a-input" value={editingCol.col.name} onChange={(e) => setCol({ name: e.target.value })} placeholder="Wedding Collection" /></Field>
            <Field label="Short line" hint="Optional, shown with the name on the website"><input maxLength={80} className="a-input" value={editingCol.col.tagline} onChange={(e) => setCol({ tagline: e.target.value })} /></Field>
            <Field label="Description" hint="Optional"><textarea rows={2} maxLength={300} className="a-input" value={editingCol.col.description} onChange={(e) => setCol({ description: e.target.value })} /></Field>
            <div>
              <span className="mb-1 block text-xs font-medium text-ink-soft">Cover photo</span>
              <div className="flex items-center gap-3">
                {editingCol.col.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sized(editingCol.col.imageUrl, IMG.card)} alt="" className="h-20 w-16 rounded-lg object-cover" />
                )}
                <label className="a-btn-ghost cursor-pointer">
                  <ImagePlus className="h-4 w-4" /> {uploading ? "Uploading…" : editingCol.col.imageUrl ? "Change" : "Upload"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                {editingCol.col.imageUrl && <button type="button" className="text-xs text-muted underline" onClick={() => setCol({ imageUrl: undefined })}>Remove</button>}
              </div>
              <span className="mt-1 block text-[11px] text-muted">Optional. Without one, a photo from the collection is used.</span>
            </div>
            <Field label="Sort order" hint="Lower numbers come first"><input type="number" min={0} max={999} className="a-input" value={editingCol.col.sortOrder} onChange={(e) => setCol({ sortOrder: Number(e.target.value) })} /></Field>
            <div className="flex justify-end gap-2 pt-2"><button type="button" className="a-btn-ghost" onClick={() => setEditingCol(null)}>Cancel</button><button disabled={saving || uploading} className="a-btn-dark">{saving ? "Saving…" : "Save collection"}</button></div>
          </form>
        )}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.isNew ? "New category" : "Edit category"}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
            <Field label="Collection">
              <select className="a-input" value={editing.cat.collectionId} onChange={(e) => setEditing({ ...editing, cat: { ...editing.cat, collectionId: e.target.value } })}>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Name"><input required className="a-input" value={editing.cat.name} onChange={(e) => setEditing({ ...editing, cat: { ...editing.cat, name: e.target.value } })} /></Field>
            <Field label="URL slug" hint="Leave blank to generate from the name"><input className="a-input" value={editing.cat.slug} onChange={(e) => setEditing({ ...editing, cat: { ...editing.cat, slug: slugify(e.target.value) } })} placeholder={slugify(editing.cat.name)} /></Field>
            <Field label="Description"><textarea rows={2} className="a-input" value={editing.cat.description} onChange={(e) => setEditing({ ...editing, cat: { ...editing.cat, description: e.target.value } })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Placeholder art" hint="Used when a product has no photo">
                <select className="a-input" value={editing.cat.kind} onChange={(e) => setEditing({ ...editing, cat: { ...editing.cat, kind: e.target.value as ArtKind } })}>
                  {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </Field>
              <Field label="Sort order"><input type="number" min={0} className="a-input" value={editing.cat.sortOrder} onChange={(e) => setEditing({ ...editing, cat: { ...editing.cat, sortOrder: Number(e.target.value) } })} /></Field>
            </div>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">Visible on the store<Toggle checked={editing.cat.active} onChange={(v) => setEditing({ ...editing, cat: { ...editing.cat, active: v } })} label="Visible" /></div>
              <div className="flex items-center justify-between">Show on homepage (max {MAX_HOME})<Toggle checked={editing.cat.showOnHome} onChange={(v) => setEditing({ ...editing, cat: { ...editing.cat, showOnHome: v } })} label="On homepage" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" className="a-btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button disabled={saving} className="a-btn-dark">{saving ? "Saving…" : "Save category"}</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
