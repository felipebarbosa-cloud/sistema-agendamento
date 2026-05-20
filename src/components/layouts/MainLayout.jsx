import React, { useState } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import RoomCard from "@/components/RoomCard";
import RoomFilter from "@/components/RoomFilter";
import ReservationForm from "@/components/ReservationForm";
import ReservationList from "@/components/ReservationList";
import AdminDashboard from "@/components/admin/AdminDashboard.jsx";
import { Toaster } from "@/components/ui/toaster";
import { supabase } from "@/lib/supabase";

const MainLayout = ({ currentUser, activeTab, setActiveTab, onLogout }) => {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [isReservationFormOpen, setIsReservationFormOpen] = useState(false);
  const [filteredRooms, setFilteredRooms] = useState(rooms);
  const [filters, setFilters] = useState({
    type: "",
    capacity: "",
    search: ""
  });

  React.useEffect(() => {

  async function carregarSalas() {

    const { data, error } = await supabase
      .from("rooms")
      .select("*");

    if (!error && data) {
      setRooms(data);
      setFilteredRooms(data);
    }

  }

  carregarSalas();

}, []);

  React.useEffect(() => {
    let result = [...rooms];
    if (filters.type) {
      result = result.filter(room => room.type === filters.type);
    }
    if (filters.capacity) {
      result = result.filter(room => room.capacity >= parseInt(filters.capacity));
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        room => 
          (room.name || room.nome).toLowerCase().includes(searchLower) || 
          (room.location || "").toLowerCase().includes(searchLower)
      );
    }
    setFilteredRooms(result);
  }, [filters]);

  const handleRoomSelect = (room) => {
    setSelectedRoom(room);
    setIsReservationFormOpen(true);
  };

  const handleCloseReservationForm = () => {
    setIsReservationFormOpen(false);
    setSelectedRoom(null);
  };

  const resetFilters = () => {
    setFilters({
      type: "",
      capacity: "",
      search: ""
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const renderContent = () => {
    switch(activeTab) {
      case "rooms":
        if (currentUser.tipo === 'admin') {
            setActiveTab("admin");
            return null;
        }
        return (
          <motion.div
            key="rooms"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <RoomFilter 
              filters={filters} 
              setFilters={setFilters} 
              onReset={resetFilters} 
            />
            {filteredRooms.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-medium text-gray-700 mb-2">Nenhuma sala encontrada</h3>
                <p className="text-muted-foreground">
                  Tente ajustar seus filtros para ver mais resultados.
                </p>
              </div>
            ) : (
              <motion.div 
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {filteredRooms.map((room) => (
                  <motion.div key={room.id} variants={itemVariants}>
                    <RoomCard room={room} onClick={handleRoomSelect} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        );
      case "reservations":
        if (currentUser.tipo === 'admin') {
            setActiveTab("admin");
            return null;
        }
        return (
          <motion.div
            key="reservations"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <ReservationList currentUser={currentUser} />
          </motion.div>
        );
      case "admin":
        if (currentUser.tipo === "admin") {
          return (
            <motion.div
              key="admin"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <AdminDashboard currentUser={currentUser} />
            </motion.div>
          );
        }
        setActiveTab("rooms"); 
        return null; 
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          isAdmin={currentUser.tipo === "admin"} 
          onLogout={onLogout}
          currentUser={currentUser}
        />
        <main className="pb-12">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </main>
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <span>Sistema de Reserva de Salas © {new Date().getFullYear()}</span>
        </footer>
      </div>
      {selectedRoom && isReservationFormOpen && currentUser.tipo !== 'admin' && (
        <ReservationForm 
          room={selectedRoom} 
          isOpen={isReservationFormOpen} 
          onClose={handleCloseReservationForm} 
          currentUser={currentUser}
        />
      )}
      <Toaster />
    </div>
  );
};

export default MainLayout;