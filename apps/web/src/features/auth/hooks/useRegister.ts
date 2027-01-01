import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { register } from "../api";

export function useRegister() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: register,
    onSuccess: () => navigate("/login"),
  });
}