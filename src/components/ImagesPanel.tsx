import React, { useRef, useState } from 'react';
import { Upload, Copy, Check, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { LabImage } from '../types/workspace';

interface ImagesPanelProps {
  images: LabImage[];
  onUploadImages: (newImages: LabImage[]) => void;
  onDeleteImage: (imageId: string) => void;
  onInsertSnippet: (snippet: string) => void;
  onNotify: (message: string) => void;
}

export const ImagesPanel: React.FC<ImagesPanelProps> = ({
  images,
  onUploadImages,
  onDeleteImage,
  onInsertSnippet,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const uploaded: LabImage[] = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      if (file.size > 4 * 1024 * 1024) {
        onNotify(`Skipped ${file.name} (max 4 MB per image).`);
        continue;
      }

      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const safeName = file.name.replace(/\s+/g, '-').toLowerCase();
      uploaded.push({
        id: `img-custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: safeName,
        url: dataUrl,
        isBuiltIn: false,
        description: 'Uploaded image',
      });
    }

    if (uploaded.length > 0) {
      onUploadImages(uploaded);
      onNotify(`Added ${uploaded.length} image${uploaded.length > 1 ? 's' : ''} to images/`);
    }

    e.target.value = '';
  };

  const handleCopyTag = async (img: LabImage) => {
    const tag = `<img src="images/${img.name}" alt="${img.description}" width="320">`;
    try {
      await navigator.clipboard.writeText(tag);
      setCopiedId(img.id);
      setTimeout(() => setCopiedId(null), 1600);
      onNotify(`Copied <img> tag for ${img.name}`);
    } catch {
      onInsertSnippet(tag);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#252526] text-[#cccccc]">
      <div className="px-3 py-2.5 border-b border-[#333333] flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-[#bbbbbb]">
          Images ({images.length})
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#007acc] hover:bg-[#1177bb] text-white transition-colors cursor-pointer"
        >
          <Upload className="w-3 h-3" />
          Upload
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      <div className="p-3 overflow-y-auto flex-1 space-y-2.5">
        <p className="text-[11px] text-[#969696] leading-relaxed">
          Use <code className="text-[#9cdcfe] bg-[#1e1e1e] px-1 py-0.5 rounded">images/filename</code>{' '}
          in any folder&apos;s HTML or CSS. Images are embedded cleanly in PNG output exports.
        </p>

        {images.length === 0 ? (
          <div className="py-10 text-center text-[#858585]">
            <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No images yet. Upload one above.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {images.map((img) => (
              <div
                key={img.id}
                className="rounded border border-[#333333] bg-[#1e1e1e] overflow-hidden group"
              >
                <div className="relative h-24 bg-[#141414] overflow-hidden">
                  <img
                    src={img.url}
                    alt={img.description}
                    className="w-full h-full object-cover"
                  />
                  {!img.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteImage(img.id)}
                      title="Remove uploaded image"
                      className="absolute top-1.5 right-1.5 p-1 rounded bg-black/70 hover:bg-[#c53030] text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="p-2">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className="text-[12px] font-medium text-[#e0e0e0] truncate font-mono"
                      title={`images/${img.name}`}
                    >
                      images/{img.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#858585] truncate mb-2">{img.description}</p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onInsertSnippet(
                          `<img src="images/${img.name}" alt="${img.description}" width="320">`
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#2d2d30] hover:bg-[#094771] text-[#e0e0e0] border border-[#3e3e42] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Insert &lt;img&gt;
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyTag(img)}
                      title="Copy <img> HTML tag"
                      className="inline-flex items-center justify-center gap-1 px-2 py-1 rounded text-[11px] bg-[#2d2d30] hover:bg-[#3c3c3c] text-[#cccccc] border border-[#3e3e42] transition-colors cursor-pointer"
                    >
                      {copiedId === img.id ? (
                        <Check className="w-3 h-3 text-[#4ec9b0]" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
