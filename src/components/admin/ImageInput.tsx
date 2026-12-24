import React, { useRef, useState } from 'react';
import { Link2, Trash2, Upload } from 'lucide-react';
import type { Language } from '../../types';
import { t } from '../../lib/i18n';
import { api } from '../../lib/api';
import { isValidDisplayUrl, optimizeImageFile } from '../../lib/media';

interface ImageInputProps {
  label: string;
  value: string;
  lang: Language;
  onChange: (url: string) => void;
}

export const ImageInput: React.FC<ImageInputProps> = ({ label, value, lang, onChange }) => {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [urlDraft, setUrlDraft] = useState(value);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError('');
    setUploading(true);
    try {
      const dataUrl = await optimizeImageFile(file);
      const result = await api.uploadImage(dataUrl, file.name);
      setPreviewFailed(false);
      setUrlDraft(result.url);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'تعذّر رفع الصورة.', 'Échec du téléversement.'));
    } finally {
      setUploading(false);
    }
  };

  const handleApplyUrl = () => {
    setError('');
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      onChange('');
      return;
    }
    if (!isValidDisplayUrl(trimmed)) {
      setError(
        t(
          lang,
          'الرابط غير صالح. يرجى إدخال رابط يبدأ بـ https:// أو http://',
          'URL invalide. Utilisez un lien commençant par https:// ou http://'
        )
      );
      return;
    }
    setPreviewFailed(false);
    onChange(trimmed);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#1C1C1C]">{label}</span>
        <div className="flex items-center border border-[#E4E4E5] text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer ${
              mode === 'upload' ? 'bg-[#1C1C1C] text-white' : 'bg-white text-[#5A5D61]'
            }`}
          >
            <Upload className="h-3 w-3" />
            <span>{t(lang, 'رفع من الجهاز', 'Téléverser')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('url');
              setUrlDraft(value);
            }}
            className={`px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer ${
              mode === 'url' ? 'bg-[#1C1C1C] text-white' : 'bg-white text-[#5A5D61]'
            }`}
          >
            <Link2 className="h-3 w-3" />
            <span>{t(lang, 'رابط صورة', 'URL d’image')}</span>
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          onClick={() => inputRef.current?.click()}
          className={`border border-dashed p-5 text-center cursor-pointer transition-colors ${
            dragging ? 'border-[#ED1C2E] bg-[#ED1C2E]/5' : 'border-[#C7C9CC] bg-[#F7F7F7] hover:border-[#1C1C1C]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = '';
            }}
          />
          <Upload className="h-5 w-5 mx-auto text-[#5A5D61] mb-2" />
          <p className="text-xs font-medium text-[#1C1C1C]">
            {uploading
              ? t(lang, 'جارٍ تحسين ورفع الصورة...', 'Optimisation et téléversement...')
              : t(
                  lang,
                  'اسحب الصورة هنا أو انقر لاختيار ملف (JPG، PNG، WEBP)',
                  'Glissez une image ici ou cliquez pour parcourir (JPG, PNG, WEBP)'
                )}
          </p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            dir="ltr"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1 min-h-[42px] border border-[#E4E4E5] bg-white px-3 text-xs text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="min-h-[42px] px-4 bg-[#1C1C1C] text-white text-xs font-semibold hover:bg-[#ED1C2E] transition-colors cursor-pointer shrink-0"
          >
            {t(lang, 'معاينة واعتماد', 'Appliquer')}
          </button>
        </div>
      )}

      {error && <p className="text-xs font-medium text-[#ED1C2E]">{error}</p>}

      {value && (
        <div className="border border-[#E4E4E5] bg-white p-2 flex items-center gap-3">
          {previewFailed ? (
            <div className="h-16 w-24 bg-[#F7F7F7] flex items-center justify-center text-[10px] text-[#ED1C2E] shrink-0 text-center px-1">
              {t(lang, 'تعذّر العرض', 'Image indisponible')}
            </div>
          ) : (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              onError={() => setPreviewFailed(true)}
              className="h-16 w-24 object-cover bg-[#1C1C1C] shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-[#5A5D61] truncate" dir="ltr">
              {value}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange('');
              setUrlDraft('');
              setPreviewFailed(false);
            }}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#5A5D61] hover:text-[#ED1C2E] cursor-pointer"
            aria-label={t(lang, 'حذف الصورة', 'Supprimer')}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

interface MultiImageUploaderProps {
  label: string;
  lang: Language;
  onUploaded: (urls: string[]) => void;
}

export const MultiImageUploader: React.FC<MultiImageUploaderProps> = ({
  label,
  lang,
  onUploaded,
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError('');
    setBusy(true);
    const uploaded: string[] = [];
    try {
      for (const file of Array.from(fileList)) {
        const dataUrl = await optimizeImageFile(file);
        const res = await api.uploadImage(dataUrl, file.name);
        uploaded.push(res.url);
      }
      if (uploaded.length > 0) onUploaded(uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'تعذّر رفع بعض الصور.', 'Échec du téléversement.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => ref.current?.click()}
        className="w-full min-h-[44px] border border-dashed border-[#C7C9CC] bg-[#F7F7F7] hover:border-[#1C1C1C] px-4 py-3 text-xs font-semibold text-[#1C1C1C] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <Upload className="h-4 w-4" />
        <span>
          {busy
            ? t(lang, 'جارٍ رفع الصور...', 'Téléversement en cours...')
            : label}
        </span>
      </button>
      <input
        ref={ref}
        type="file"
        multiple
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      {error && <p className="text-xs text-[#ED1C2E]">{error}</p>}
    </div>
  );
};
