import { Eye, EyeOff, KeyRound, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton } from "./copy-button";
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
  const [generation, setGeneration] = useState(0);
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
    setGeneration((count) => count + 1);
    setPassword(password);
    setVisible(false);
  };

  return (
    <section
      aria-labelledby="generator-title"
      className="grid min-w-0 grid-cols-1 gap-5 rounded-lg border bg-card p-4 sm:gap-6 sm:p-7"
    >
      <header className="flex items-center gap-3">
        <KeyRound size={20} className="text-highlight" />
        <h2 id="generator-title" className="type-heading-3">
          Password Generator
        </h2>
      </header>
      <div className="min-w-0">
        <div className="flex min-h-16 items-center gap-2 rounded-md border bg-background py-2 pr-2 pl-4">
          <output
            aria-live="off"
            className="min-w-0 flex-1 break-all font-mono text-lg tracking-wide"
          >
            {visible ? password : "••••••••"}
          </output>
          <Button
            variant="ghost"
            size="icon"
            aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Password baru · belum disimpan
        </p>
      </div>
      <div>
        <p className="flex items-center justify-between font-medium">
          Panjang password
          <span className="min-w-10 rounded-sm bg-background px-2 py-1 text-center font-mono text-highlight">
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
        <fieldset className="min-w-0">
          <legend className="mb-2 font-medium">Karakter</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_1.35fr]">
            {characterOptions.map((option) => (
              <label
                key={option.label}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border bg-background px-2 font-mono text-[13px] transition-colors hover:border-input has-aria-checked:border-highlight/60 has-aria-checked:bg-primary/10"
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
            <p role="alert" className="mt-2 text-destructive">
              Pilih setidaknya satu kelompok huruf atau angka.
            </p>
          )}
        </fieldset>
      </div>
      {strength && (
        <div className="border-t pt-5">
          <p className="flex flex-wrap justify-between gap-1 font-medium">
            Kekuatan password
            <span className="first-letter:uppercase" style={{ color: strength.color }}>
              {strength.label}
            </span>
          </p>
          <div aria-hidden="true" className="my-2.5 flex gap-1.5">
            {[0, 1, 2, 3, 4].map((index) => (
              <span
                key={index}
                className="h-1.5 flex-1 rounded-full bg-secondary transition-colors duration-180"
                style={{
                  backgroundColor: index <= strength.score ? strength.color : undefined,
                }}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Estimasi waktu tebak: {strength.estimation}
          </p>
        </div>
      )}
      <div className="grid gap-3 min-[420px]:grid-cols-2">
        <Button disabled={hasInvalidSelection} onClick={generatePassword}>
          <RefreshCw
            className="motion-safe:transition-transform duration-200"
            style={{ transform: `rotate(${generation * 180}deg)` }}
          />
          Acak password
        </Button>
        <CopyButton key={generation} value={password} label="Salin password" />
      </div>
    </section>
  );
};
