import { ChangeEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, Image, X } from "lucide-react";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];

export function ImageUploadField({
  label,
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (url: string, file: File | null, publicId: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const localUrlRef = useRef<string | null>(null);
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (localUrlRef.current) URL.revokeObjectURL(localUrlRef.current);
    },
    []
  );

  function releaseLocalUrl() {
    if (localUrlRef.current) {
      URL.revokeObjectURL(localUrlRef.current);
      localUrlRef.current = null;
    }
  }

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Unsupported file type. Use JPG, PNG, WebP, AVIF or GIF.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image is larger than the 5MB limit.");
      e.target.value = "";
      return;
    }

    releaseLocalUrl();
    const preview = URL.createObjectURL(file);
    localUrlRef.current = preview;
    onChange(preview, file, "");
    e.target.value = "";
  }

  function clearImage(e: React.MouseEvent) {
    e.stopPropagation();
    setError("");
    releaseLocalUrl();
    onChange("", null, "");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-semibold text-gray-700">{label}</label>}
      <div
        className="relative border-2 border-dashed rounded-xl overflow-hidden transition-colors"
        style={{ borderColor: value ? "#2563EB" : "#E5E7EB", background: "#F8FAFC" }}
        onClick={() => inputRef.current?.click()}
      >
        {value ? (
          <div className="relative h-36 flex items-center justify-center">
            <img src={value} alt="Preview" className="h-full w-full object-contain p-2" />
            <button
              type="button"
              onClick={clearImage}
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-100 flex items-center justify-center hover:bg-red-200 transition-colors"
            >
              <X size={12} className="text-red-600" />
            </button>
          </div>
        ) : (
          <div className="h-24 flex flex-col items-center justify-center gap-2 text-gray-400">
            <Image size={24} />
            <span className="text-xs font-medium">Click to choose image</span>
            <span className="text-xs">JPG, PNG, WebP, AVIF, GIF · Max 5MB</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          className="hidden"
          onChange={handleFile}
        />
      </div>
      {error && (
        <div className="flex items-start gap-2 text-xs text-red-600">
          <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
