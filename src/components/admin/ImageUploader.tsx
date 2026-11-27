'use client';

import React, { useRef, useState } from 'react';
import { cldUrl } from '@/lib/cloudinary-url';
import { IconCheck, IconImage } from './icons';

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
/**
 * `image/*` (bukan daftar MIME): di banyak HP daftar spesifik membuat foto galeri
 * abu-abu / tidak bisa dipilih (HEIC, jpeg tanpa tipe, dsb.). Foto yang bukan
 * JPG/PNG/WEBP atau terlalu besar dikonversi di browser oleh prepareImage().
 */
const ACCEPT_ATTR = 'image/*';
/** Sama dengan batas bucket Supabase Storage (2MB). */
const DEFAULT_MAX_BYTES = 2 * 1024 * 1024;

/** Ukuran sisi terpanjang yang dicoba berurutan saat gambar harus dikecilkan. */
const RESIZE_STEPS = [2000, 1600, 1200, 900];
const QUALITY_STEPS = [0.9, 0.8, 0.7, 0.6];

async function decodeImage(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
    } catch {
      // jatuh ke <img> di bawah
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode'));
      el.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, release: () => undefined };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Menyiapkan file dari HP: JPG/PNG/WEBP yang sudah muat dikirim apa adanya (QRIS tetap tajam),
 * selain itu (foto besar, HEIC, tipe kosong) di-render ulang ke JPEG sampai muat batas ukuran.
 */
async function prepareImage(file: File, maxBytes: number): Promise<File> {
  if (ACCEPTED_TYPES.includes(file.type) && file.size <= maxBytes) return file;
  if (file.type && !file.type.startsWith('image/')) throw new Error('File harus berupa gambar.');

  let decoded;
  try {
    decoded = await decodeImage(file);
  } catch {
    throw new Error('Format foto ini belum bisa dibaca browser. Pilih foto JPG/PNG, atau screenshot QRIS-nya.');
  }

  try {
    const longest = Math.max(decoded.width, decoded.height) || 1;
    for (const maxSide of RESIZE_STEPS) {
      const scale = Math.min(1, maxSide / longest);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(decoded.width * scale));
      canvas.height = Math.max(1, Math.round(decoded.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Browser tidak bisa memproses gambar.');
      // Latar putih supaya PNG transparan tidak jadi hitam di JPEG.
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);

      for (const quality of QUALITY_STEPS) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (blob && blob.size <= maxBytes) {
          const base = (file.name || 'foto').replace(/\.[^.]+$/, '');
          return new File([blob], `${base}.jpg`, { type: 'image/jpeg' });
        }
      }
    }
  } finally {
    decoded.release();
  }
  throw new Error('Foto terlalu besar dan tidak bisa dikecilkan. Coba foto lain atau screenshot.');
}

interface ImageUploaderProps {
  /** URL gambar saat ini. */
  value: string;
  /** Dipanggil setelah upload sukses atau gambar dihapus. */
  onChange: (url: string) => void;
  /** Subfolder di bucket Supabase Storage, mis. "akirova/produk". */
  folder?: string;
  label?: string;
  hint?: string;
  /** Batas ukuran file dalam byte. Bawaan: 2MB. */
  maxBytes?: number;
  /** Rasio preview. */
  aspect?: 'square' | 'wide';
}

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Upload gambar ke Supabase Storage lewat /api/upload (khusus admin).
 * Service key hanya dipakai di server. Gambar lama TIDAK dihapus di sini:
 * server action menghapusnya setelah data berhasil disimpan, jadi membatalkan
 * perubahan tidak membuat gambar yang sedang aktif hilang.
 *
 * `cldUrl` hanya menyentuh URL Cloudinary lama; URL Supabase ditampilkan apa adanya.
 */
