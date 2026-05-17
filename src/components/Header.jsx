import React from "react";
import { motion } from "framer-motion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ClipboardList, UserCog, LogOut } from "lucide-react";

const Header = ({ activeTab, setActiveTab, isAdmin, onLogout, currentUser }) => {
  const availableTabs = [];
  if (isAdmin) {
    availableTabs.push({ value: "admin", label: "Admin", icon: UserCog });
  } else {
    availableTabs.push({ value: "rooms", label: "Salas", icon: LayoutGrid });
    availableTabs.push({ value: "reservations", label: "Minhas Reservas", icon: ClipboardList });
  }


  return (
    <header className="w-full">
      <div className="gradient-bg text-white py-6 px-4 md:px-6 lg:px-8 mb-6 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-2xl md:text-3xl font-bold">Reserva de salas INDC - UFRJ</h1>
            {currentUser && <p className="text-sm text-white/80">Bem-vindo(a), {currentUser.name}</p>}
          </motion.div>
          {currentUser && (
             <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Button variant="ghost" onClick={onLogout} className="text-white hover:bg-white/10 hover:text-white">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </Button>
            </motion.div>
          )}
        </div>
        
        {currentUser && (
          <motion.div 
            className="mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className={`grid w-full max-w-lg ${isAdmin ? 'grid-cols-1' : 'grid-cols-2'} bg-white/20`}>
                {availableTabs.map(tab => (
                  <TabsTrigger key={tab.value} value={tab.value} className="data-[state=active]:bg-white data-[state=active]:text-primary">
                    <tab.icon className="h-4 w-4 mr-2" />
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </motion.div>
        )}
      </div>
    </header>
  );
};

export default Header;