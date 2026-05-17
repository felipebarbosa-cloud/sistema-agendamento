import React, { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar, Clock, MapPin, User, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { getUserReservations, cancelReservation, getRoomById, getTimeSlotById } from "@/lib/data";

const ReservationList = ({ currentUser }) => {
  const { toast } = useToast();
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reservationToDelete, setReservationToDelete] = useState(null);

  useEffect(() => {
    if (currentUser) {
      loadReservations();
    }
  }, [currentUser]);

  const loadReservations = () => {
    setIsLoading(true);
    try {
      // Pass current user's ID and role to filter reservations
      // For admin, it will fetch all. For regular user, only their own.
      const userReservations = getUserReservations(currentUser.id, currentUser.role);
      
      const sortedReservations = userReservations.sort((a, b) => 
        new Date(b.date) - new Date(a.date) || 
        (getTimeSlotById(a.timeSlotId)?.start || "").localeCompare(getTimeSlotById(b.timeSlotId)?.start || "")
      );
      
      setReservations(sortedReservations);
    } catch (error) {
      console.error("Erro ao carregar reservas:", error);
      toast({
        title: "Erro ao carregar reservas",
        description: "Não foi possível carregar suas reservas. Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = (reservation) => {
    setReservationToDelete(reservation);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (reservationToDelete) {
      try {
        const success = cancelReservation(reservationToDelete.id);
        if (success) {
            setReservations(prevReservations => prevReservations.filter(r => r.id !== reservationToDelete.id));
            toast({
            title: "Reserva cancelada",
            description: "Sua reserva foi cancelada com sucesso."
            });
        } else {
            toast({
            title: "Erro ao cancelar",
            description: "Não foi possível encontrar a reserva para cancelar.",
            variant: "destructive"
            });
        }
      } catch (error) {
        toast({
          title: "Erro ao cancelar",
          description: "Não foi possível cancelar a reserva. Tente novamente.",
          variant: "destructive"
        });
      }
      setDeleteDialogOpen(false);
      setReservationToDelete(null);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Minhas Reservas</h2>
        
        {reservations.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">Você ainda não possui reservas.</p>
            </CardContent>
          </Card>
        ) : (
          <motion.div 
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {reservations.map((reservation) => {
              const room = getRoomById(reservation.roomId);
              const timeSlot = getTimeSlotById(reservation.timeSlotId);
              
              return (
                <motion.div key={reservation.id} variants={item}>
                  <Card className="h-full flex flex-col shadow-md hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg text-primary">{room?.name || "Sala não encontrada"}</CardTitle>
                          <CardDescription className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> 
                            {room?.location || "Localização não disponível"}
                          </CardDescription>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                          onClick={() => handleDeleteClick(reservation)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="pb-4 flex-grow">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span>
                            {format(parseISO(reservation.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-primary" />
                          <span>
                            {timeSlot ? `${timeSlot.start} - ${timeSlot.end}` : "Horário não disponível"}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm">
                          <User className="h-4 w-4 text-primary" />
                          <span>{reservation.requester?.name || "Nome não disponível"}</span>
                        </div>
                        
                        <div className="mt-2 pt-2 border-t">
                          <p className="text-sm font-medium">Finalidade:</p>
                          <p className="text-sm text-muted-foreground">{reservation.purpose}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
      
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar Reserva</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja cancelar esta reserva? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Não, manter reserva
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Sim, cancelar reserva
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReservationList;