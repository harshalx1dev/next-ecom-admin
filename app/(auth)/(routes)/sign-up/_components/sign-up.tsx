'use client';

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
  name: zod.string().min(2, "Name should be atleast 2 characters!"),
  email: zod.string().email("Please enter a valid Email ID!"),
  password: zod.string().min(8, "Password must be atleast 8 characters!"),
});

type RegisterFormSchema = zod.infer<typeof formSchema>;

export const SignUp = () => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<RegisterFormSchema>({
    resolver: zodResolver(formSchema),
    values: {
      name: "",
      email: "",
      password: "",
    },
  });

  const handleSubmit = (values: RegisterFormSchema) => {
    startTransition(async () => {
      try {
        const { data } = await fetchAxios<ResponseBody>('post', '/api/auth/register', values);
        if (data.status !== 'success') {
          toast.error(data.message);
        } else {
          toast.success('Registered Successfully! Redirecting...');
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
      <h1 className="font-display text-[2.25rem] leading-[1.08] font-semibold tracking-[-0.035em]">Create your account</h1>
      <p className="text-muted-foreground mt-2 mb-8">Register to view and handle your stores.</p>

      <Form {...form}>
        <form className="flex flex-col gap-y-6" noValidate onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    autoComplete="name"
                    disabled={isPending}
                    placeholder="John Doe"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    {...field}
                    autoComplete="email"
                    disabled={isPending}
                    placeholder="john.doe@mail.com"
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
                  <PasswordInput
                    {...field}
                    autoComplete="new-password"
                    disabled={isPending}
                    placeholder="At least 8 characters"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button size={"lg"} className="w-full" type="submit" disabled={isPending}>
            {isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Sign up
          </Button>
        </form>
      </Form>
      <p className="text-muted-foreground mt-6 text-sm">
        Already have an account?{" "}
        <Link href={'/sign-in'} className="text-chart font-semibold underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  );
};
