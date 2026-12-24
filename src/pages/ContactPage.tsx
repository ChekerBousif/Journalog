import React, { useState } from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import type { Language, SiteSettings } from '../types';
import { OFFICIAL_FACEBOOK_URL, t, UI_COPY } from '../lib/i18n';
import { api } from '../lib/api';

interface ContactPageProps {
  lang: Language;
  settings: SiteSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ lang, settings }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const fbUrl = settings.facebookUrl || OFFICIAL_FACEBOOK_URL;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (name.trim().length < 2 || !email.includes('@') || subject.trim().length < 2 || message.trim().length < 10) {
      setError(t(lang, UI_COPY.contact.error.ar, UI_COPY.contact.error.fr));
      return;
    }

    setSubmitting(true);
    try {
      await api.submitContact({
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccess(true);
      setName('');
      setEmail('');
      setOrganization('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, UI_COPY.contact.error.ar, UI_COPY.contact.error.fr));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#1C1C1C] text-white border-b border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <p className="text-xs font-semibold tracking-wider text-[#ED1C2E] mb-4">
            جورنالوڨ | JOURNALOG
          </p>
          <h1 className="font-editorial-display text-4xl sm:text-5xl font-bold text-white mb-4">
            {t(lang, UI_COPY.contact.title.ar, UI_COPY.contact.title.fr)}
          </h1>
          <p className="text-base sm:text-lg text-[#C7C9CC] max-w-2xl leading-relaxed">
            {t(lang, UI_COPY.contact.subtitle.ar, UI_COPY.contact.subtitle.fr)}
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Enquiry Form */}
            <div className="lg:col-span-7">
              {success && (
                <div
                  role="status"
                  className="mb-8 border border-[#1C1C1C] bg-[#F7F7F7] p-5 flex items-start gap-3"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#ED1C2E] shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-[#1C1C1C]">
                    {t(lang, UI_COPY.contact.success.ar, UI_COPY.contact.success.fr)}
                  </p>
                </div>
              )}

              {error && (
                <div role="alert" className="mb-6 border border-[#ED1C2E] bg-[#ED1C2E]/5 p-4">
                  <p className="text-sm font-medium text-[#ED1C2E]">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#1C1C1C] mb-2">
                      {t(lang, UI_COPY.contact.name.ar, UI_COPY.contact.name.fr)} *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-h-[46px] border border-[#E4E4E5] bg-white px-4 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C1C1C] mb-2">
                      {t(lang, UI_COPY.contact.email.ar, UI_COPY.contact.email.fr)} *
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[46px] border border-[#E4E4E5] bg-white px-4 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#1C1C1C] mb-2">
                      {t(lang, UI_COPY.contact.organization.ar, UI_COPY.contact.organization.fr)}
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full min-h-[46px] border border-[#E4E4E5] bg-white px-4 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1C1C1C] mb-2">
                      {t(lang, UI_COPY.contact.subject.ar, UI_COPY.contact.subject.fr)} *
                    </label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full min-h-[46px] border border-[#E4E4E5] bg-white px-4 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1C1C] mb-2">
                    {t(lang, UI_COPY.contact.message.ar, UI_COPY.contact.message.fr)} *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border border-[#E4E4E5] bg-white p-4 text-sm text-[#1C1C1C] leading-relaxed focus:outline-none focus:border-[#1C1C1C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[50px] items-center justify-center bg-[#ED1C2E] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C91424] disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? t(lang, UI_COPY.contact.sending.ar, UI_COPY.contact.sending.fr)
                    : t(lang, UI_COPY.contact.submit.ar, UI_COPY.contact.submit.fr)}
                </button>
              </form>
            </div>

            {/* Official Channels & Media Partnerships */}
            <aside className="lg:col-span-5 space-y-8 border-t lg:border-t-0 lg:border-s border-[#E4E4E5] pt-8 lg:pt-0 lg:ps-10">
              <div className="space-y-3">
                <h2 className="font-editorial-display text-2xl font-bold text-[#1C1C1C]">
                  {t(lang, UI_COPY.contact.partnershipsTitle.ar, UI_COPY.contact.partnershipsTitle.fr)}
                </h2>
                <p className="text-sm leading-relaxed text-[#5A5D61]">
                  {t(lang, UI_COPY.contact.partnershipsBody.ar, UI_COPY.contact.partnershipsBody.fr)}
                </p>
              </div>

              <div className="space-y-4 pt-6 border-t border-[#E4E4E5]">
                <h3 className="text-xs font-semibold tracking-wider text-[#ED1C2E]">
                  {t(lang, UI_COPY.contact.socialTitle.ar, UI_COPY.contact.socialTitle.fr)}
                </h3>
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border border-[#1C1C1C] bg-[#1C1C1C] text-white px-5 py-4 text-sm font-semibold hover:bg-[#ED1C2E] hover:border-[#ED1C2E] transition-colors"
                >
                  <span>{t(lang, UI_COPY.footer.facebookPage.ar, UI_COPY.footer.facebookPage.fr)}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between border border-[#E4E4E5] px-5 py-3.5 text-sm font-medium text-[#1C1C1C] hover:border-[#1C1C1C] transition-colors"
                  >
                    <span>Instagram</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between border border-[#E4E4E5] px-5 py-3.5 text-sm font-medium text-[#1C1C1C] hover:border-[#1C1C1C] transition-colors"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}

                {(settings.email || settings.phone || t(lang, settings.address_ar, settings.address_fr)) ? (
                  <dl className="pt-4 space-y-3 text-sm text-[#1C1C1C]">
                    {settings.email && (
                      <div>
                        <dt className="text-xs text-[#96999D]">E-mail</dt>
                        <dd dir="ltr" className="font-medium">{settings.email}</dd>
                      </div>
                    )}
                    {settings.phone && (
                      <div>
                        <dt className="text-xs text-[#96999D]">{t(lang, 'الهاتف', 'Téléphone')}</dt>
                        <dd dir="ltr" className="font-medium">{settings.phone}</dd>
                      </div>
                    )}
                    {t(lang, settings.address_ar, settings.address_fr) && (
                      <div>
                        <dt className="text-xs text-[#96999D]">{t(lang, 'العنوان', 'Adresse')}</dt>
                        <dd className="font-medium">{t(lang, settings.address_ar, settings.address_fr)}</dd>
                      </div>
                    )}
                  </dl>
                ) : (
                  <p className="text-xs leading-relaxed text-[#96999D] pt-2">
                    {t(lang, UI_COPY.contact.noDirectInfo.ar, UI_COPY.contact.noDirectInfo.fr)}
                  </p>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
