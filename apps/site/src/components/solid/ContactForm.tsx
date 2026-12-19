import { createSignal } from 'solid-js';
import { toast } from 'solid-sonner';

export default function ContactForm() {
  const [name, setName] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [message, setMessage] = createSignal('');
  const [website, setWebsite] = createSignal('');
  const [loading, setLoading] = createSignal(false);

  function validateEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validate(): string | null {
    if (!name().trim()) return 'Name is required.';
    if (!email().trim()) return 'Email is required.';
    if (!validateEmail(email().trim())) return 'Enter a valid email address.';
    if (!message().trim()) return 'Message is required.';
    if (message().trim().length > 2000) return 'Message must be under 2000 characters.';
    return null;
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();

    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name().trim(),
          email: email().trim(),
          message: message().trim(),
          website: website(),
        }),
      });
      if (!res.ok) throw new Error(`send failed: ${res.status}`);
      toast.success('Message sent. Reply will come from wyatt@wyattau.com.');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      toast.error('Send failed. Email wyatt@wyattau.com directly.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} class="space-y-4">
      <input
        type="text"
        name="website"
        value={website()}
        onInput={(e) => setWebsite(e.currentTarget.value)}
        tabindex={-1}
        autocomplete="off"
        class="absolute h-0 w-0 opacity-0"
      />
      <div>
        <label
          for="contact-name"
          class="block font-mono text-xs font-bold uppercase tracking-wider mb-1"
          style="color: var(--accent);"
        >
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name()}
          onInput={(e) => setName(e.currentTarget.value)}
          required
          class="w-full px-4 py-3 text-sm border outline-none transition-colors"
          style="border-color: var(--border); background: var(--bg-secondary); color: var(--text-primary);"
          placeholder="Your name"
        />
      </div>

      <div>
        <label
          for="contact-email"
          class="block font-mono text-xs font-bold uppercase tracking-wider mb-1"
          style="color: var(--accent);"
        >
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={email()}
          onInput={(e) => setEmail(e.currentTarget.value)}
          required
          class="w-full px-4 py-3 text-sm border outline-none transition-colors"
          style="border-color: var(--border); background: var(--bg-secondary); color: var(--text-primary);"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label
          for="contact-message"
          class="block font-mono text-xs font-bold uppercase tracking-wider mb-1"
          style="color: var(--accent);"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          value={message()}
          onInput={(e) => setMessage(e.currentTarget.value)}
          maxLength={2000}
          required
          rows={5}
          class="w-full px-4 py-3 text-sm border outline-none transition-colors resize-none"
          style="border-color: var(--border); background: var(--bg-secondary); color: var(--text-primary);"
          placeholder="Your message..."
        />
        <p class="text-xs mt-1 font-mono" style="color: var(--text-secondary);">
          {message().length}/2000
        </p>
      </div>

      <button
        type="submit"
        disabled={loading()}
        class="amoeba-hover px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider transition-opacity disabled:opacity-50"
        style="background: var(--accent); color: var(--bg-primary);"
      >
        {loading() ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
