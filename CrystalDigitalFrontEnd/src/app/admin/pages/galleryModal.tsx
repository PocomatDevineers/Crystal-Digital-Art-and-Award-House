import { useState } from "react";
import { GalleryItem } from "../types/interface/gallery/gakkeryItem";
import { AdminProduct } from "../types/interface/production/adminProduct";
import { CategorySelect } from "../components/ui/categorySelect";
import { ConfirmModal } from "../components/ui/confirmModal";
import { ImageUploadField } from "../components/ui/imageUploadField";
import { Input } from "../components/ui/input";
import { Modal } from "../components/ui/modal";
import { useAdmin } from "../components/layout/adminProvider";
import { Image, Pencil, Plus, Search, Trash2, AlertCircle, Loader2 } from "lucide-react";

function GalleryModal({
  initial,
  onSave,
  onClose,
  products,
  saving,
}: {
  initial?: GalleryItem;
  onSave: (g: Omit<GalleryItem, "id">) => Promise<void> | void;
  onClose: () => void;
  products: AdminProduct[];
  saving: boolean;
}) {
  const [form, setForm] = useState<Omit<GalleryItem, "id">>(
    initial
      ? { label: initial.label, cat: initial.cat, imgUrl: initial.imgUrl, imgPublicId: initial.imgPublicId, linkedProductId: initial.linkedProductId }
      : { label: "", cat: "", imgUrl: "", imgPublicId: "", linkedProductId: "" }
  );
  const [imageFile, setImageFile] = useState<File | null>(null);

  return (
    <Modal title={initial ? "Edit Gallery Item" : "Add Gallery Item"} onClose={onClose}>
      <div className="space-y-4">
        <Input label="Title / Label *" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Gold Trophy Display" required />
        {/* The same shared category list as products — gallery-only images can
            carry a category of their own (e.g. "Printing"), which is why this
            was a second hardcoded list. */}
        <CategorySelect label="Category" value={form.cat} onChange={(cat) => setForm({ ...form, cat })} />
        <ImageUploadField label="Gallery Image" value={form.imgUrl} onChange={(url, file, publicId) => { setForm((f) => ({ ...f, imgUrl: url, imgPublicId: publicId })); setImageFile(file); }} />

        {/* Product link */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-gray-700">
            Link to Product <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <p className="text-xs text-gray-500 -mt-0.5">
            Lets visitors open the linked product from the gallery.
          </p>
          <select
            value={form.linkedProductId || ""}
            onChange={(e) =>
              setForm({ ...form, linkedProductId: e.target.value })
            }
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
          >
            <option value="">None — store / staff / event image</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.cat || "Uncategorized"})
              </option>
            ))}
          </select>
          {form.linkedProductId && (
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
              style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", color: "#1D4ED8" }}
            >
              🔗 Linked to: {products.find((p) => p.id === form.linkedProductId)?.name || form.linkedProductId}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Cancel</button>
          <button
            onClick={() => { if (!saving && form.label) void onSave({ ...form, imageFile }); }}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed inline-flex items-center gap-2"
            style={{ background: "linear-gradient(135deg, #2563EB, #1D4ED8)" }}
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? (initial ? "Saving..." : "Adding...") : (initial ? "Save Changes" : "Add Item")}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// Gallery: add/edit modal (with optional product link) and delete.
export function AdminGallery() {
  const { gallery, categories, createGalleryItem, updateGalleryItem, deleteGalleryItem, products, error, clearError } = useAdmin();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [deleting, setDeleting] = useState<GalleryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [catFilter, setCatFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filters = [
    "All",
    ...categories.map((c) => c.name),
    ...(gallery.some((g) => !g.cat) ? ["Uncategorized"] : []),
  ];

  const filtered = gallery.filter(
    (g) =>
      (catFilter === "All" ||
        (catFilter === "Uncategorized" ? !g.cat : g.cat === catFilter)) &&
      g.label.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSave(data: Omit<GalleryItem, "id">) {
    if (saving) return;
    setSaving(true);
    try {
      if (editing) {
        await updateGalleryItem(editing.id, data);
      } else {
        await createGalleryItem(data);
      }
      setShowModal(false);
      setEditing(null);
    } catch {
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    try {
      await deleteGalleryItem(deleting.id);
      setDeleting(null);
    } catch {
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: "Poppins, sans-serif" }}>Gallery</h1>
          <p className="text-gray-500 text-sm mt-0.5">{gallery.length} items in gallery</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:shadow-lg active:scale-95"
          style={{ background: "linear-gradient(135deg, #2563EB, #1D4ED8)" }}
        >
          <Plus size={18} /> Add Item
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
          <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
          <p className="text-red-700 text-sm font-medium flex-1">{error}</p>
          <button onClick={clearError} className="text-red-500 hover:text-red-700 text-xs font-semibold">Dismiss</button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search gallery..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white" />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white">
          {filters.map((c) => (
            <option key={c} value={c}>
              {c === "All" ? "All Categories" : c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-md transition-all">
            <div className="aspect-video bg-gradient-to-br from-blue-50 to-blue-100 relative overflow-hidden">
              {item.imgUrl ? (
                <img src={item.imgUrl} alt={item.label} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Image size={32} className="text-blue-200" />
                </div>
              )}
              <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditing(item); setShowModal(true); }} className="p-1.5 rounded-lg bg-white shadow-sm text-gray-600 hover:text-blue-600">
                  <Pencil size={14} />
                </button>
                <button onClick={() => setDeleting(item)} className="p-1.5 rounded-lg bg-white shadow-sm text-gray-600 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="p-4">
              <div className="font-semibold text-gray-800 text-sm mb-2">{item.label}</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700">{item.cat || "Uncategorized"}</span>
                {item.linkedProductId ? (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 flex items-center gap-1">
                    🔗 {products.find((p) => p.id === item.linkedProductId)?.name || "Product"}
                  </span>
                ) : (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">
                    No product link
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        {/* Add placeholder */}
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="bg-white rounded-2xl border-2 border-dashed border-gray-200 hover:border-blue-300 hover:bg-blue-50/30 transition-all flex flex-col items-center justify-center gap-2 aspect-video sm:aspect-auto sm:min-h-[160px]"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Plus size={20} className="text-blue-500" />
          </div>
          <span className="text-sm text-gray-500 font-medium">Add Gallery Item</span>
        </button>
      </div>

      {filtered.length === 0 && gallery.length > 0 && (
        <div className="text-center py-12 text-gray-400 text-sm">No items match your filters.</div>
      )}

      {showModal && (
        <GalleryModal initial={editing ?? undefined} onSave={handleSave} saving={saving} onClose={() => { if (saving) return; setShowModal(false); setEditing(null); }} products={products} />
      )}
      {deleting && (
        <ConfirmModal message={`Delete "${deleting.label}" from gallery?`} onConfirm={handleDelete} onCancel={() => { if (deletingBusy) return; setDeleting(null); }} busy={deletingBusy} />
      )}
    </div>
  );
}