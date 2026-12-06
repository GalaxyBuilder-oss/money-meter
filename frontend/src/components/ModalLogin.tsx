import { apiAuth } from "@/api";
import { LoginData } from "@/types";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAppContext } from "./auth/useAppContext";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";

const LoginModal = ({
  isOpen,
  setIsOpen,
  toggleLoginModal,
}: {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleLoginModal: () => void;
}) => {
  const { handleLogin } = useAppContext();
  const [error, setError] = useState<string>("");
  const form = useForm<LoginData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginData) => {
    setError("");
    try {
      const res = await apiAuth.login(values);
      if (res.data.ok) {
        handleLogin(res.data.data.token);
        toggleLoginModal();
        form.reset();
      } else {
        setError("Email atau password salah.");
      }
    } catch (err) {
      console.error(err);
      setError("Gagal login. Periksa kembali email dan password Anda.");
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) setError("");
      }}
    >
      <DialogContent
        className="w-[90vw] max-w-md dark:text-dark-title"
        aria-label="Login Modal"
      >
        <DialogHeader>
          <DialogTitle>Login</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex w-full flex-col gap-4"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Your password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default LoginModal;
