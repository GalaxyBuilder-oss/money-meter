import { apiTransaction } from "@/api";
import { useAppContext } from "@/components";
import { Button } from "@/components/ui/button";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Transaction } from "@/types";
import { Loader2, Trash2Icon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";

type FormValues = {
  transactionValue: string;
  description: string;
  date: string;
  transactionType: "Debit" | "Credit";
  idCategory: number;
};

const today = new Date().toISOString().slice(0, 10);

const TransactionPage = ({ defaultValue }: { defaultValue: string }) => {
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const {
    user,
    isUserLoading,
    formatter,
    categories,
    transactions,
    fetchTransactions,
    fetchCategories,
  } = useAppContext();

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, [fetchTransactions, fetchCategories]);

  const form = useForm<FormValues>({
    defaultValues: {
      transactionValue: "10000",
      description: "",
      date: today,
      transactionType: "Debit",
      idCategory: 0,
    },
  });

  function parseTransactionValue(value: string): number {
    const numericValue = parseFloat(value.replace(/Rp\s?|\.|,/g, ""));
    return isNaN(numericValue) ? 0 : numericValue;
  }

  async function onSubmit(values: FormValues) {
    const errors: Record<string, string> = {};

    const parsedValue = parseTransactionValue(values.transactionValue);

    if (parsedValue <= 0) {
      errors.transactionValue = "Nilai Transaksi Harus Bernilai Positif";
    }
    if (values.description.trim() === "") {
      errors.description = "Deskripsi Harus Diisi";
    }
    if (values.idCategory <= 0) {
      errors.idCategory = "Kategori Harus Dipilih";
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const idUser = user?.id as number;
    await apiTransaction
      .add({ ...values, transactionValue: parsedValue, idUser })
      .then((res) => console.log(res));
    form.reset();
    fetchTransactions(true);
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    try {
      await apiTransaction.delete(id);
      await fetchTransactions(true);
    } finally {
      setDeletingId(null);
    }
  }

  if (isUserLoading) {
    return <Skeleton className="h-[60vh] w-full max-w-5xl rounded-lg" />;
  }

  if (!user) return <Navigate to="/" replace />;

  return (
    <Tabs value={defaultValue} className="flex w-full max-w-5xl flex-col">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="create" asChild>
          <Link to="/transaction/add">Tambah Transaksi</Link>
        </TabsTrigger>
        <TabsTrigger value="see" asChild>
          <Link to="/transaction">Lihat Transaksi</Link>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="create" className="dark:text-dark-title">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <FormField
              control={form.control}
              name="transactionValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nilai Transaksi</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="Rp 0"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={
                        field.value
                          ? formatter.format(
                              parseTransactionValue(field.value)
                            )
                          : ""
                      }
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </FormControl>
                  <FormDescription>Masukkan Nilai Transaksi</FormDescription>
                  {formErrors.transactionValue && (
                    <FormMessage>{formErrors.transactionValue}</FormMessage>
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
                    <Textarea
                      placeholder="Description of the transaction"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Berikan Keterangan Untuk Transaksi.
                  </FormDescription>
                  {formErrors.description && (
                    <FormMessage>{formErrors.description}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tanggal</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormDescription>
                    Pilih Tanggal Transaksi Dilakukan
                  </FormDescription>
                  {formErrors.date && (
                    <FormMessage>{formErrors.date}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="transactionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipe Transaksi</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="Debit" id="debit" />
                        </FormControl>
                        <FormLabel htmlFor="debit">Debit</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="Credit" id="credit" />
                        </FormControl>
                        <FormLabel htmlFor="credit">Kredit</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  {formErrors.transactionType && (
                    <FormMessage>{formErrors.transactionType}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="idCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategori Transaksi</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : ""}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((category) => (
                          <SelectItem
                            key={category.id}
                            value={category.id.toString()}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormDescription>
                    Pilih Kategori/Akun Untuk Transaksi Ini
                  </FormDescription>
                  {formErrors.idCategory && (
                    <FormMessage>{formErrors.idCategory}</FormMessage>
                  )}
                </FormItem>
              )}
            />
            <Button type="submit">Submit</Button>
          </form>
        </Form>
      </TabsContent>
      <TabsContent value="see">
        <div className="overflow-x-auto rounded-md border">
          <Table className="capitalize dark:text-dark-title">
            <TableHeader>
              <TableRow>
                <TableHead>NO</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Nilai Transaksi</TableHead>
                <TableHead>Tipe Transaksi</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions?.length ? (
                transactions.map((transaction: Transaction, i: number) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      {formatter.format(transaction.transactionValue)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          transaction.transactionType.toLowerCase() === "debit"
                            ? "font-medium text-blue-600 dark:text-blue-400"
                            : "font-medium text-red-600 dark:text-red-400"
                        }
                      >
                        {transaction.transactionType}
                      </span>
                    </TableCell>
                    <TableCell>{transaction.idCategory?.name}</TableCell>
                    <TableCell>
                      {new Date(transaction.date).toLocaleDateString("id-ID")}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDelete(transaction.id)}
                        disabled={deletingId === transaction.id}
                        aria-label={`Hapus transaksi ${transaction.description}`}
                      >
                        {deletingId === transaction.id ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Trash2Icon />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-gray-500 dark:text-gray-400"
                  >
                    Belum ada transaksi yang dicatat.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default TransactionPage;
