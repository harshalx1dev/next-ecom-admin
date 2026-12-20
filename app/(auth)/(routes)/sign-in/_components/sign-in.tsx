"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import Link from "@/components/ui/link";
import useRouter from "@/hooks/use-router";
import { ResponseBody } from "@/lib/types";
import { fetchAxios } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import { Loader2 } from "lucide-react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import zod from "zod";

const formSchema = zod.object({
  email: zod.string().email("Please enter a valid Email ID!"),
  password: zod.string().nonempty("Password is required!"),
});

type LoginFormSchema = zod.infer<typeof formSchema>;

export const SignIn = () => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<LoginFormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSubmit = async (values: LoginFormSchema) => {
    startTransition(async () => {
      try {
        const { data } = await fetchAxios<ResponseBody>('post', '/api/auth/login', values);
        if (data.status !== 'success') {
          toast.error(data.message);
        } else {
          toast.success('Logged In! Redirecting...');
          router.replace('/');
        }
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data?.message || 'Something Went Wrong!');
          console.log(error);
        } else {
          console.log(error);
          toast.error('Something Went Wrong!');
        }
      }
    });
  };

  return (
    <div className="rise w-full max-w-[420px]">
      <h1 className="font-display text-[2.25rem] leading-[1.08] font-semibold tracking-[-0.035em]">Sign in</h1>
      <p className="text-muted-foreground mt-2 mb-8">Log in to view and handle your stores.</p>

      <Form {...form}>
        <form className="flex flex-col gap-y-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      autoComplete="email"
                      disabled={isPending}
                      placeholder="john.doe@mail.com"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <PasswordInput
                      {...field}
                      autoComplete="current-password"
                      disabled={isPending}
                      placeholder="Your password"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <Button size={"lg"} className="w-full" type="submit" disabled={isPending}>
            {isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Sign in
          </Button>
        </form>
      </Form>
      <p className="text-muted-foreground mt-6 text-sm">
        Don&apos;t have an account?{" "}
        <Link href={'/sign-up'} className="text-chart font-semibold underline underline-offset-4">Register now</Link>
      </p>
    </div>
  );
};
