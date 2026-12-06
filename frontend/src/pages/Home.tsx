import { useAppContext } from "@/components";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Label,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

interface ChartData {
  date: string;
  debit: number;
  credit: number;
}

const chartConfig = {
  debit: {
    label: "Debit",
    color: "#0000ff",
  },
  credit: {
    label: "Kredit",
    color: "#ff0000",
  },
} satisfies ChartConfig;

const chartConfigPie = {
  total: {
    label: "Total",
  },
  debit: {
    label: "Debit",
    color: "#0000ff",
  },
  credit: {
    label: "Kredit",
    color: "#ff0000",
  },
} satisfies ChartConfig;

const toDateKey = (value: string) => {
  const date = new Date(value);
  return isNaN(date.getTime()) ? value.slice(0, 10) : date.toISOString().slice(0, 10);
};

const formatShortDate = (value: string) => {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
};

const compactFormatter = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const formatCompact = (value: number) => compactFormatter.format(value);

const Home = () => {
  const {
    user,
    isUserLoading,
    transactions,
    fetchTransactions,
    formatter,
  } = useAppContext();
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<string>("90d");

  useEffect(() => {
    const loadData = async () => {
      await fetchTransactions();
      setIsLoading(false);
    };
    loadData();
  }, [fetchTransactions]);

  const chartData = useMemo(() => {
    return [...(transactions ?? [])]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((transaction) => {
        const isDebit =
          transaction.transactionType.toLowerCase() === "debit";
        return {
          date: toDateKey(transaction.date),
          debit: isDebit ? transaction.transactionValue : 0,
          credit: isDebit ? 0 : transaction.transactionValue,
        };
      })
      .reduce((acc, curr) => {
        const existingEntry = acc.find((entry) => entry.date === curr.date);

        if (existingEntry) {
          existingEntry.debit += curr.debit;
          existingEntry.credit += curr.credit;
        } else {
          acc.push(curr);
        }

        return acc;
      }, [] as ChartData[]);
  }, [transactions]);

  const filteredData = useMemo(() => {
    const daysToSubtract =
      timeRange === "30d" ? 30 : timeRange === "7d" ? 7 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysToSubtract);
    startDate.setHours(0, 0, 0, 0);
    return chartData.filter((item) => new Date(item.date) >= startDate);
  }, [chartData, timeRange]);

  const debitTransactions = (transactions ?? []).filter(
    (transaction) => transaction.transactionType.toLowerCase() === "debit"
  );
  const creditTransactions = (transactions ?? []).filter(
    (transaction) => transaction.transactionType.toLowerCase() === "credit"
  );

  // Hanya titik yang punya nilai, agar garis tidak jatuh ke nol
  const debitData = filteredData.filter((item) => item.debit > 0);
  const creditData = filteredData.filter((item) => item.credit > 0);

  const chartDataTotal = [
    {
      type: "debit",
      total: debitTransactions.length,
      fill: "var(--color-debit)",
    },
    {
      type: "credit",
      total: creditTransactions.length,
      fill: "var(--color-credit)",
    },
  ];
  const chartDataSum = [
    {
      type: "debit",
      total: debitTransactions.reduce((a, b) => a + b.transactionValue, 0),
      fill: "var(--color-debit)",
    },
    {
      type: "credit",
      total: creditTransactions.reduce((a, b) => a + b.transactionValue, 0),
      fill: "var(--color-credit)",
    },
  ];

  const totalTransactions = chartDataTotal.reduce(
    (acc, curr) => acc + curr.total,
    0
  );
  const sumTransactions = chartDataSum.reduce(
    (acc, curr) => acc + curr.total,
    0
  );

  if (isUserLoading) {
    return <Skeleton className="h-[60vh] w-full max-w-6xl rounded-lg" />;
  }

  if (!user) return <Navigate to="/" replace />;

  return (
    <div className="flex w-full max-w-6xl flex-col gap-4">
      <Card>
        <CardHeader className="flex flex-col items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
          <div className="grid flex-1 gap-1 text-center sm:text-left">
            <CardTitle>Dashboard</CardTitle>
            <CardDescription>
              Menampilkan Total Transaksi Kredit Dan Debit Dalam 3 Bulan
              Terakhir
            </CardDescription>
          </div>
          {isLoading ? (
            <Skeleton className="h-8 w-[160px] rounded-lg" />
          ) : (
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger
                className="w-[160px] rounded-lg sm:ml-auto"
                aria-label="Pilih rentang waktu"
              >
                <SelectValue placeholder="Last 3 months" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="90d" className="rounded-lg">
                  Last 3 months
                </SelectItem>
                <SelectItem value="30d" className="rounded-lg">
                  Last 30 days
                </SelectItem>
                <SelectItem value="7d" className="rounded-lg">
                  Last 7 days
                </SelectItem>
              </SelectContent>
            </Select>
          )}
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          {isLoading ? (
            <Skeleton className="aspect-auto h-[250px] w-full rounded-lg" />
          ) : filteredData.length === 0 ? (
            <div className="flex h-[250px] items-center justify-center text-sm text-gray-500 dark:text-gray-400">
              Belum ada transaksi pada rentang waktu ini.
            </div>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[250px] w-full"
            >
              <AreaChart data={filteredData}>
                <defs>
                  <linearGradient id="fillDebit" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-debit)"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-debit)"
                      stopOpacity={0.1}
                    />
                  </linearGradient>
                  <linearGradient id="fillCredit" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-credit)"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-credit)"
                      stopOpacity={0.1}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  tickFormatter={formatShortDate}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  width={56}
                  tickFormatter={formatCompact}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) =>
                        formatShortDate(value as string)
                      }
                      formatter={(value) =>
                        formatter.format(Number(value))
                      }
                      indicator="dot"
                    />
                  }
                />
                <Area
                  dataKey="debit"
                  type="natural"
                  fill="url(#fillDebit)"
                  stroke="var(--color-debit)"
                />
                <Area
                  dataKey="credit"
                  type="natural"
                  fill="url(#fillCredit)"
                  stroke="var(--color-credit)"
                />
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
      <ResizablePanelGroup direction="horizontal" className="w-full">
        <ResizablePanel>
          <Card className="flex h-full flex-col">
            <CardHeader className="items-center pb-0">
              <CardTitle>Jumlah Transaksi</CardTitle>
              <CardDescription>Banyaknya transaksi yang tercatat</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-4">
              {isLoading ? (
                <Skeleton className="aspect-auto h-[250px] w-full rounded-lg" />
              ) : (
                <ChartContainer
                  config={chartConfigPie}
                  className="mx-auto h-[250px] w-full max-w-[250px]"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={chartDataTotal}
                      dataKey="total"
                      nameKey="type"
                      innerRadius={60}
                      strokeWidth={5}
                    >
                      <Label
                        content={({ viewBox }) => {
                          if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                            return (
                              <text
                                x={viewBox.cx}
                                y={viewBox.cy}
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                <tspan
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  className="fill-foreground text-3xl font-bold"
                                >
                                  {totalTransactions}
                                </tspan>
                                <tspan
                                  x={viewBox.cx}
                                  y={(viewBox.cy || 0) + 24}
                                  className="fill-muted-foreground"
                                >
                                  Transaksi
                                </tspan>
                              </text>
                            );
                          }
                        }}
                      />
                    </Pie>
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
            <CardFooter className="flex-col gap-2 text-sm">
              <div className="leading-none text-muted-foreground">
                Menampilkan Total Transaksi Yang Telah Di Catat
              </div>
            </CardFooter>
          </Card>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>
          <Card className="flex h-full flex-col">
            <CardHeader className="items-center pb-0">
              <CardTitle>Total Nilai</CardTitle>
              <CardDescription>Akumulasi nilai transaksi</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-4">
              {isLoading ? (
                <Skeleton className="aspect-auto h-[250px] w-full rounded-lg" />
              ) : (
                <ChartContainer
                  config={chartConfigPie}
                  className="mx-auto h-[250px] w-full max-w-[250px]"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={chartDataSum}
                      dataKey="total"
                      nameKey="type"
                      innerRadius={70}
                      strokeWidth={5}
                    >
                      <Label
                        content={({ viewBox }) => {
                          if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                            return (
                              <text
                                x={viewBox.cx}
                                y={viewBox.cy}
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                <tspan
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  className="fill-foreground text-sm font-bold"
                                >
                                  {formatter.format(sumTransactions)}
                                </tspan>
                                <tspan
                                  x={viewBox.cx}
                                  y={(viewBox.cy || 0) + 24}
                                  className="fill-muted-foreground"
                                >
                                  {"Total Nilai"}
                                </tspan>
                              </text>
                            );
                          }
                        }}
                      />
                    </Pie>
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
            <CardFooter className="flex-col gap-2 text-sm">
              <div className="leading-none text-muted-foreground">
                Menampilkan Jumlah Transaksi Yang Telah Di Catat
              </div>
            </CardFooter>
          </Card>
        </ResizablePanel>
      </ResizablePanelGroup>
      <ResizablePanelGroup direction="horizontal" className="w-full">
        <ResizablePanel>
          <Card className="h-full">
            <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
              <div className="grid flex-1 gap-1 text-center sm:text-left">
                <CardTitle>Kredit</CardTitle>
                <CardDescription>
                  Menampilkan Total Transaksi Kredit
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {isLoading ? (
                <Skeleton className="aspect-auto h-[250px] w-full rounded-lg" />
              ) : (
                <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
                  <LineChart
                    accessibilityLayer
                    data={creditData}
                    margin={{
                      left: 12,
                      right: 12,
                    }}
                  >
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      minTickGap={24}
                      tickFormatter={formatShortDate}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={56}
                      tickFormatter={formatCompact}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          labelFormatter={(value) =>
                            formatShortDate(value as string)
                          }
                          formatter={(value) =>
                            formatter.format(Number(value))
                          }
                        />
                      }
                    />
                    <Line
                      dataKey="credit"
                      type="linear"
                      stroke="var(--color-credit)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>
          <Card className="h-full">
            <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
              <div className="grid flex-1 gap-1 text-center sm:text-left">
                <CardTitle>Debit</CardTitle>
                <CardDescription>
                  Menampilkan Total Transaksi Debit
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {isLoading ? (
                <Skeleton className="aspect-auto h-[250px] w-full rounded-lg" />
              ) : (
                <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
                  <LineChart
                    accessibilityLayer
                    data={debitData}
                    margin={{
                      left: 12,
                      right: 12,
                    }}
                  >
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      minTickGap={24}
                      tickFormatter={formatShortDate}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      width={56}
                      tickFormatter={formatCompact}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          labelFormatter={(value) =>
                            formatShortDate(value as string)
                          }
                          formatter={(value) =>
                            formatter.format(Number(value))
                          }
                        />
                      }
                    />
                    <Line
                      dataKey="debit"
                      type="linear"
                      stroke="var(--color-debit)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

export default Home;
