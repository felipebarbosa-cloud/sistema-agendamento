import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import { Toaster } from "@/components/ui/toaster";
import LoginPage from "@/components/auth/LoginPage.jsx";
import SignUpPage from "@/components/auth/SignUpPage.jsx";
import AuthLayout from "@/components/layouts/AuthLayout";
import MainLayout from "@/components/layouts/MainLayout";
import LoadingSpinner from "@/components/LoadingSpinner";
import { supabase } from "@/lib/supabase";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [activeTab, setActiveTab] = useState("rooms");

  useEffect(() => {

  async function verificarSessao() {

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();

      setCurrentUser(profile);

      if (profile?.tipo === "admin") {
        setActiveTab("admin");
      } else {
        setActiveTab("rooms");
      }

    }

    setAuthChecked(true);
  }

  verificarSessao();

}, []);

  const handleLogin = async (user) => {

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  setCurrentUser(profile);

  if (profile?.tipo === "admin") {
    setActiveTab("admin");
  } else {
    setActiveTab("rooms");
  }

  setShowSignUp(false);
};

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setShowSignUp(false);
    setActiveTab("rooms");
  };

  const handleSignUpSuccess = () => {
    setShowSignUp(false);
  };

  if (!authChecked) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    return (
      <AuthLayout>
        <AnimatePresence mode="wait">
          {showSignUp ? (
            <motion.div
              key="signup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex justify-center"
            >
              <SignUpPage onSignUpSuccess={handleSignUpSuccess} onBackToLogin={() => setShowSignUp(false)} />
            </motion.div>
          ) : (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex justify-center"
            >
              <LoginPage onLogin={handleLogin} onShowSignUp={() => setShowSignUp(true)} />
            </motion.div>
          )}
        </AnimatePresence>
        <Toaster />
      </AuthLayout>
    );
  }

  return (
    <MainLayout
      currentUser={currentUser}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onLogout={handleLogout}
    />
  );
}

export default App;