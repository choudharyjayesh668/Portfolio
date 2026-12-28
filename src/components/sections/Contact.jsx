import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail, PenSquare } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import DialogModal from '@/components/shared/DialogModal'
import { SITE } from '@/lib/portfolioData'

const contactSchema = z.object({
  name: z.string().min(2, 'Enter at least 2 characters.'),
  email: z.string().email('Enter a valid email address.'),
  message: z.string().min(10, 'Write at least 10 characters.'),
})

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [helperNote, setHelperNote] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
  })

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setHelperNote('Copy the address manually.')
    }
  }

  const onSubmit = (data) => {
    const subject = encodeURIComponent(`Portfolio inquiry from ${data.name}`)
    const body = encodeURIComponent(
      `Hi Jayesh,\n\nName: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
    )
    setHelperNote('Email app opened with draft.')
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-[68px] bg-[var(--surface-secondary)] py-14 md:py-16 lg:py-20"
    >
      <div className="section-wrap">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
          <div>
            <h2 id="contact-heading" className="section-heading">
              Let’s work together.
            </h2>
            <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--secondary)]">
              Open to software engineering internships and entry-level roles in Bengaluru.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium">
              <a
                href={SITE.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1 text-[var(--link)] underline decoration-[var(--link)]/55 underline-offset-4 hover:text-[var(--link-hover)]"
              >
                LinkedIn
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
              <a
                href={SITE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1 text-[var(--link)] underline decoration-[var(--link)]/55 underline-offset-4 hover:text-[var(--link-hover)]"
              >
                GitHub
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="editorial-card w-full p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="select-all break-words font-heading text-[24px] font-semibold leading-[1.15] tracking-[-0.01em] text-[var(--ink)] sm:text-[28px] lg:text-[32px]">
                {SITE.email}
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className="tactile inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[8px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3.5 py-2 font-sans text-[13px] font-medium text-[var(--ink)] hover:border-[var(--control-border)]"
              >
                {copied ? (
                  <>
                    <Check aria-hidden="true" className="h-4 w-4 text-[var(--status-open-fg)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setHelperNote('')
                  setIsModalOpen(true)
                }}
                className="tactile inline-flex min-h-11 items-center gap-2 rounded-[8px] bg-[var(--action)] px-5 py-2.5 font-sans text-[14px] font-medium text-[var(--action-ink)] hover:bg-[var(--action-hover)]"
              >
                <PenSquare aria-hidden="true" className="h-4 w-4" />
                Write a message
              </button>

              <a
                href={`mailto:${SITE.email}`}
                className="tactile inline-flex min-h-11 items-center gap-1.5 rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] px-5 py-2.5 font-sans text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--surface-secondary)]"
              >
                <Mail aria-hidden="true" className="h-4 w-4" />
                Open email app
              </a>
            </div>
          </div>
        </div>
      </div>

      <DialogModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Draft an email"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <label
                htmlFor="contact-name"
                className="font-sans text-[13px] font-medium text-[var(--ink)]"
              >
                Name
              </label>
              <Input
                id="contact-name"
                {...register('name')}
                autoComplete="name"
                placeholder="Your name"
                aria-invalid={Boolean(errors.name)}
                className="h-11 rounded-[8px] border-[var(--control-border)] bg-[var(--page)] text-[14px] text-[var(--ink)] placeholder:text-[var(--muted-ink)]"
              />
              {errors.name && (
                <p className="font-mono text-[12px] text-[var(--status-closed-fg)]">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <label
                htmlFor="contact-email"
                className="font-sans text-[13px] font-medium text-[var(--ink)]"
              >
                Email
              </label>
              <Input
                id="contact-email"
                type="email"
                {...register('email')}
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className="h-11 rounded-[8px] border-[var(--control-border)] bg-[var(--page)] text-[14px] text-[var(--ink)] placeholder:text-[var(--muted-ink)]"
              />
              {errors.email && (
                <p className="font-mono text-[12px] text-[var(--status-closed-fg)]">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="contact-message"
              className="font-sans text-[13px] font-medium text-[var(--ink)]"
            >
              Message
            </label>
            <Textarea
              id="contact-message"
              {...register('message')}
              rows={4}
              placeholder="Role or project details…"
              aria-invalid={Boolean(errors.message)}
              className="resize-y rounded-[8px] border-[var(--control-border)] bg-[var(--page)] text-[14px] text-[var(--ink)] placeholder:text-[var(--muted-ink)]"
            />
            {errors.message && (
              <p className="font-mono text-[12px] text-[var(--status-closed-fg)]">
                {errors.message.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="tactile inline-flex min-h-11 items-center gap-2 rounded-[8px] bg-[var(--action)] px-5 py-2.5 font-sans text-[14px] font-medium text-[var(--action-ink)] hover:bg-[var(--action-hover)]"
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            Open email app
          </button>

          {helperNote && (
            <p role="status" aria-live="polite" className="font-mono text-[12px] text-[var(--secondary)]">
              {helperNote}
            </p>
          )}
        </form>
      </DialogModal>
    </section>
  )
}
