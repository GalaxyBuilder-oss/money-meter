import { apiCategory } from "@/api";
import { useAppContext } from "@/components";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";

type FormValues = {
  name: string;
  description: string;
};

const CategoryPage = ({ defaultValue }: { defaultValue: string }) => {
  const { user, isUserLoading, categories, fetchCategories, navigate } =
    useAppContext();
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingCategory, setEditingCategory] = useState<number | null>(null);

  const form = useForm<FormValues>({
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id: number) => {
    await apiCategory.delete(id).then((res) => console.log(res));
    if (editingCategory === id) {
      setEditingCategory(null);
      form.reset();
    }
    fetchCategories(true);
  };

  const handleEdit = (id: number) => {
    const categoryToEdit = categories?.find((category) => category.id === id);
    if (categoryToEdit) {
      form.setValue("name", categoryToEdit.name);
      form.setValue("description", categoryToEdit.description);
      setEditingCategory(id);
      navigate("/category/add");
    }
  };

  async function onSubmit(values: FormValues) {
    const errors: Record<string, string> = {};

    if (values.name.trim() === "") {
      errors.name = "Nama Harus Diisi";
    }
    if (values.description.trim() === "") {
      errors.description = "Deskripsi Harus Diisi";
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const userId = user?.id as number;

    if (editingCategory !== null) {
      await apiCategory
        .update(editingCategory, { ...values, userId })
        .then((res) => console.log(res));
      setEditingCategory(null);
    } else {
      await apiCategory
        .add({ ...values, userId })
        .then((res) => console.log(res));
    }

    form.reset();
    fetchCategories(true);
  }

  const cancelEdit = () => {
    setEditingCategory(null);
    form.reset();
  };

  if (isUserLoading) {
    return <Skeleton className="h-[50vh] w-full max-w-xl rounded-lg" />;
  }

  if (!user) return <Navigate to="/" replace />;

  const sortedCategories = [...(categories ?? [])].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return (
    <Tabs value={defaultValue} className="flex w-full max-w-xl flex-col">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="create" asChild>
          <Link to="/category/add">
            {editingCategory !== null ? "Edit" : "Tambah"} Kategori
          </Link>
        </TabsTrigger>
        <TabsTrigger value="see" asChild>
          <Link to="/category">Lihat Kategori</Link>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="create">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      {...field}
                      placeholder="Nama Kategori"
                    />
                  </FormControl>
                  <FormDescription>Masukkan Nama Kategori</FormDescription>
                  {formErrors.name && (
                    <FormMessage>{formErrors.name}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Deskripsi Kategori" {...field} />
                  </FormControl>
                  <FormDescription>
                    Masukkan Deskripsi Kategori
                  </FormDescription>
                  {formErrors.description && (
                    <FormMessage>{formErrors.description}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <div className="flex gap-2">
              <Button type="submit">
                {editingCategory !== null ? "Update Kategori" : "Submit"}
              </Button>
              {editingCategory !== null && (
                <Button type="button" variant="outline" onClick={cancelEdit}>
                  Batal
                </Button>
              )}
            </div>
          </form>
        </Form>
      </TabsContent>
      <TabsContent value="see" className="p-4">
        {sortedCategories.length === 0 ? (
          <p className="py-8 text-center text-gray-500 dark:text-gray-400">
            Belum ada kategori. Tambahkan kategori terlebih dahulu.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {sortedCategories.map((category, i) => (
              <li
                key={category.id}
                className="flex items-center justify-between gap-2 rounded-md border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {i + 1}. {category.name}
                  </p>
                  <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                    {category.description}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Opsi kategori ${category.name}`}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(category.id)}>
                      Update
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600 focus:text-red-600 dark:text-red-400"
                      onClick={() => handleDelete(category.id)}
                    >
                      Hapus
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  );
};

export default CategoryPage;
