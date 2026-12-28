import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { SITE } from '@/lib/portfolioData'

const contactSchema = z.object({
  name: z.string().min(2, 'Enter at least 2 characters.'),
  email: z.string().email('Enter a valid email address.'),
  message: z.string().min(10, 'Write at least 10 characters.'),
})

const PRIMARY_LINKS = [
  { label: 'LinkedIn', href: SITE.links.linkedin },
  { label: 'GitHub', href: SITE.links.github },
  { label: 'LeetCode', href: SITE.links.leetcode },
]

export default function Contact() {
  const [copied, setCopied] = useState(false)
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
      setHelperNote('Select and copy the email address manually.')
    }
  }

  const onSubmit = (data) => {
    const subject = encodeURIComponent(`Portfolio inquiry from ${data.name}`)
    const body = encodeURIComponent(
      `Hi Jayesh,\n\nName: ${data.name}\nEmail: ${data.email}\n\n${data.message}`,
    )
    setHelperNote(
      'Your email app should open with this draft. If nothing happened, email choudharyjayesh668@gmail.com directly.',
    )
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 bg-[var(--theme-surface)] py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-6 md:px-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-16">
        <div>
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
            <span aria-hidden="true" className="section-rule" />
            <span>Contact</span>
          </p>
          <h2
            id="contact-heading"
            className="mt-2 font-heading text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-[1.06] tracking-tight text-[var(--theme-text)]"
          >
            Let’s work together
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-[var(--theme-muted)] md:text-[15px]">
            I’m looking for software engineering internships and entry-level roles. If you have a role in mind or want to build something together, I’d love to hear from you.
          </p>

          <div className="mt-7 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
              Email
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
              <span className="select-all break-all font-mono text-sm font-medium text-[var(--theme-text)]">
                {SITE.email}
              </span>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border border-[var(--theme-border)] px-3 py-1.5 font-mono text-[11px] text-[var(--theme-text)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]"
              >
                {copied ? (
                  <>
                    <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--link)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <a
              href={`mailto:${SITE.email}`}
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--theme-accent-fill)] px-4 py-2 font-mono text-xs font-medium text-[var(--theme-accent-ink)] transition-colors hover:bg-[var(--theme-accent-fill-hover)]"
            >
              <Mail aria-hidden="true" className="h-3.5 w-3.5" />
              Open email app
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
            {PRIMARY_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1 text-[var(--theme-text)] underline decoration-[var(--theme-border)] underline-offset-4 transition-colors hover:text-[var(--theme-accent)] hover:decoration-[var(--theme-accent)]"
              >
                {link.label}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-6 md:p-8"
        >
          <h3 className="font-heading text-2xl font-semibold text-[var(--theme-text)]">
            Draft an email
          </h3>
          <p className="mt-1 text-xs text-[var(--theme-muted)]">
            Submitting opens your default email app with these fields pre-filled.
          </p>

          <div className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--theme-muted)]"
                >
                  Name
                </label>
                <Input
                  id="contact-name"
                  {...register('name')}
                  autoComplete="name"
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  className="h-11 rounded-md border-[var(--control-border)] bg-[var(--page)] text-sm text-[var(--ink)] placeholder:text-[var(--secondary)]"
                />
                {errors.name && (
                  <p className="mt-1.5 font-mono text-[11px] font-medium text-[var(--ink)] underline decoration-[var(--control-border)] underline-offset-2">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--theme-muted)]"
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
                  className="h-11 rounded-md border-[var(--control-border)] bg-[var(--page)] text-sm text-[var(--ink)] placeholder:text-[var(--secondary)]"
                />
                {errors.email && (
                  <p className="mt-1.5 font-mono text-[11px] font-medium text-[var(--ink)] underline decoration-[var(--control-border)] underline-offset-2">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--theme-muted)]"
              >
                Message
              </label>
              <Textarea
                id="contact-message"
                {...register('message')}
                rows={4}
                placeholder="Tell me about the role or project…"
                aria-invalid={Boolean(errors.message)}
                className="resize-y rounded-md border-[var(--control-border)] bg-[var(--page)] text-sm text-[var(--ink)] placeholder:text-[var(--secondary)]"
              />
              {errors.message && (
                <p className="mt-1.5 font-mono text-[11px] font-medium text-[var(--ink)] underline decoration-[var(--control-border)] underline-offset-2">
                  {errors.message.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[var(--theme-accent-fill)] px-5 py-2.5 font-mono text-xs font-medium tracking-wide text-[var(--theme-accent-ink)] transition-colors hover:bg-[var(--theme-accent-fill-hover)] sm:w-auto"
            >
              <Mail aria-hidden="true" className="h-4 w-4" />
              Open email app
            </button>

            {helperNote && (
              <p
                role="status"
                aria-live="polite"
                className="rounded-md border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 py-2.5 text-xs leading-5 text-[var(--theme-muted)]"
              >
                {helperNote}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
