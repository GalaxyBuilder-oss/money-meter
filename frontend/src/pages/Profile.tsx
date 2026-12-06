import { useAppContext } from "@/components";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Navigate } from "react-router-dom";

const ProfileSkeleton = () => (
  <Card className="w-full max-w-2xl">
    <CardHeader>
      <CardTitle>Profile</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-6 w-2/3" />
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
      </div>
    </CardContent>
  </Card>
);

const Profile = () => {
  const { user, isUserLoading } = useAppContext();

  if (isUserLoading) return <ProfileSkeleton />;

  if (!user) return <Navigate to="/" replace />;

  const details = [
    { label: "Nama", value: user.name },
    { label: "Jenis Kelamin", value: user.gender },
    { label: "Email", value: user.emailDomain },
    {
      label: "Tanggal Daftar",
      value: user.joinAt ? new Date(user.joinAt).toDateString() : "-",
    },
    {
      label: "Terakhir Update",
      value: user.lastUpdated
        ? new Date(user.lastUpdated).toDateString()
        : "-",
    },
  ];

  const lastLogins = (user.lastLogin ?? [])
    .map((date) => new Date(date))
    .sort((a, b) => b.getTime() - a.getTime());

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex flex-col gap-1 border-b pb-2 sm:flex-row sm:items-center sm:border-0 sm:pb-0"
          >
            <span className="w-full font-bold sm:w-1/3">{detail.label}:</span>
            <span className="break-all">{detail.value}</span>
          </div>
        ))}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start">
          <span className="w-full font-bold sm:w-1/3">Terakhir Login:</span>
          {lastLogins.length ? (
            <ul className="list-inside list-disc">
              {lastLogins.map((date, index) => (
                <li key={index}>{date.toDateString()}</li>
              ))}
            </ul>
          ) : (
            <span>-</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default Profile;
