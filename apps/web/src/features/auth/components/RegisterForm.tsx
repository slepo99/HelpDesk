import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

import { Link } from "react-router";
import { getErrorMessage } from "@/shared/lib/getErrorMessage";
import { useRegister } from "../hooks/useRegister";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.email("Wrong email"),
  password: z.string().min(6, "At least 6 symbols"),
});

export function RegisterForm() {
  const { mutate, isPending, error } = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit((data) => mutate(data));

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <Input type="text" placeholder="Name" {...register("name")} />
      {errors.name && (
        <p className="text-sm text-red-600">{errors.name.message}</p>
      )}

      <Input type="email" placeholder="Email" {...register("email")} />
      {errors.email && (
        <p className="text-sm text-red-600">{errors.email.message}</p>
      )}

      <Input type="password" placeholder="Пароль" {...register("password")} />
      {errors.password && (
        <p className="text-sm text-red-600">{errors.password.message}</p>
      )}
      {error && (
        <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
      )}
      <Link to="/login">Sign in</Link>
      <Button type="submit" disabled={isPending}>
        Create account
      </Button>
    </form>
  );
}
