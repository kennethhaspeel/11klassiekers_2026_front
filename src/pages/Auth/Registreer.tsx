import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Turnstile } from "@marsidev/react-turnstile";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { api } from "@/api/useAxios";
import { RequestUrl } from "@/api/RequestUrls";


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
    <main>
      <h1>Registreren</h1>

      <form onSubmit={handleSubmit(registreer)} noValidate>
        <div>
          <label htmlFor="voorNaam">Voornaam</label>
          <input id="voorNaam" autoComplete="given-name" {...register("voorNaam")} />
          {errors.voorNaam && <p role="alert">{errors.voorNaam.message}</p>}
        </div>

        <div>
          <label htmlFor="achterNaam">Achternaam</label>
          <input id="achterNaam" autoComplete="family-name" {...register("achterNaam")} />
          {errors.achterNaam && <p role="alert">{errors.achterNaam.message}</p>}
        </div>

        <div>
          <label htmlFor="email">E-mailadres</label>
          <input id="email" type="email" autoComplete="email" {...register("email")} />
          {errors.email && <p role="alert">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="ploegNaam">Ploegnaam</label>
          <input id="ploegNaam" {...register("ploegNaam")} />
          {errors.ploegNaam && <p role="alert">{errors.ploegNaam.message}</p>}
        </div>

        <fieldset>
          <legend>Schifting</legend>

          <label htmlFor="schiftingUren">Uren</label>
          <input
            id="schiftingUren"
            type="number"
            min="0"
            {...register("schiftingUren", { valueAsNumber: true })}
          />
          {errors.schiftingUren && <p role="alert">Vul geldige uren in.</p>}

          <label htmlFor="schiftingMinuten">Minuten</label>
          <input
            id="schiftingMinuten"
            type="number"
            min="0"
            max="59"
            {...register("schiftingMinuten", { valueAsNumber: true })}
          />
          {errors.schiftingMinuten && <p role="alert">Vul minuten van 0 tot 59 in.</p>}

          <label htmlFor="schiftingSeconden">Seconden</label>
          <input
            id="schiftingSeconden"
            type="number"
            min="0"
            max="59"
            {...register("schiftingSeconden", { valueAsNumber: true })}
          />
          {errors.schiftingSeconden && <p role="alert">Vul seconden van 0 tot 59 in.</p>}
        </fieldset>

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
          <p role="alert">De Turnstile-sitekey is niet geconfigureerd.</p>
        )}

        {errors.turnstileToken && <p role="alert">{errors.turnstileToken.message}</p>}
        {errors.root && <p role="alert">{errors.root.message}</p>}

        <button type="submit" disabled={isSubmitting || !siteKey}>
          {isSubmitting ? "Bezig..." : "Registreren"}
        </button>
      </form>
    </main>
  );
}