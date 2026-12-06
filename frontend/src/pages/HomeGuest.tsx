import { useAppContext } from "@/components";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { Navigate } from "react-router-dom";

const features = [
  "Manajemen transaksi debit dan kredit",
  "Pelaporan keuangan yang lengkap dan akurat",
  "Analisis data yang mendalam dengan berbagai macam grafik",
];

const HomeGuest = () => {
  const { user } = useAppContext();

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <Card className="my-8 w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Selamat Datang di Aplikasi Kami!</CardTitle>
        <CardDescription>
          Aplikasi ini membantu Anda untuk mengelola transaksi debit dan kredit
          dengan mudah dan efisien.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-lg">Beberapa fitur utama yang tersedia:</p>
        <ul className="mt-4 space-y-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default HomeGuest;
