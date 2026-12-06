import { apiAuth, apiCategory, apiTransaction } from "@/api";
import { Category, Transaction, User } from "@/types";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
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
  fetchCategories: (force?: boolean) => Promise<void>;
  transactions?: Transaction[];
  fetchTransactions: (force?: boolean) => Promise<void>;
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
  const userRequest = useRef<Promise<void> | null>(null);
  const categoriesRef = useRef<Category[] | undefined>(undefined);
  const categoriesRequest = useRef<Promise<void> | null>(null);
  const transactionsRef = useRef<Transaction[] | undefined>(undefined);
  const transactionsRequest = useRef<Promise<void> | null>(null);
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
    categoriesRef.current = undefined;
    transactionsRef.current = undefined;
  };

  const userData = useCallback(async () => {
    // Dedupe: StrictMode menjalankan effect dua kali di dev, cukup satu request
    if (userRequest.current) return userRequest.current;

    const request = (async () => {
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
    })().finally(() => {
      userRequest.current = null;
    });

    userRequest.current = request;
    return request;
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

  const fetchCategories = useCallback(async (force = false) => {
    const email = Cookies.get("email");
    if (!email) return;
    if (!force && categoriesRef.current) {
      setCategories(categoriesRef.current);
      return;
    }
    if (categoriesRequest.current) return categoriesRequest.current;

    const request = apiCategory
      .getByEmail(email)
      .then((res) => {
        categoriesRef.current = res.data.data;
        setCategories(res.data.data);
      })
      .finally(() => {
        categoriesRequest.current = null;
      });

    categoriesRequest.current = request;
    return request;
  }, []);

  const fetchTransactions = useCallback(async (force = false) => {
    const email = Cookies.get("email");
    if (!email) return;
    if (!force && transactionsRef.current) {
      setTransactions(transactionsRef.current);
      return;
    }
    if (transactionsRequest.current) return transactionsRequest.current;

    const request = apiTransaction
      .getByEmail(email)
      .then((res) => {
        transactionsRef.current = res.data.data;
        setTransactions(res.data.data);
      })
      .finally(() => {
        transactionsRequest.current = null;
      });

    transactionsRequest.current = request;
    return request;
  }, []);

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
