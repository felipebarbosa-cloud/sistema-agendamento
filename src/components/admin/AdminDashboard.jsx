import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar as CalendarIconLucide } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserManagementTab from '@/components/admin/UserManagementTab';
import ReservationManagementTab from '@/components/admin/ReservationManagementTab';
import { getUsers, approveUser, rejectUser, USER_STATUS_PENDING, USER_STATUS_APPROVED } from '@/lib/auth';
import { getReservationsByDate, hasReservationsOnDate, getUpcomingReservations, updateReservation, cancelReservation, saveReservation, checkRoomAvailability } from '@/lib/data';

const AdminDashboard = ({ currentUser }) => {
  const [activeAdminTab, setActiveAdminTab] = useState("reservations");
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsersList, setApprovedUsersList] = useState([]);
  
  const [reservationsForSelectedDate, setReservationsForSelectedDate] = useState([]);
  const [upcomingReservationsList, setUpcomingReservationsList] = useState([]);
  const [selectedDateForCalendar, setSelectedDateForCalendar] = useState(new Date());

  const loadUsers = useCallback(() => {
    setPendingUsers(getUsers(USER_STATUS_PENDING));
    setApprovedUsersList(getUsers(USER_STATUS_APPROVED).filter(u => u.role !== 'admin'));
  }, []);

  const loadReservations = useCallback(() => {
    setReservationsForSelectedDate(getReservationsByDate(selectedDateForCalendar));
    setUpcomingReservationsList(getUpcomingReservations(7));
  }, [selectedDateForCalendar]);

  useEffect(() => {
    loadUsers();
    loadReservations();
  }, [loadUsers, loadReservations]);
  
  const handleUserAction = (actionFn, userId, successMsg, errorMsg) => {
    try {
      actionFn(userId);
      // toast({ title: successMsg }); // Toast will be called within the specific tab components
      loadUsers();
    } catch (error) {
      // toast({ title: errorMsg, variant: "destructive" }); // Toast will be called within the specific tab components
      console.error(errorMsg, error);
    }
  };
  
  const onApproveUser = (userId) => handleUserAction(approveUser, userId, "Usuário Aprovado", "Erro ao aprovar usuário");
  const onRejectUser = (userId) => handleUserAction(rejectUser, userId, "Usuário Rejeitado", "Erro ao rejeitar usuário");

  const onDateSelect = (date) => {
    if (date) {
        setSelectedDateForCalendar(date);
        // loadReservations will be called due to selectedDateForCalendar dependency in its useEffect
    }
  };


  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h2 className="text-3xl font-bold tracking-tight">Painel Administrativo</h2>
        <p className="text-muted-foreground">Gerencie reservas e usuários do sistema.</p>
      </motion.div>

      <Tabs value={activeAdminTab} onValueChange={setActiveAdminTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="reservations">
            <CalendarIconLucide className="mr-2 h-4 w-4" />
            Gerenciar Reservas
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="mr-2 h-4 w-4" />
            Gerenciar Usuários
            {pendingUsers.length > 0 && (
              <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                {pendingUsers.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reservations">
          <ReservationManagementTab
            currentUser={currentUser}
            selectedDate={selectedDateForCalendar}
            onDateSelect={onDateSelect}
            reservationsForDate={reservationsForSelectedDate}
            upcomingReservations={upcomingReservationsList}
            onReservationUpdate={loadReservations} 
            onReservationCancel={loadReservations}
            onReservationCreate={loadReservations}
            checkRoomAvailability={checkRoomAvailability}
            saveReservation={saveReservation}
            updateReservation={updateReservation}
            cancelReservation={cancelReservation}
            getReservationsByDate={getReservationsByDate}
            hasReservationsOnDate={hasReservationsOnDate}
          />
        </TabsContent>

        <TabsContent value="users">
          <UserManagementTab
            pendingUsers={pendingUsers}
            approvedUsers={approvedUsersList}
            onApproveUser={onApproveUser}
            onRejectUser={onRejectUser}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;