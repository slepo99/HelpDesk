import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";
import { getErrorMessage } from "@/shared/lib/getErrorMessage";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { useLogin } from "../hooks/useLogin";

const schema = z.object({
  email: z.email("Wrong email"),
  password: z.string().min(6, "At least 6 symbols"),
});

export function LoginForm() {
  const { mutate, isPending, error } = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit((data) => mutate(data));

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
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
      <Link to="/register">Create account</Link>
      <Button type="submit" disabled={isPending}>
        Sign in
      </Button>
    </form>
  );
}