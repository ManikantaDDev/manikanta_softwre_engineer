'use client';

import { Check, MailOpen, Trash2 } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';

export function MessagesManager() {
  const { messages, toggleMessageRead, deleteMessage } = useAdminStore();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Contact Messages ({messages.length})
        </h2>
        <p className="text-xs text-muted-foreground">
          Inquiries submitted via your public portfolio contact form.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border bg-card p-5 ${
                msg.read ? 'border-border' : 'border-accent/60'
              }`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{msg.subject}</h3>
                    {!msg.read && (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    From <span className="font-medium text-foreground">{msg.name}</span> ({msg.email}) ·{' '}
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleMessageRead(msg.id, !msg.read)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent"
                  >
                    {msg.read ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(msg.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
