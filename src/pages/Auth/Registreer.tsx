import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { api } from "@/api/useAxios";
import { RequestUrl } from "@/api/RequestUrls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";


const registratieSchema = z.object({
  voorNaam: z.string().trim().min(1, "Vul je voornaam in."),
  achterNaam: z.string().trim().min(1, "Vul je achternaam in."),
  email: z.email("Vul een geldig e-mailadres in."),
  ploegNaam: z.string().trim().min(1, "Vul een ploegnaam in."),
  schiftingUren: z.number().int().min(0).max(12),
  schiftingMinuten: z.number().int().min(0).max(59),
  schiftingSeconden: z.number().int().min(0).max(59),
  turnstileToken: z.string().min(1, "Voltooi de beveiligingscontrole."),
});

type RegistratieDto = z.infer<typeof registratieSchema>;

const antwoordSchema = z.object({
  id: z.uuid(),
});

export default function RegistreerPagina() {
  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const [aanvraagId, setAanvraagId] = useState<string | null>(null);

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistratieDto>({
    resolver: zodResolver(registratieSchema),
    defaultValues: {
      voorNaam: "",
      achterNaam: "",
      email: "",
      ploegNaam: "",
      turnstileToken: "",
    },
  });

  async function registreer(gegevens: RegistratieDto) {
    clearErrors("root");

    try {
      // Dit pad volgt de huidige route-attributen in AuthController.
      const response = await api.post(RequestUrl("RegistratieAanvraag"), gegevens);

      if (!response) {
        setError("root", {
          message: "De aanvraag is mislukt. Probeer opnieuw.",
        });
        return;
      }

      const antwoord = antwoordSchema.parse(response.data);
      setAanvraagId(antwoord.id);
      reset();
    } catch {
      setError("root", {
        message:
          "De aanvraag kon niet worden bevestigd. Controleer je e-mail voordat je opnieuw probeert.",
      });
    } finally {
      // Een Turnstile-token is eenmalig. Vraag voor een nieuwe poging een nieuw token.
      turnstileRef.current?.reset();
      setValue("turnstileToken", "");
    }
  }

  if (aanvraagId) {
    return (
      <main>
        <h1>Controleer je e-mail</h1>
        <p>Je registratieaanvraag is ontvangen.</p>
        <p>Je aanvraag-ID is: <code>{aanvraagId}</code></p>
      </main>
    );
  }

 return (
  <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-16">
    <Card className="shadow-sm">
      <CardHeader className="space-y-2 border-b pb-6">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">
          11 Klassiekers
        </p>
        <CardTitle className="text-2xl font-bold sm:text-3xl">
          Stel je ploeg samen
        </CardTitle>
        <CardDescription>
          Vul je gegevens in om je registratie te starten.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(registreer)} noValidate className="space-y-8">
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Jouw gegevens</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="voorNaam">Voornaam</Label>
                <Input
                  id="voorNaam"
                  autoComplete="given-name"
                  aria-invalid={!!errors.voorNaam}
                  {...register("voorNaam")}
                />
                {errors.voorNaam && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.voorNaam.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="achterNaam">Achternaam</Label>
                <Input
                  id="achterNaam"
                  autoComplete="family-name"
                  aria-invalid={!!errors.achterNaam}
                  {...register("achterNaam")}
                />
                {errors.achterNaam && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.achterNaam.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mailadres</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              {errors.email && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ploegNaam">Ploegnaam</Label>
              <Input
                id="ploegNaam"
                aria-invalid={!!errors.ploegNaam}
                {...register("ploegNaam")}
              />
              {errors.ploegNaam && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.ploegNaam.message}
                </p>
              )}
            </div>
          </section>

          <fieldset className="space-y-4 border-t pt-6">
            <legend className="sr-only">Schifting</legend>
            <div>
              <h2 className="text-lg font-semibold">Schifting</h2>
              <p className="text-sm text-muted-foreground">
                Vul je voorspelling in uren, minuten en seconden in.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="schiftingUren">Uren</Label>
                <Input
                  id="schiftingUren"
                  type="number"
                  min="0"
                  max="12"
                  aria-invalid={!!errors.schiftingUren}
                  {...register("schiftingUren", { valueAsNumber: true })}
                />
                {errors.schiftingUren && (
                  <p role="alert" className="text-sm text-destructive">
                    Vul 0 tot 12 in.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="schiftingMinuten">Minuten</Label>
                <Input
                  id="schiftingMinuten"
                  type="number"
                  min="0"
                  max="59"
                  aria-invalid={!!errors.schiftingMinuten}
                  {...register("schiftingMinuten", { valueAsNumber: true })}
                />
                {errors.schiftingMinuten && (
                  <p role="alert" className="text-sm text-destructive">
                    Vul 0 tot 59 in.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="schiftingSeconden">Seconden</Label>
                <Input
                  id="schiftingSeconden"
                  type="number"
                  min="0"
                  max="59"
                  aria-invalid={!!errors.schiftingSeconden}
                  {...register("schiftingSeconden", { valueAsNumber: true })}
                />
                {errors.schiftingSeconden && (
                  <p role="alert" className="text-sm text-destructive">
                    Vul 0 tot 59 in.
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <section className="space-y-3 border-t pt-6">
            <h2 className="text-lg font-semibold">Beveiliging</h2>
            <input type="hidden" {...register("turnstileToken")} />

            {siteKey ? (
              <Turnstile
                ref={turnstileRef}
                siteKey={siteKey}
                onSuccess={(token) =>
                  setValue("turnstileToken", token, { shouldValidate: true })
                }
                onExpire={() => setValue("turnstileToken", "")}
                onError={() => {
                  setValue("turnstileToken", "");
                  setError("turnstileToken", {
                    message: "De beveiligingscontrole is mislukt.",
                  });
                }}
              />
            ) : (
              <p role="alert" className="text-sm text-destructive">
                De Turnstile-sitekey is niet geconfigureerd.
              </p>
            )}

            {errors.turnstileToken && (
              <p role="alert" className="text-sm text-destructive">
                {errors.turnstileToken.message}
              </p>
            )}
          </section>

          {errors.root && (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.message}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting || !siteKey}>
            {isSubmitting ? "Bezig..." : "Registreren"}
          </Button>
        </form>
      </CardContent>
    </Card>
  </main>
);
}