export function ImageUploader({
  value,
  onChange,
  folder = 'akirova',
  label = 'Gambar',
  hint,
  maxBytes = DEFAULT_MAX_BYTES,
  aspect = 'wide',
}: ImageUploaderProps) {
  const resolvedHint = hint ?? `Foto dari galeri/kamera · otomatis dikecilkan jika lebih dari ${humanSize(maxBytes)}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const previewSrc = localPreview ?? cldUrl(value, { w: 800, crop: 'fit' });
  const boxClass = aspect === 'square' ? 'h-40 w-40' : 'h-40 w-full max-w-sm';

  const upload = async (picked: File) => {
    setError(null);
    setIsUploading(true);
    setProgress(0);

    // Foto HP yang besar / bukan JPG-PNG-WEBP dikecilkan dulu di browser.
    let file: File;
    try {
      file = await prepareImage(picked, maxBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Foto tidak bisa diproses.');
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    // Preview lokal muncul duluan supaya terasa instan.
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);

    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', folder);

      const uploadedUrl = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhrRef.current = xhr;
        xhr.open('POST', '/api/upload');

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        };

        xhr.onload = () => {
          let result: { url?: string; error?: string } = {};
          try {
            result = JSON.parse(xhr.responseText) as { url?: string; error?: string };
          } catch {
            // Respons bukan JSON (mis. halaman error platform).
          }
          if (xhr.status >= 200 && xhr.status < 300 && result.url) {
            resolve(result.url);
          } else {
            reject(new Error(result.error ?? `Upload ditolak (${xhr.status}).`));
          }
        };

        xhr.onerror = () => reject(new Error('Koneksi gagal. Periksa internet lalu coba lagi.'));
        xhr.send(form);
      });

      onChange(uploadedUrl);
      setLocalPreview(null);
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload gagal.');
      setLocalPreview(null);
    } finally {
      setIsUploading(false);
      xhrRef.current = null;
      URL.revokeObjectURL(objectUrl);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    setError(null);
    setLocalPreview(null);
    setProgress(0);
    onChange('');
  };

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) void upload(file);
  };

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label className="text-[13px] font-semibold text-[#0C0F0A]">{label}</label>
        <span className="text-[11px] text-[#6B7280]">{resolvedHint}</span>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={`${boxClass} relative overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
          isDragging ? 'border-[#FF206E] bg-[#FF206E]/5' : 'border-[#E3E6D8] bg-white'
        }`}
      >
        {previewSrc ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewSrc}
              alt={label}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
                className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#0C0F0A] transition hover:bg-white disabled:opacity-60"
              >
                Ganti
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={isUploading}
                className="rounded-full bg-[#FF206E] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-[#DC2626] disabled:opacity-60"
              >
                Hapus
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center"
          >
            <IconImage className="h-7 w-7 text-[#6B7280]" />
            <span className="text-[13px] font-semibold text-[#0C0F0A]">
              {isUploading ? 'Memproses…' : 'Ketuk untuk pilih foto'}
            </span>
            <span className="text-[11px] text-[#6B7280]">Dari galeri atau kamera</span>
          </button>
        )}

        {isUploading && (
          <div className="absolute inset-x-0 top-0 h-1 bg-black/10">
            <div
              className="h-full bg-[#E0115E] transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* sr-only (bukan display:none): lebih andal dibuka dari tombol di Safari/Chrome HP */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => handleFiles(event.target.files)}
      />

      {isUploading && (
        <p className="mt-1.5 text-[11px] font-medium text-[#E0115E]">Mengunggah… {progress}%</p>
      )}

      {error && (
        <p className="mt-1.5 text-[11px] font-medium text-[#FF206E]">{error}</p>
      )}

      {value && !isUploading && !error && (
        <p className="mt-1.5 flex items-center gap-1 truncate text-[11px] text-[#16803C]">
          <IconCheck className="h-3.5 w-3.5 shrink-0" /> Terpasang · klik Simpan untuk menerapkan ·{' '}
          <span className="font-mono text-[10px] text-[#6B7280]">{value}</span>
        </p>
      )}
    </div>
  );
}
