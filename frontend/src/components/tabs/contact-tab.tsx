'use client';

import { useState, type FormEvent } from 'react';
import { Mail, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CONTACT_EMAIL } from '@/lib/properties';

export function ContactTab() {
  const { t } = useTranslation();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // No backend in this release — log the message intent only.
    // eslint-disable-next-line no-console
    console.log('[KIWI House] contact', { email: CONTACT_EMAIL, subject, message });
    toast.success(t('contact.sent'));
    setSubject('');
    setMessage('');
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          {t('nav.contact')}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t('contact.title')}
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">{t('contact.subtitle')}</p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[0.85fr_1fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {t('contact.email')}
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="group mt-3 inline-flex items-center gap-3 rounded-xl border border-border/70 bg-card/50 px-4 py-3 text-foreground transition-colors hover:border-primary/60"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Mail className="size-4" />
            </span>
            <span className="font-medium group-hover:text-primary">{CONTACT_EMAIL}</span>
          </a>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-5 rounded-2xl border border-border/70 bg-card/50 p-6 backdrop-blur-sm"
        >
          <div className="space-y-2">
            <Label htmlFor="contact-subject">{t('contact.subject')}</Label>
            <Input
              id="contact-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t('contact.subjectPlaceholder')}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-message">{t('contact.message')}</Label>
            <Textarea
              id="contact-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('contact.messagePlaceholder')}
              rows={6}
            />
          </div>
          <Button type="submit" disabled={!subject.trim() && !message.trim()} className="gap-2">
            <Send className="size-4" />
            {t('contact.send')}
          </Button>
        </form>
      </div>
    </section>
  );
}
