"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SizeColumn } from "./columns";
import { Button } from "@/components/ui/button";
import { Copy, Edit, MoreHorizontal, Trash } from "lucide-react";
import toast from "react-hot-toast";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { useState, useTransition } from "react";
import axios from "axios";
import { AlertModal } from "@/components/modals/alert-modal";
import { errorMessage } from "@/lib/utils";

interface CellActionProps {
  data: SizeColumn;
}

export const CellAction = ({ data }: CellActionProps) => {
  const navRouter = useRouter();
  const { storeId } = useParams();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const { id: sizeId } = data;

  const onCopy = () => {
    navigator.clipboard.writeText(sizeId);
    toast.success("Size ID copied to clipboard.");
  };

  const onUpdate = () => {
    navRouter.push(`/${storeId}/sizes/${sizeId}`);
  };

  const onDelete = () => {
    startTransition(async () => {
      try {
        const deleteSizeRes = await axios.delete(
          `/api/${storeId}/sizes/${sizeId}`
        );

        if (deleteSizeRes.status != 200) {
          console.log(deleteSizeRes);
          throw new Error("Something went wrong!");
        }

        const responseData = deleteSizeRes.data;

        if (responseData.status != "success") {
          console.log(responseData);
          throw new Error("Something went wrong!");
        }

        setOpen(false);
        navRouter.refresh();
        toast.success("Size deleted successfully!");
      } catch (error) {
        console.log("SIZE_FORM_DELETE", error);
        toast.error(errorMessage(error));
      }
    });
  };

  return (
    <>
      <AlertModal open={open} loading={isPending} onClose={() => setOpen(false)} onConfirm={onDelete} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant={"ghost"} size={"icon"} aria-label="Open actions menu">
            <span className="sr-only">Open Menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem className="cursor-pointer" onClick={onUpdate}>
            <Edit className="mr-2 h-4 w-4" />
            Update
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer" onClick={onCopy}>
            <Copy className="mr-2 h-4 w-4" />
            Copy ID
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer" onClick={() => setOpen(true)}>
            <Trash className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
