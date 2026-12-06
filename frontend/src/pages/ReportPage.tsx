import { useAppContext } from "@/components";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";

const ReportPage = () => {
  const {
    user,
    isUserLoading,
    transactions,
    fetchTransactions,
    categories,
    fetchCategories,
    formatter,
  } = useAppContext();
  const [category, setCategory] = useState<string>("");
  const [transactionType, setTransactionType] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, [fetchTransactions, fetchCategories]);

  const filteredTransactions = useMemo(() => {
    let result = transactions ?? [];

    if (category) {
      result = result.filter(
        (transaction) => transaction.idCategory?.name === category
      );
    }

    if (transactionType) {
      result = result.filter(
        (transaction) =>
          transaction.transactionType.toLowerCase() ===
          transactionType.toLowerCase()
      );
    }

    if (startDate) {
      result = result.filter(
        (transaction) => new Date(transaction.date) >= new Date(startDate)
      );
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      result = result.filter(
        (transaction) => new Date(transaction.date) <= end
      );
    }

    if (search) {
      result = result.filter((transaction) =>
        transaction.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    return result;
  }, [transactions, category, transactionType, startDate, endDate, search]);

  const totals = useMemo(
    () =>
      filteredTransactions.reduce(
        (acc, transaction) => {
          if (transaction.transactionType.toLowerCase() === "debit") {
            acc.debit += transaction.transactionValue;
          } else {
            acc.credit += transaction.transactionValue;
          }
          return acc;
        },
        { debit: 0, credit: 0 }
      ),
    [filteredTransactions]
  );

  const resetFilters = () => {
    setCategory("");
    setTransactionType("");
    setStartDate("");
    setEndDate("");
    setSearch("");
  };

  const handleExport = () => {
    const pdf = new jsPDF({
      orientation: "landscape",
    });
    pdf.text("Laporan Transaksi", 14, 10);
    autoTable(pdf, {
      html: "#report-table",
      theme: "striped",
      styles: { fontSize: 9 },
      margin: { top: 15 },
    });

    const date = Date().split(" ");
    const dateStr = `${date[0]}_${date[1]}_${date[2]}_${date[3]}`;
    pdf.save(`Laporan Transaksi_${dateStr}.pdf`);
  };

  if (isUserLoading) {
    return <Skeleton className="h-[60vh] w-full max-w-6xl rounded-lg" />;
  }

  if (!user) return <Navigate to="/" replace />;

  return (
    <Card className="w-full max-w-6xl">
      <CardHeader>
        <CardTitle>Laporan Transaksi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-4">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Kategori" />
            </SelectTrigger>
            <SelectContent>
              {categories?.map((category) => (
                <SelectItem key={category.id} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={transactionType} onValueChange={setTransactionType}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Tipe Transaksi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="debit">Debit</SelectItem>
              <SelectItem value="credit">Kredit</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="date"
            aria-label="Tanggal mulai"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-[160px]"
          />
          <Input
            type="date"
            aria-label="Tanggal akhir"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-[160px]"
          />

          <Input
            placeholder="Cari deskripsi"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-[160px]"
          />

          <Button variant="outline" onClick={resetFilters}>
            Reset
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <span className="text-gray-500 dark:text-gray-400">
            {filteredTransactions.length} transaksi
          </span>
          <span className="font-medium text-blue-600 dark:text-blue-400">
            Debit: {formatter.format(totals.debit)}
          </span>
          <span className="font-medium text-red-600 dark:text-red-400">
            Kredit: {formatter.format(totals.credit)}
          </span>
        </div>

        <div className="overflow-x-auto rounded-md border">
          <Table id="report-table" className="capitalize">
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead className="text-right">Nilai Transaksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length ? (
                filteredTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="whitespace-nowrap">
                      {new Date(transaction.date).toLocaleDateString("id-ID")}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {transaction.description}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {transaction.idCategory?.name}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {transaction.transactionType}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right">
                      {formatter.format(transaction.transactionValue)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-gray-500 dark:text-gray-400"
                  >
                    Tidak ada transaksi yang cocok dengan filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <Button
          onClick={handleExport}
          className="mt-4"
          disabled={filteredTransactions.length === 0}
        >
          Export Data
        </Button>
      </CardContent>
    </Card>
  );
};

export default ReportPage;
