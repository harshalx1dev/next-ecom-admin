"use client";

import { AlertModal } from "@/components/modals/alert-modal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Heading } from "@/components/ui/heading";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
// import { Category, Color, Image, Product, Size } from "@/lib/types";
import { Category, Color, Image, Product, Size } from "@/lib/types";
import axios from "axios";
import { Plus, Trash, X } from "lucide-react";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import * as zod from "zod";
import { errorMessage } from "@/lib/utils";

type ProductWithImages = Product & {
  images: Image[];
};

interface ProductsFormProps {
  initialData: ProductWithImages | null;
  categories: Category[];
  sizes: Size[];
  colors: Color[];
}

const formSchema = zod.object({
  name: zod.string().min(1),
  images: zod.object({ url: zod.string() }).array().default([]),
  price: zod.coerce.number().min(1),
  categoryId: zod.string().min(1),
  sizeId: zod.string().min(1),
  colorId: zod.string().min(1),
  isFeatured: zod.boolean().optional(),
  isArchived: zod.boolean().optional(),
  variants: zod
    .object({
      sizeId: zod.string().min(1, "Pick a size"),
      colorId: zod.string().min(1, "Pick a color"),
      stock: zod.coerce.number().int("Whole numbers only").min(0, "Can't be negative"),
    })
    .array()
    .default([])
    .superRefine((variants, ctx) => {
      const seen = new Set<string>();
      variants.forEach((variant, index) => {
        if (!variant.sizeId || !variant.colorId) return;
        const key = `${variant.sizeId}:${variant.colorId}`;
        if (seen.has(key)) {
          ctx.addIssue({
            code: "custom",
            path: [index, "colorId"],
            message: "This size and color is already listed",
          });
        }
        seen.add(key);
      });
    }),
});

type ProductsFormSchema = zod.infer<typeof formSchema>;

