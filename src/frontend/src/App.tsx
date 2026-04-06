import { Toaster } from "@/components/ui/sonner";
import { Layout, type Page } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { EcoTips } from "./pages/EcoTips";
import { Goals } from "./pages/Goals";
import { History } from "./pages/History";
import { LogActivity } from "./pages/LogActivity";

export default function App() {
  return (
    <>
      <Layout>
        {(page: Page, setPage: (p: Page) => void) => {
          switch (page) {
            case "dashboard":
              return <Dashboard onNavigate={setPage} />;
            case "log":
              return <LogActivity />;
            case "history":
              return <History />;
            case "tips":
              return <EcoTips />;
            case "goals":
              return <Goals />;
            default:
              return <Dashboard onNavigate={setPage} />;
          }
        }}
      </Layout>
      <Toaster />
    </>
  );
}
