"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Label } from "@/components/Label";
import { Select } from "@/components/Select";
import { Text } from "@/components/Text";
import { Textarea } from "@/components/Textarea";
import type { BookingQuestion } from "@/services/booking";
import { cn } from "@/utils/cn";

import type { BookingFormProps, FieldProblem } from "./BookingForm.types";
import { firstProblem } from "./validate";

const INPUT = {
  text: {},
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
  // Not `type="url"`: the browser would refuse "example.com".
  url: { autoComplete: "url", inputMode: "url" },
} as const;

interface ControlProps {
  id: string;
  name: string;
  value: string;
  invalid: boolean;
  "aria-required": boolean;
  "aria-describedby"?: string;
}

/** The visitor's details, with the questions set for this kind of call. */
export function BookingForm({
  type,
  values,
  onChange,
  onSubmit,
  submitLabel,
  busy,
  problem,
}: BookingFormProps) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [withGuests, setWithGuests] = useState(Boolean(values.guests));
  const [found, setFound] = useState<FieldProblem>();
  // A corrected field stops complaining as soon as it is typed in.
  const [settled, setSettled] = useState<FieldProblem>();
  const current = found ?? problem;
  const shown = current === settled ? undefined : current;

  useEffect(() => {
    if (!shown?.field) return;
    form.current?.querySelector<HTMLElement>(`[id="${id}-${shown.field}"]`)?.focus();
  }, [shown, id]);

  function change(field: string, value: string) {
    if (shown?.field === field) {
      setFound(undefined);
      setSettled(problem);
    }
    onChange(field, value);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const next = firstProblem(type, values);
    setFound(next);
    setSettled(problem);
    if (!next) onSubmit();
  }

  function field(
    name: string,
    label: string,
    required: boolean,
    control: (props: ControlProps) => ReactNode,
    { help, wide = false }: { help?: string; wide?: boolean } = {},
  ) {
    const error = shown?.field === name ? shown.text : undefined;
    const note = error ?? help;
    return (
      <div key={name} className={cn("flex flex-col gap-2", wide && "sm:col-span-2")}>
        <Label htmlFor={`${id}-${name}`}>
          {label}
          {!required && <span className="text-muted font-normal"> (optional)</span>}
        </Label>
        {control({
          id: `${id}-${name}`,
          name,
          value: values[name] ?? "",
          invalid: Boolean(error),
          "aria-required": required,
          "aria-describedby": note ? `${id}-${name}-note` : undefined,
        })}
        {note && (
          <Text
            variant="caption"
            id={`${id}-${name}-note`}
            role={error ? "alert" : undefined}
            className={cn(error && "text-danger-text")}
          >
            {note}
          </Text>
        )}
      </div>
    );
  }

  function question({ key, label, type: kind, required, help, options = [] }: BookingQuestion) {
    const name = `answers.${key}`;
    return field(
      name,
      label,
      required,
      (props) => {
        if (kind === "select") {
          return (
            <Select
              {...props}
              className="h-11"
              placeholder="Choose one"
              options={options.map((option) => ({ value: option, label: option }))}
              onValueChange={(value) => change(name, value)}
            />
          );
        }
        if (kind === "long") {
          return (
            <Textarea
              {...props}
              rows={4}
              maxLength={3000}
              onChange={(event) => change(name, event.target.value)}
            />
          );
        }
        return (
          <Input
            {...props}
            {...INPUT[kind]}
            {...(key === "company" && { autoComplete: "organization" })}
            className="h-11"
            maxLength={300}
            onChange={(event) => change(name, event.target.value)}
          />
        );
      },
      { help, wide: kind === "long" },
    );
  }

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {field("name", "Your name", true, (props) => (
        <Input
          {...props}
          autoComplete="name"
          className="h-11"
          maxLength={120}
          onChange={(event) => change("name", event.target.value)}
        />
      ))}
      {field("email", "Email", true, (props) => (
        <Input
          {...props}
          type="email"
          autoComplete="email"
          className="h-11"
          maxLength={190}
          onChange={(event) => change("email", event.target.value)}
        />
      ))}
      {type.questions.map(question)}
      {type.guests &&
        (withGuests ? (
          field(
            "guests",
            "Who else is coming?",
            false,
            (props) => (
              <Textarea
                {...props}
                rows={2}
                maxLength={800}
                // Just opened by the visitor; not when they come back to a filled one.
                autoFocus={!values.guests}
                onChange={(event) => change("guests", event.target.value)}
              />
            ),
            {
              help: "Up to 5 email addresses, separated by commas. They get the invite too.",
              wide: true,
            },
          )
        ) : (
          <div className="sm:col-span-2">
            <Button variant="link" onClick={() => setWithGuests(true)} type="button">
              Invite someone else to the call
            </Button>
          </div>
        ))}

      {/* Only automated form fillers see this one. */}
      <div aria-hidden="true" className="sr-only">
        <input
          tabIndex={-1}
          autoComplete="off"
          name="hp"
          value={values.trap ?? ""}
          onChange={(event) => onChange("trap", event.target.value)}
        />
      </div>

      <div className="space-y-3 sm:col-span-2">
        {shown && !shown.field && (
          <Text variant="caption" role="alert" className="text-danger-text">
            {shown.text}
          </Text>
        )}
        <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
          {submitLabel}
        </Button>
        <Text variant="caption">
          We&apos;ll email you the invite, with a link to move or cancel the call.
        </Text>
      </div>
    </form>
  );
}
