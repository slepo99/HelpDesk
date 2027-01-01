import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError } from "@/shared/api/client";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { getMe, login } from "../api";
import { useAuthStore } from "../store";

const schema = z.object({
  email: z.email("Wrong email"),
  password: z.string().min(6, "At least 6 symbols"),
});

export function LoginForm() {
  const setUser = useAuthStore((s) => s.setUser);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (data) => {
    try {
      await login(data);
      setUser(await getMe());
    } catch (error) {
      setError("root", {
        message:
          error instanceof ApiError
            ? error.message
            : "No connection with server",
      });
    }
  });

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
      {errors.root && (
        <p className="text-sm text-red-600">{errors.root.message}</p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}
