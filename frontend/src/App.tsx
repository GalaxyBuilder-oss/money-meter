import {
  AppProvider,
  Footer,
  Header,
  ModeToggle,
  ThemeProvider,
} from "@/components";
import { Outlet } from "react-router-dom";

const App = () => {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <AppProvider>
        <div className="flex min-h-screen flex-col bg-light-bg dark:bg-dark-bg dark:text-dark-text">
          <Header />
          <main className="flex w-full flex-1 flex-col items-center gap-4 p-4">
            <Outlet />
          </main>
          <ModeToggle />
          <Footer />
        </div>
      </AppProvider>
    </ThemeProvider>
  );
};

export default App;