export const ProductsForm = ({
  initialData,
  categories,
  sizes,
  colors,
}: ProductsFormProps) => {
  const params = useParams();
  const navRouter = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ProductsFormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
      ? {
          ...initialData,
          images: initialData.images || [],
          variants: (initialData.variants ?? []).map((v) => ({
            sizeId: v.sizeId,
            colorId: v.colorId,
            stock: v.stock,
          })),
          price: parseFloat(String(initialData.price)),
        }
      : {
          name: "",
          images: [],
          price: 0,
          categoryId: "",
          sizeId: "",
          colorId: "",
          isFeatured: false,
          isArchived: false,
          variants: [],
        },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control: form.control, name: "variants" });

  // Sizes belong to a category, so only that category's are offered. A category with none of its own
  // falls back to every size, and a saved size stays listed even if it belongs elsewhere.
  const categoryId = form.watch("categoryId");
  const fitting = sizes.filter((size) => !size.categoryId || size.categoryId === categoryId);
  const sizeOptions = (selected: string) =>
    fitting.length ? sizes.filter((size) => fitting.includes(size) || size.id === selected) : sizes;

  // Sizes picked for the previous category no longer apply.
  const clearForeignSizes = (nextCategoryId: string) => {
    const foreign = (id: string) => {
      const owner = sizes.find((size) => size.id === id)?.categoryId;
      return Boolean(owner) && owner !== nextCategoryId && sizes.some((size) => size.categoryId === nextCategoryId);
    };
    if (foreign(form.getValues("sizeId"))) form.setValue("sizeId", "");
    form.getValues("variants")?.forEach((variant, index) => {
      if (foreign(variant.sizeId)) form.setValue(`variants.${index}.sizeId`, "");
    });
  };

  const title = initialData ? "Edit Product" : "Create Product";
  const description = initialData
    ? "Change the details or images of the product"
    : "Add a new product";
  const toastMessage = initialData ? "Product updated." : "Product created.";
  const action = initialData ? "Save Changes" : "Create";

  const productsSubmitHandler = (values: ProductsFormSchema) => {
    startTransition(async () => {
      try {
        let productRes;

        if (initialData) {
          productRes = await axios.patch(
            `/api/${params.storeId}/products/${params.productId}`,
            values
          );
        } else {
          productRes = await axios.post(
            `/api/${params.storeId}/products`,
            values
          );
        }

        if (productRes.status != 200) {
          console.log(productRes);
          throw new Error("Something went wrong!");
        }

        const responseData = productRes.data;

        if (responseData.status != "success") {
          console.log(responseData);
          throw new Error("Something went wrong!");
        }

        toast.success(toastMessage);
        navRouter.push(`/${params.storeId}/products`);
      } catch (error) {
        console.log("PRODUCT_FORM_SUBMIT", error);
        toast.error(errorMessage(error));
      }
    });
  };

  const deleteProductHandler = () => {
    startTransition(async () => {
      try {
        const deleteProductRes = await axios.delete(
          `/api/${params.storeId}/products/${params.productId}`
        );

        if (deleteProductRes.status != 200) {
          console.log(deleteProductRes);
          throw new Error("Something went wrong!");
        }

        const responseData = deleteProductRes.data;

        if (responseData.status != "success") {
          console.log(responseData);
          throw new Error("Something went wrong!");
        }

        setOpen(false);
        toast.success("Product deleted successfully!");

        navRouter.push(`/${params.storeId}/products`);
      } catch (error) {
        console.log("PRODUCT_FORM_DELETE", error);
        toast.error(errorMessage(error));
      }
    });
  };

  return (
    <>
      <AlertModal
        loading={isPending}
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={deleteProductHandler}
      />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Heading title={title} description={description} />
        {initialData ? (
          <Button
            disabled={isPending}
            className="cursor-pointer"
            variant={"destructive"}
            size={"icon"}
            aria-label="Delete"
            onClick={() => setOpen(true)}
          >
            <Trash className="w-4 h-4" />
          </Button>
        ) : (
          ""
        )}
      </div>
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(productsSubmitHandler)}
        >
          <FormField
            control={form.control}
            name="images"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Product Images</FormLabel>
                  <FormControl>
                    <ImageUpload
                      value={field.value.map((image) => image.url)}
                      disabled={isPending}
                      onChange={(url) =>
                        field.onChange([...form.getValues("images"), { url }])
                      }
                      onRemove={(url) =>
                        field.onChange([
                          ...form
                            .getValues("images")
                            .filter((image) => image.url !== url),
                        ])
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                    <FormControl>
                      <Input
                        disabled={isPending}
                        placeholder="Product name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="price"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Product Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        disabled={isPending}
                        placeholder="Product price"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select
                      disabled={isPending}
                      onValueChange={(value) => {
                        field.onChange(value);
                        clearForeignSizes(value);
                      }}
                      value={field.value}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            defaultValue={field.value}
                            placeholder="Select a category"
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="sizeId"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Default size</FormLabel>
                    <Select
                      disabled={isPending}
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            defaultValue={field.value}
                            placeholder="Select a size"
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sizeOptions(field.value).map((size) => (
                          <SelectItem key={size.id} value={size.id}>
                            {size.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="colorId"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Default color</FormLabel>
                    <Select
                      disabled={isPending}
                      onValueChange={field.onChange}
                      value={field.value}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            defaultValue={field.value}
                            placeholder="Select a color"
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {colors.map((color) => (
                          <SelectItem key={color.id} value={color.id}>
                            {color.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="isFeatured"
              render={({ field }) => {
                return (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border bg-card p-4 transition-colors duration-200 hover:border-muted-foreground">
                    <FormControl>
                      <Checkbox
                        className="mt-0.5"
                        onCheckedChange={field.onChange}
                        checked={field.value}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="cursor-pointer">Featured</FormLabel>
                      <FormDescription>
                        If checked, this product will appear on home page.
                      </FormDescription>
                    </div>
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="isArchived"
              render={({ field }) => {
                return (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-2xl border bg-card p-4 transition-colors duration-200 hover:border-muted-foreground">
                    <FormControl>
                      <Checkbox
                        className="mt-0.5"
                        onCheckedChange={field.onChange}
                        checked={field.value}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="cursor-pointer">Archive</FormLabel>
                      <FormDescription>
                        If checked, this product will not appear anywhere on the
                        site.
                      </FormDescription>
                    </div>
                  </FormItem>
                );
              }}
            />
          </div>

          <section
            aria-labelledby="variants-heading"
            className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5"
          >
            <div className="space-y-1">
              <h2 id="variants-heading" className="font-display text-lg font-semibold tracking-[-0.02em]">
                Variants and stock
              </h2>
              <p className="text-muted-foreground text-sm">
                Leave empty to sell this product as a single item without stock
                tracking. With variants, shoppers pick a size and color and
                can&apos;t buy more than the stock.
              </p>
            </div>

            {variantFields.length > 0 && (
              <ul className="space-y-4 md:space-y-3">
                {variantFields.map((variantField, index) => (
                  <li
                    key={variantField.id}
                    className="grid grid-cols-1 items-start gap-3 border-b pb-4 last:border-b-0 last:pb-0 md:grid-cols-[1fr_1fr_8rem_auto] md:border-b-0 md:pb-0"
                  >
                    <FormField
                      control={form.control}
                      name={`variants.${index}.sizeId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Size</FormLabel>
                          <Select
                            disabled={isPending}
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Size" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sizeOptions(field.value).map((size) => (
                                <SelectItem key={size.id} value={size.id}>
                                  {size.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`variants.${index}.colorId`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Color</FormLabel>
                          <Select
                            disabled={isPending}
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Color" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {colors.map((color) => (
                                <SelectItem key={color.id} value={color.id}>
                                  <span
                                    aria-hidden="true"
                                    className="border-line size-4 shrink-0 rounded-full border"
                                    style={{ backgroundColor: color.value }}
                                  />
                                  {color.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`variants.${index}.stock`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="md:sr-only">Stock</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              step={1}
                              disabled={isPending}
                              placeholder="Stock"
                              {...field}
                              value={field.value as number}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isPending}
                      aria-label={`Remove variant ${index + 1}`}
                      className="max-md:w-full md:mt-0.5"
                      onClick={() => removeVariant(index)}
                    >
                      <X />
                      <span className="md:sr-only">Remove</span>
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => appendVariant({ sizeId: "", colorId: "", stock: 0 })}
            >
              <Plus />
              Add variant
            </Button>
          </section>

          <Button
            className="w-full sm:w-auto"
            size={"lg"}
            type="submit"
            disabled={isPending}
          >
            {action}
          </Button>
        </form>
      </Form>
    </>
  );
};
