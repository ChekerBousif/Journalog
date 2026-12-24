import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Underline,
} from 'lucide-react';
import type { Language } from '../../types';
import { t } from '../../lib/i18n';
import { isValidDisplayUrl } from '../../lib/media';

interface RichTextEditorProps {
  label: string;
  value: string;
  dir: 'rtl' | 'ltr';
  lang: Language;
  onChange: (html: string) => void;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  label,
  value,
  dir,
  lang,
  onChange,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [modalMode, setModalMode] = useState<'link' | 'image' | null>(null);
  const [modalUrl, setModalUrl] = useState('');
  const [modalText, setModalText] = useState('');

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (cmd: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const handleInsertModal = () => {
    const trimmed = modalUrl.trim();
    if (!isValidDisplayUrl(trimmed)) return;
    editorRef.current?.focus();
    if (modalMode === 'link') {
      const safeText = (modalText.trim() || trimmed).replace(/[<>]/g, '');
      document.execCommand(
        'insertHTML',
        false,
        `<a href="${trimmed.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">${safeText}</a>`
      );
    } else if (modalMode === 'image') {
      const safeAlt = modalText.trim().replace(/["<>]/g, '');
      document.execCommand(
        'insertHTML',
        false,
        `<img src="${trimmed.replace(/"/g, '&quot;')}" alt="${safeAlt}" />`
      );
    }
    if (editorRef.current) onChange(editorRef.current.innerHTML);
    setModalMode(null);
    setModalUrl('');
    setModalText('');
  };

  const toolbarBtnClass =
    'min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-colors cursor-pointer';

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#1C1C1C]">{label}</label>
      <div className="border border-[#E4E4E5] bg-white">
        <div className="flex flex-wrap items-center gap-0.5 border-b border-[#E4E4E5] bg-[#F7F7F7] p-1">
          <button type="button" onClick={() => exec('formatBlock', '<h2>')} className={toolbarBtnClass} title="H2">
            <Heading2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('formatBlock', '<h3>')} className={toolbarBtnClass} title="H3">
            <Heading3 className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('bold')} className={toolbarBtnClass} title="Bold">
            <Bold className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('italic')} className={toolbarBtnClass} title="Italic">
            <Italic className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('underline')} className={toolbarBtnClass} title="Underline">
            <Underline className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('insertUnorderedList')} className={toolbarBtnClass} title="Bullet list">
            <List className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('insertOrderedList')} className={toolbarBtnClass} title="Numbered list">
            <ListOrdered className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => exec('formatBlock', '<blockquote>')} className={toolbarBtnClass} title="Quote">
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setModalMode('link')}
            className={toolbarBtnClass}
            title="Insert link"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setModalMode('image')}
            className={toolbarBtnClass}
            title="Insert image"
          >
            <ImageIcon className="h-4 w-4" />
          </button>
        </div>

        {modalMode && (
          <div className="border-b border-[#E4E4E5] bg-[#FAFAFA] p-3 flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              dir="ltr"
              value={modalUrl}
              onChange={(e) => setModalUrl(e.target.value)}
              placeholder={modalMode === 'link' ? 'https://...' : 'https://.../photo.jpg'}
              className="flex-1 min-h-[36px] border border-[#E4E4E5] bg-white px-2.5 text-xs"
            />
            <input
              type="text"
              value={modalText}
              onChange={(e) => setModalText(e.target.value)}
              placeholder={
                modalMode === 'link'
                  ? t(lang, 'نص الرابط', 'Texte du lien')
                  : t(lang, 'وصف الصورة', 'Texte alternatif')
              }
              className="sm:w-44 min-h-[36px] border border-[#E4E4E5] bg-white px-2.5 text-xs"
            />
            <button
              type="button"
              onClick={handleInsertModal}
              className="px-3 min-h-[36px] bg-[#ED1C2E] text-white text-xs font-semibold cursor-pointer"
            >
              {t(lang, 'إدراج', 'Insérer')}
            </button>
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="px-3 min-h-[36px] border border-[#E4E4E5] bg-white text-xs cursor-pointer"
            >
              {t(lang, 'إلغاء', 'Annuler')}
            </button>
          </div>
        )}

        <div
          ref={editorRef}
          dir={dir}
          contentEditable
          suppressContentEditableWarning
          onInput={() => {
            if (editorRef.current) onChange(editorRef.current.innerHTML);
          }}
          className="editorial-prose min-h-[220px] p-4 focus:outline-none text-sm leading-relaxed"
        />
      </div>
    </div>
  );
};
