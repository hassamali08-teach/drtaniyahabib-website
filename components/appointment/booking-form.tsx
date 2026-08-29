"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  appointmentSchema,
  type AppointmentFormValues,
} from "@/lib/validation/appointment-schema";
import { serviceCategories, allServices } from "@/lib/data/services";
import { timeSlots } from "@/lib/data/time-slots";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-1.5 text-xs font-medium text-destructive"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export type BookingFormProps = {
  /** Pre-select a service, e.g. arriving from a "Book this treatment" link. */
  defaultServiceSlug?: string;
  className?: string;
};

/**
 * Reusable appointment booking form. Fields: name, email, phone, WhatsApp,
 * preferred time slot, and service (grouped by category). Fully validated
 * client-side with zod — submission is a placeholder simulation until the
 * backend/CRM phase wires up real lead capture.
 */
export function BookingForm({ defaultServiceSlug, className }: BookingFormProps) {
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">(
    "idle"
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      whatsapp: "",
      serviceSlug: defaultServiceSlug ?? "",
      timeSlot: "",
      message: "",
    },
  });

  async function onSubmit(values: AppointmentFormValues) {
    setStatus("submitting");
    // TODO(backend phase): send `values` to the leads API / database once
    // the CRM is built. For now this only simulates a submission so the
    // form's UX can be reviewed end-to-end — nothing is sent anywhere yet.
    await new Promise((resolve) => setTimeout(resolve, 900));
    console.log("[booking-form] placeholder submission (not sent anywhere):", values);
    setStatus("success");
    reset({
      name: "",
      email: "",
      phone: "",
      whatsapp: "",
      serviceSlug: "",
      timeSlot: "",
      message: "",
    });
  }

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className={cn(
          "flex flex-col items-center rounded-3xl border border-border bg-card p-10 text-center shadow-sm",
          className
        )}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
          className="flex size-14 items-center justify-center rounded-full bg-primary/10"
        >
          <CheckCircle2 className="size-7 text-primary" aria-hidden="true" />
        </motion.div>
        <h3 className="mt-5 font-heading text-xl font-semibold text-foreground">
          Request received
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Thank you — we've noted your preferred details. Our team will
          reach out shortly to confirm your appointment.
        </p>
        <Button
          variant="outline"
          className="mt-6 cursor-pointer rounded-full"
          onClick={() => setStatus("idle")}
        >
          Book another appointment
        </Button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={cn(
        "rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8",
        className
      )}
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">
            Full name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="mt-1.5 h-11"
            {...register("name")}
          />
          <FieldError id="name-error" message={errors.name?.message} />
        </div>

        <div>
          <Label htmlFor="email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="mt-1.5 h-11"
            {...register("email")}
          />
          <FieldError id="email-error" message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="phone">
            Phone number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+92 3XX XXXXXXX"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className="mt-1.5 h-11"
            {...register("phone")}
          />
          <FieldError id="phone-error" message={errors.phone?.message} />
        </div>

        <div>
          <Label htmlFor="whatsapp">
            WhatsApp number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="whatsapp"
            type="tel"
            inputMode="tel"
            placeholder="+92 3XX XXXXXXX"
            aria-invalid={!!errors.whatsapp}
            aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
            className="mt-1.5 h-11"
            {...register("whatsapp")}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Used to confirm your appointment on WhatsApp.
          </p>
          <FieldError id="whatsapp-error" message={errors.whatsapp?.message} />
        </div>
      </div>

      <div className="mt-5">
        <Label htmlFor="service-trigger">
          Service needed <span className="text-destructive">*</span>
        </Label>
        <Controller
          control={control}
          name="serviceSlug"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger
                id="service-trigger"
                className="mt-1.5 h-11 w-full"
                aria-invalid={!!errors.serviceSlug}
              >
                <SelectValue placeholder="Select a treatment">
                  {(value: string) =>
                    allServices.find((s) => s.slug === value)?.name ??
                    "Select a treatment"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {serviceCategories.map((category) => (
                  <SelectGroup key={category.slug}>
                    <SelectLabel>{category.name}</SelectLabel>
                    {category.services.map((service) => (
                      <SelectItem key={service.slug} value={service.slug}>
                        {service.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError id="service-error" message={errors.serviceSlug?.message} />
      </div>

      <div className="mt-5">
        <Label>
          Preferred time <span className="text-destructive">*</span>
        </Label>
        <Controller
          control={control}
          name="timeSlot"
          render={({ field }) => (
            <div
              role="radiogroup"
              aria-invalid={!!errors.timeSlot}
              className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              {timeSlots.map((slot) => {
                const active = field.value === slot.value;
                return (
                  <motion.button
                    key={slot.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => field.onChange(slot.value)}
                    className={cn(
                      "cursor-pointer rounded-xl border px-4 py-2.5 text-left text-sm transition-colors",
                      active
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-input hover:bg-accent/50"
                    )}
                  >
                    <span className="block font-medium text-foreground">
                      {slot.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {slot.range}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        />
        <FieldError id="timeslot-error" message={errors.timeSlot?.message} />
      </div>

      <div className="mt-5">
        <Label htmlFor="message">Anything else we should know? (optional)</Label>
        <Textarea
          id="message"
          placeholder="Any specific concerns or questions..."
          className="mt-1.5"
          rows={3}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          {...register("message")}
        />
        <FieldError id="message-error" message={errors.message?.message} />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={status === "submitting"}
        className="mt-7 w-full cursor-pointer rounded-full sm:w-auto sm:px-10"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Sending request…
          </>
        ) : (
          "Request Appointment"
        )}
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">
        We'll confirm your appointment by phone or WhatsApp — this form
        doesn't guarantee a booked slot until confirmed by our team.
      </p>
    </form>
  );
}
