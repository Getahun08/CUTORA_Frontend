"use client";

import { useCallback, useState, type ChangeEvent } from "react";
import { PhotoIcon, XMarkIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

interface ImageUploadProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
  className?: string;
  previews?: string[];
  onRemove?: (index: number) => void;
}

export function ImageUpload({
  onFilesSelected,
  maxFiles = 1,
  maxSizeMB = 8,
  accept = "image/jpeg,image/png,image/webp",
  className,
  previews = [],
  onRemove,
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const valid = Array.from(files)
        .filter((f) => f.size <= maxSizeMB * 1024 * 1024)
        .slice(0, maxFiles);
      if (valid.length > 0) onFilesSelected(valid);
    },
    [maxFiles, maxSizeMB, onFilesSelected],
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => handleFiles(e.target.files);

  return (
    <div className={className}>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
        className={clsx(
          "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors",
          isDragging ? "border-primary-400 bg-primary-50" : "border-gray-300 hover:border-gray-400",
        )}
      >
        <PhotoIcon className="mb-2 h-10 w-10 text-gray-400" />
        <p className="text-sm text-gray-600">
          Drag & drop or{" "}
          <label className="cursor-pointer font-medium text-primary-600 hover:text-primary-500">
            browse
            <input type="file" className="hidden" accept={accept} multiple={maxFiles > 1} onChange={handleChange} />
          </label>
        </p>
        <p className="mt-1 text-xs text-gray-400">Max {maxSizeMB}MB per file</p>
      </div>

      {previews.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {previews.map((src, i) => (
            <div key={i} className="group relative h-20 w-20 overflow-hidden rounded-lg">
              <img src={src} alt="" className="h-full w-full object-cover" />
              {onRemove && (
                <button
                  onClick={() => onRemove(i)}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <XMarkIcon className="h-5 w-5 text-white" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
