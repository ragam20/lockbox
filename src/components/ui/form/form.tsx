import { type ZodType, type z } from "zod";
import {
  useForm,
  type FieldValues,
  type FormState,
  type SubmitHandler,
  type UseFormRegister,
  type UseFormReset,
  type UseFormWatch,
  type FieldErrors,
  FormProvider,
  type FieldError,
  type DefaultValues,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { cloneElement, isValidElement, useId, type ReactElement } from "react";
import { cn } from "@/lib/utils";
import { Label } from "../label";
import { BodyText } from "@/components/typography";
import { EyeIcon, EyeOffIcon } from "lucide-react";

type FormProps<Schema extends ZodType<FieldValues, FieldValues>> = {
  schema: Schema;
  onSubmit: SubmitHandler<z.output<Schema>>;
  children: (props: {
    register: UseFormRegister<z.input<Schema>>;
    errors: FieldErrors<z.input<Schema>>;
    watch: UseFormWatch<z.input<Schema>>;
    state: FormState<z.input<Schema>>;
    reset: UseFormReset<z.input<Schema>>;
  }) => React.ReactNode;
  id?: string;
  className?: string;
  defaultValues?: DefaultValues<z.input<Schema>>;
};

export const Form = <Schema extends ZodType<FieldValues, FieldValues>>({
  schema,
  onSubmit,
  children,
  id,
  className,
  defaultValues,
}: FormProps<Schema>) => {
  const methods = useForm<z.input<Schema>, unknown, z.output<Schema>>({
    resolver: zodResolver(schema),
    criteriaMode: "all",
    mode: "onBlur",
    defaultValues,
  });

  return (
    <FormProvider {...methods}>
      <form
        id={id}
        className={className}
        onSubmit={methods.handleSubmit(onSubmit)}
      >
        {children({
          register: methods.register,
          errors: methods.formState.errors,
          watch: methods.watch,
          state: methods.formState,
          reset: methods.reset,
        })}
      </form>
    </FormProvider>
  );
};

type FieldControl = ReactElement<{
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}>;

type FormFieldProps = {
  label: string;
  error?: FieldError;
  children: React.ReactNode;
  action?: React.ReactNode;
};

export function FormField({ label, error, children, action }: FormFieldProps) {
  const generatedId = useId();
  const control = isValidElement(children) ? (children as FieldControl) : null;
  const id = control?.props.id ?? generatedId;
  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-[13px] font-medium">
          {label}
        </Label>
        {action}
      </div>
      {control
        ? cloneElement(control, {
            id,
            "aria-invalid": Boolean(error),
            "aria-describedby": error
              ? id + "-error"
              : control.props["aria-describedby"],
            className: cn(
              control.props.className,
              error && "border-destructive",
            ),
          })
        : children}
      {error?.message && (
        <BodyText
          id={id + "-error"}
          role="alert"
          className="mt-1 text-xs text-destructive"
        >
          {error.message}
        </BodyText>
      )}
    </div>
  );
}

type PasswordFormFieldProps = FormFieldProps & {
  showPassword: boolean;
  setShowPassword: (state: boolean) => void;
};

export function PasswordFormField({
  showPassword,
  setShowPassword,
  ...props
}: PasswordFormFieldProps) {
  const action = (
    <button
      type="button"
      aria-pressed={showPassword}
      aria-label={`${showPassword ? "Sembunyikan" : "Tampilkan"} ${props.label}`}
      onClick={() => setShowPassword(!showPassword)}
      className="-my-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm text-xs text-highlight transition-colors hover:text-foreground md:min-h-10"
    >
      {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
      {showPassword ? "Sembunyikan" : "Tampilkan"}
    </button>
  );
  return (
    <FormField {...props} action={action}>
      {isValidElement<FieldControl["props"]>(props.children)
        ? cloneElement(props.children, {
            className: cn(props.children.props.className, "font-mono"),
          })
        : props.children}
    </FormField>
  );
}
