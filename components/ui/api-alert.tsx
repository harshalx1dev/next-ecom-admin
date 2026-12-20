"use client";

import { Copy, Server } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./alert";
import { Badge } from "./badge";
import { Button } from "./button";
import toast from "react-hot-toast";

interface ApiAlertProps {
  title: string;
  description: string;
  variant: "admin" | "public";
}

type BadgeVariants = "destructive" | "secondary" | "default" | "outline";

const textMap: Record<ApiAlertProps["variant"], string> = {
  admin: "ADMIN",
  public: "PUBLIC",
};

const variantMap: Record<ApiAlertProps["variant"], BadgeVariants> = {
  admin: "destructive",
  public: "secondary",
};

export const ApiAlert = ({
  title,
  description,
  variant = "public",
}: ApiAlertProps) => {

  const copyLink = () => {
    navigator.clipboard.writeText(description);
    toast.success('Copied to clipboard!')
  }

  return (
    <Alert className="transition-colors duration-200 hover:border-muted-foreground">
      <Server className="w-4 h-4" />
      <AlertTitle className="flex items-center gap-x-2">
        <span className="num text-[13px]">{title}</span>
        <Badge variant={variantMap[variant]}>{textMap[variant]}</Badge>
      </AlertTitle>
      <AlertDescription className="mt-3 flex w-full min-w-0 items-center justify-between gap-3">
        <code className="num bg-surface-2 text-foreground min-w-0 overflow-x-auto rounded-lg px-2.5 py-1.5 text-[12.5px] whitespace-nowrap">
          {description}
        </code>
        <Button className="shrink-0" size={'icon'} variant={"outline"} aria-label={`Copy ${title} URL`} onClick={copyLink}>
          <Copy className="w-4 h-4" />
        </Button>
      </AlertDescription>
    </Alert>
  );
};
