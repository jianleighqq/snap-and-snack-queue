"use client";

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Mail,
  Pencil,
  Power,
  Trash2,
  Lock,
  Send,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type { Event } from "@/lib/types";
import { extractDateTimeParts, formatEventDisplayDate } from "@/lib/events";
import { Tile } from "@/components/ui/Tile";
import { Pill } from "@/components/ui/Pill";
import { Label } from "@/components/ui/Label";
import { Hairline } from "@/components/ui/Hairline";
import { StatusPill } from "@/components/ui/StatusPill";

interface EventDetailsPanelProps {
  selectedEvent: Event | null;
  activeEvent: Event | null;
  onEditEvent: (evt: Event) => void;
  onSetActive: (evt: Event) => void;
  onCloseEvent: (evt: Event) => void;
  onDeleteEvent: (evt: Event) => void;
}

export default function EventDetailsPanel({
  selectedEvent,
  onEditEvent,
  onSetActive,
  onCloseEvent,
  onDeleteEvent,
}: EventDetailsPanelProps) {
  const registrationUrl = process.env.NEXT_PUBLIC_REGISTRATION_FORM_URL || "";
  const [copiedFormUrl, setCopiedFormUrl] = useState(false);

  const [testEmail, setTestEmail] = useState("");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleCopyFormUrl = async () => {
    if (!registrationUrl) return;
    try {
      await navigator.clipboard.writeText(registrationUrl);
      setCopiedFormUrl(true);
      setTimeout(() => setCopiedFormUrl(false), 2000);
    } catch {}
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail.trim()) return;
    setIsSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail.trim(),
          eventName: selectedEvent?.name || "Snap & Snack Queue",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTestResult({
          type: "error",
          message: data.error || "Failed to send test email",
        });
      } else {
        setTestResult({
          type: "success",
          message: `Test email sent via ${data.provider || "email service"}.`,
        });
      }
    } catch {
      setTestResult({
        type: "error",
        message: "Network error sending test email.",
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const renderStatusPill = (status: Event["status"]) => {
    if (status === "ACTIVE") {
      return <StatusPill tone="ok">Active</StatusPill>;
    }
    if (status === "CLOSED") {
      return <StatusPill tone="neutral">Closed</StatusPill>;
    }
    return <StatusPill tone="warn">Scheduled</StatusPill>;
  };

  const startParts = selectedEvent ? extractDateTimeParts(selectedEvent.start_time) : null;
  const endParts = selectedEvent ? extractDateTimeParts(selectedEvent.end_time) : null;

  return (
    <div className="flex flex-col gap-5 h-full overflow-y-auto pr-0.5">
      {/* Selected Event Details */}
      <Tile className="p-5 sm:p-6">
        {!selectedEvent ? (
          <div className="py-10 text-center">
            <Label className="block mb-2">No Event Selected</Label>
            <p className="text-sm text-muted">
              Select an event on the left or create a new event to manage its settings.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  {renderStatusPill(selectedEvent.status)}
                  <span className="font-mono text-xs font-bold uppercase tracking-wider bg-paper px-2.5 py-0.5 rounded-full text-ink">
                    {selectedEvent.event_code}
                  </span>
                  <Label>{selectedEvent.event_type}</Label>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-tight text-ink truncate">
                  {selectedEvent.name}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Pill
                  variant="secondary"
                  onClick={() => onEditEvent(selectedEvent)}
                  className="gap-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Pill>

                {selectedEvent.status !== "ACTIVE" && (
                  <Pill
                    variant="accent"
                    onClick={() => onSetActive(selectedEvent)}
                    className="gap-1.5"
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>Make Active</span>
                  </Pill>
                )}

                {selectedEvent.status !== "CLOSED" && (
                  <Pill
                    variant="secondary"
                    onClick={() => onCloseEvent(selectedEvent)}
                    className="gap-1.5"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Close</span>
                  </Pill>
                )}

                <Pill
                  variant="ghost"
                  onClick={() => onDeleteEvent(selectedEvent)}
                  className="gap-1.5 text-danger hover:bg-danger/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </Pill>
              </div>
            </div>

            <Hairline />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-paper p-3.5">
                <Label className="block mb-1">Date</Label>
                <p className="flex items-center gap-1.5 text-sm font-medium text-ink" suppressHydrationWarning>
                  <Calendar className="h-4 w-4 text-muted" />
                  {formatEventDisplayDate(selectedEvent.start_time)}
                </p>
              </div>

              <div className="rounded-2xl bg-paper p-3.5">
                <Label className="block mb-1">Schedule</Label>
                <p className="flex items-center gap-1.5 text-sm font-medium text-ink font-mono">
                  <Clock className="h-4 w-4 text-muted" />
                  {startParts?.time} – {endParts?.time}
                </p>
              </div>

              <div className="rounded-2xl bg-paper p-3.5">
                <Label className="block mb-1">Avg. Turn Time</Label>
                <p className="text-sm font-medium text-ink font-mono">
                  {selectedEvent.avg_shoot_minutes} min / guest
                </p>
              </div>
            </div>
          </div>
        )}
      </Tile>

      {/* Registration Form URL */}
      <Tile className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <Label className="block">Guest Registration</Label>
            <h3 className="font-display text-xl uppercase tracking-tight text-ink mt-0.5">
              Registration Form URL
            </h3>
          </div>
        </div>

        {registrationUrl ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              readOnly
              value={registrationUrl}
              className="input-field font-mono text-xs flex-1"
            />
            <div className="flex items-center gap-2">
              <Pill variant="secondary" onClick={handleCopyFormUrl} className="gap-1.5">
                {copiedFormUrl ? (
                  <>
                    <Check className="h-4 w-4 text-ok" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy</span>
                  </>
                )}
              </Pill>
              <a
                href={registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-paper px-4 text-sm font-medium text-ink hover:bg-surface transition-colors"
              >
                <span>Open</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <p className="text-xs font-mono text-muted">
            Set <code className="text-ink">NEXT_PUBLIC_REGISTRATION_FORM_URL</code> in your environment to display the Google Form link here.
          </p>
        )}
      </Tile>

      {/* Test Email Delivery */}
      <Tile className="p-5 sm:p-6 space-y-4">
        <div>
          <Label className="block">Email Diagnostics</Label>
          <h3 className="font-display text-xl uppercase tracking-tight text-ink mt-0.5">
            Test Email Delivery
          </h3>
          <p className="text-xs text-muted mt-1">
            Send a sample registration ticket email to verify your SMTP or Resend configuration.
          </p>
        </div>

        <form onSubmit={handleSendTestEmail} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="recipient@example.com"
              className="input-field pl-10 w-full"
            />
          </div>
          <Pill type="submit" variant="primary" disabled={isSendingTest} className="gap-1.5">
            <Send className="h-4 w-4" />
            <span>{isSendingTest ? "Sending..." : "Send Test Email"}</span>
          </Pill>
        </form>

        {testResult && (
          <div
            className={`flex items-center gap-2 rounded-xl p-3 text-xs font-mono ${
              testResult.type === "success"
                ? "bg-ok/10 text-ok"
                : "bg-danger/10 text-danger"
            }`}
          >
            {testResult.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}
      </Tile>
    </div>
  );
}
