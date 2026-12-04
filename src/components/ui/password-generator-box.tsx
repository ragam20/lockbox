import { Copy, Eye, EyeOff, KeyRound, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { getPasswordStrength } from "@/lib/utils";
import { Checkbox } from "./checkbox";
import { Slider } from "./slider";
import { Button } from "./button";

const LOWERCASE_CHARACTERS = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGIT_CHARACTERS = "0123456789";
const SYMBOL_CHARACTERS = "!@#$%^&*";

const getRandomIndex = (max: number) => {
  const sample = new Uint32Array(1);
  const limit = 2 ** 32 - (2 ** 32 % max);
  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= limit);
  return sample[0] % max;
};

const getRandomCharacter = (characters: string) => {
  return characters[getRandomIndex(characters.length)];
};

const shuffleCharacters = (characters: string[]) => {
  const shuffled = [...characters];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = getRandomIndex(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled.join("");
};

const buildPassword = (
  selectedCharacterSets: string[],
  selectedCharacterLength: number,
) => {
  const passwordCharacters = selectedCharacterSets.map((characters) =>
    getRandomCharacter(characters),
  );
  const allSelectedCharacters = selectedCharacterSets.join("");

  while (passwordCharacters.length < selectedCharacterLength) {
    passwordCharacters.push(getRandomCharacter(allSelectedCharacters));
  }

  return shuffleCharacters(passwordCharacters);
};

export const PasswordGeneratorBox = () => {
  const minTotalCharacters = 6;
  const defaultTotalCharacters = 6;
  const [checkLower, setCheckLower] = useState(true);
  const [checkUpper, setCheckUpper] = useState(true);
  const [checkDigit, setCheckDigit] = useState(true);
  const [checkSymbol, setCheckSymbol] = useState(true);
  const [totalCharacters, setTotalCharacters] = useState([
    defaultTotalCharacters,
  ]);
  const [password, setPassword] = useState(() =>
    buildPassword(
      [
        LOWERCASE_CHARACTERS,
        UPPERCASE_CHARACTERS,
        DIGIT_CHARACTERS,
        SYMBOL_CHARACTERS,
      ],
      defaultTotalCharacters,
    ),
  );
  const hasNoSelection =
    !checkLower && !checkUpper && !checkDigit && !checkSymbol;
  const hasSymbolOnly =
    checkSymbol && !checkLower && !checkUpper && !checkDigit;
  const hasInvalidSelection = hasNoSelection || hasSymbolOnly;
  const selectedCharacterLength = totalCharacters[0];
  const [visible, setVisible] = useState(false);
  const strength = useMemo(
    () => (password ? getPasswordStrength(password) : null),
    [password],
  );

  const characterOptions = [
    {
      checked: checkLower,
      label: "a-z",
      onCheckedChange: setCheckLower,
      characters: LOWERCASE_CHARACTERS,
    },
    {
      checked: checkUpper,
      label: "A-Z",
      onCheckedChange: setCheckUpper,
      characters: UPPERCASE_CHARACTERS,
    },
    {
      checked: checkDigit,
      label: "0-9",
      onCheckedChange: setCheckDigit,
      characters: DIGIT_CHARACTERS,
    },
    {
      checked: checkSymbol,
      label: "!@#$%^&*",
      onCheckedChange: setCheckSymbol,
      characters: SYMBOL_CHARACTERS,
    },
  ];

  const generatePassword = () => {
    const selectedCharacterSets = characterOptions
      .filter((option) => option.checked)
      .map((option) => option.characters);

    const password = buildPassword(
      selectedCharacterSets,
      selectedCharacterLength,
    );
    setPassword(password);
    setVisible(false);
  };

  const copyPassword = async () => {
    if (!password) {
      toast.error("Belum ada password untuk disalin.");
      return;
    }

    try {
      await navigator.clipboard.writeText(password);
      toast.success("Password berhasil disalin.");
    } catch {
      toast.error("Gagal menyalin password.");
    }
  };

  return (
    <section
      aria-labelledby="generator-title"
      className="rounded-lg border bg-card"
    >
      <header className="flex items-center gap-3 border-b p-4 md:px-6">
        <KeyRound size={20} className="text-highlight" />
        <h2 id="generator-title" className="type-heading-3">
          Password Generator
        </h2>
      </header>
      <div className="grid gap-6 p-4 md:p-6">
        <div>
          <p className="mb-2 text-[13px] font-medium text-muted-foreground">
            Password baru · belum disimpan
          </p>
          <div className="flex min-h-14 items-center gap-2 rounded-md border bg-background px-3">
            <output className="min-w-0 flex-1 break-all font-mono">
              {password
                ? visible
                  ? password
                  : "••••••••"
                : "Belum ada password"}
            </output>
            <Button
              variant="ghost"
              size="icon"
              aria-label={
                visible ? "Sembunyikan password" : "Tampilkan password"
              }
              aria-pressed={visible}
              disabled={!password}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
          <div>
            <p className="flex justify-between font-medium">
              Panjang password{" "}
              <span className="font-mono text-highlight">
                {selectedCharacterLength}
              </span>
            </p>
            <Slider
              aria-label="Panjang password"
              value={totalCharacters}
              max={128}
              min={minTotalCharacters}
              step={2}
              onValueChange={setTotalCharacters}
              className="min-h-11"
            />
          </div>
          <fieldset>
            <legend className="font-medium">Karakter</legend>
            <div className="flex flex-wrap gap-x-3">
              {characterOptions.map((option) => (
                <label
                  key={option.label}
                  className="flex min-h-11 items-center gap-1.5 font-mono text-xs"
                >
                  <Checkbox
                    checked={option.checked}
                    onCheckedChange={(checked) =>
                      option.onCheckedChange(checked === true)
                    }
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {hasInvalidSelection && (
              <p role="alert" className="text-destructive">
                Pilih setidaknya satu kelompok huruf atau angka.
              </p>
            )}
          </fieldset>
        </div>
        {strength && (
          <div className="border-t pt-4 text-sm text-muted-foreground">
            Kekuatan password{" "}
            <span className="font-medium" style={{ color: strength.color }}>
              {strength.label}
            </span>
            <span className="mt-1 block text-xs">
              Estimasi waktu tebak: {strength.estimation}
            </span>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button disabled={hasInvalidSelection} onClick={generatePassword}>
            <RefreshCw /> Acak password
          </Button>
          <Button variant="outline" disabled={!password} onClick={copyPassword}>
            <Copy /> Salin password
          </Button>
        </div>
      </div>
    </section>
  );
};
