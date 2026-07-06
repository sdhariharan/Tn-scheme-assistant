import { useEffect, useState } from "react";
import supabase from "./supabaseClient";
import LoginForm from "./components/LoginForm";
import PortalLayout from "./components/PortalLayout";
import "./App.css";

function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!session) {
    return <LoginForm />;
  }

  return <PortalLayout session={session} />;
}

export default App;