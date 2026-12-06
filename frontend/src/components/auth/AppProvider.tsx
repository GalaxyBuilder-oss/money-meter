import { apiAuth, apiCategory, apiTransaction } from "@/api";
import { Category, Transaction, User } from "@/types";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";
import { NavigateFunction, useNavigate } from "react-router-dom";

export interface AppContextType {
  hashEmail: string | null;
  user: User | undefined;
  isUserLoading: boolean;
  handleLogin: (value: string) => void;
  handleLogout: () => void;
  formatter: Intl.NumberFormat;
  userData: () => Promise<void>;
  categories?: Category[];
  fetchCategories: () => void;
  transactions?: Transaction[];
  fetchTransactions: () => void;
  navigate: NavigateFunction;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | undefined>(undefined);
  const [isUserLoading, setIsUserLoading] = useState<boolean>(true);
  const [categories, setCategories] = useState<Category[] | undefined>(
    undefined
  );
  const [transactions, setTransactions] = useState<Transaction[] | undefined>(
    undefined
  );
  const hashEmail = Cookies.get("email") ?? null;
  const navigate = useNavigate();

  const handleLogin = (token: string) => {
    const decodedUser = jwtDecode(token);
    const expireDate: Date = new Date();
    expireDate.setDate(expireDate.getDate() + 1);
    Cookies.set("email", decodedUser.sub as string, { expires: expireDate });
    Cookies.set("token", token, { expires: expireDate });
    navigate(0);
  };

  const handleLogout = () => {
    // alert("Berhasil logout");
    Cookies.remove("email");
    Cookies.remove("token");
    setUser(undefined);
  };

  const userData = useCallback(async () => {
    const email = Cookies.get("email");
    if (!email) {
      setUser(undefined);
      setIsUserLoading(false);
      return;
    }
    try {
      const res = await apiAuth.get(email);
      setUser(res.data.data as User);
    } catch {
      setUser(undefined);
    } finally {
      setIsUserLoading(false);
    }
  }, []);

  useEffect(() => {
    userData();
  }, [userData]);

  const formatter = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const fetchCategories = useCallback(async () => {
    await apiCategory.getByEmail(Cookies.get("email") as string).then((res) => {
      setCategories(res.data.data);
    });
  }, [setCategories]);

  const fetchTransactions = useCallback(async () => {
    await apiTransaction
      .getByEmail(Cookies.get("email") as string)
      .then((res) => {
        setTransactions(res.data.data);
      });
  }, [setTransactions]);

  return (
    <AppContext.Provider
      value={{
        hashEmail,
        handleLogin,
        handleLogout,
        user,
        isUserLoading,
        formatter,
        userData,
        categories,
        fetchCategories,
        transactions,
        fetchTransactions,
        navigate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;
