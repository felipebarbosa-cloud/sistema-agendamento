import React, { useState, useEffect } from 'react';
import { format, parseISO, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIconLucide, Edit, Trash2, Clock, Info, CalendarPlus, Users } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { rooms, timeSlots, getRoomById, getTimeSlotById } from '@/lib/data';
import ReservationForm from '@/components/ReservationForm';

const ReservationManagementTab = ({
  currentUser,
  selectedDate,
  onDateSelect,
  reservationsForDate,
  upcomingReservations,
  onReservationUpdate,
  onReservationCancel,
  onReservationCreate,
  checkRoomAvailability,
  saveReservation,
  updateReservation,
  cancelReservation,
  hasReservationsOnDate
}) => {
  const { toast } = useToast();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [currentReservationForModal, setCurrentReservationForModal] = useState(null);
  const [selectedRoomForCreationModal, setSelectedRoomForCreationModal] = useState(null);

  const [editFormData, setEditFormData] = useState({
    roomId: '',
    timeSlotId: '',
    purpose: '',
    name: '',
    email: '',
    department: '',
  });

  useEffect(() => {
     if (currentReservationForModal && isEditModalOpen) {
        setEditFormData({
            roomId: currentReservationForModal.roomId.toString(),
            timeSlotId: currentReservationForModal.timeSlotId.toString(),
            purpose: currentReservationForModal.purpose,
            name: currentReservationForModal.requester.name,
            email: currentReservationForModal.requester.email,
            department: currentReservationForModal.requester.department,
        });
     }
  }, [currentReservationForModal, isEditModalOpen]);


  const openEditModal = (reservation) => {
    setCurrentReservationForModal(reservation);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (reservation) => {
    setCurrentReservationForModal(reservation);
    setIsDeleteModalOpen(true);
  };
  
  const openCreateModal = (room = null) => {
    setSelectedRoomForCreationModal(room);
    setIsCreateModalOpen(true);
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleEditFormSelectChange = (name, value) => {
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateAction = () => {
    if (!currentReservationForModal) return;

    const originalDate = new Date(currentReservationForModal.date);
    const newRoomId = parseInt(editFormData.roomId);
    const newTimeSlotId = parseInt(editFormData.timeSlotId);

    if (newRoomId !== currentReservationForModal.roomId || newTimeSlotId !== currentReservationForModal.timeSlotId) {
        if (!checkRoomAvailability(newRoomId, originalDate, newTimeSlotId)) {
            toast({
                title: "Horário Indisponível",
                description: "A sala selecionada já está reservada para este horário na data original.",
                variant: "destructive",
            });
            return;
        }
    }
    
    const updatedData = {
      roomId: newRoomId,
      timeSlotId: newTimeSlotId,
      purpose: editFormData.purpose,
      requester: {
        name: editFormData.name,
        email: editFormData.email,
        department: editFormData.department,
        userId: currentReservationForModal.requester.userId 
      },
    };

    const success = updateReservation(currentReservationForModal.id, updatedData);
    if (success) {
      toast({ title: "Reserva atualizada", description: "A reserva foi atualizada com sucesso." });
      onReservationUpdate();
      setIsEditModalOpen(false);
      setCurrentReservationForModal(null);
    } else {
      toast({ title: "Erro ao atualizar", description: "Não foi possível atualizar a reserva.", variant: "destructive" });
    }
  };

  const handleDeleteAction = () => {
    if (!currentReservationForModal) return;
    const success = cancelReservation(currentReservationForModal.id);
    if (success) {
      toast({ title: "Reserva cancelada", description: "A reserva foi cancelada com sucesso." });
      onReservationCancel();
      setIsDeleteModalOpen(false);
      setCurrentReservationForModal(null);
    } else {
      toast({ title: "Erro ao cancelar", description: "Não foi possível cancelar a reserva.", variant: "destructive" });
    }
  };
  
  const handleCreateReservationClose = () => {
    setIsCreateModalOpen(false);
    setSelectedRoomForCreationModal(null);
    onReservationCreate(); // Callback to refresh data in parent
  };
  
  const dayFullyBooked = (date) => {
    const reservationsOnDate = reservationsForDate.filter(r => format(parseISO(r.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'));
    const totalPossibleSlots = rooms.length * timeSlots.length;
    return reservationsOnDate.length >= totalPossibleSlots;
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div className="lg:col-span-1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <CalendarIconLucide className="mr-2 h-6 w-6 text-primary" />
                  Calendário
                </div>
                <Button size="sm" onClick={() => openCreateModal()}>
                  <CalendarPlus className="mr-2 h-4 w-4" /> Nova Reserva
                </Button>
              </CardTitle>
              <CardDescription>Selecione uma data para ver ou criar reservas.</CardDescription>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={onDateSelect}
                locale={ptBR}
                className="rounded-md border"
                modifiers={{
                    hasReservations: dateParam => hasReservationsOnDate(dateParam),
                    fullyBooked: dayFullyBooked,
                }}
                modifiersClassNames={{
                    hasReservations: 'bg-blue-100 text-blue-700 rounded-md',
                    fullyBooked: 'bg-red-200 text-red-700 rounded-md line-through',
                    today: 'bg-primary/20 text-primary rounded-md',
                }}
                disabled={(date) => date < startOfDay(new Date(new Date().setDate(new Date().getDate()-1)) ) } 
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="lg:col-span-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <Card className="shadow-lg hover:shadow-xl transition-shadow min-h-full">
            <CardHeader>
              <CardTitle className="flex items-center">
                Reservas para {format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </CardTitle>
              <CardDescription>Lista de todas as salas e horários reservados para o dia selecionado.</CardDescription>
            </CardHeader>
            <CardContent>
              {reservationsForDate.length > 0 ? (
                <ul className="space-y-4">
                  <AnimatePresence>
                  {reservationsForDate.map(res => {
                    const room = getRoomById(res.roomId);
                    const timeSlot = getTimeSlotById(res.timeSlotId);
                    return (
                      <motion.li 
                        key={res.id} 
                        className="p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        layout
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-lg text-primary">{room?.name}</h4>
                            <p className="text-sm text-muted-foreground flex items-center"><Clock size={14} className="mr-1" /> {timeSlot?.start} - {timeSlot?.end}</p>
                            <p className="text-sm text-muted-foreground flex items-center">
                               <Users size={14} className="mr-1" /> {res.requester.name} ({res.requester.department || 'N/A'})
                            </p>
                            <p className="text-sm text-muted-foreground flex items-center"><Info size={14} className="mr-1" /> {res.purpose}</p>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="icon" onClick={() => openEditModal(res)} className="hover:bg-blue-500/10 hover:text-blue-600">
                              <Edit size={16} />
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => openDeleteModal(res)} className="hover:bg-red-500/10 hover:text-red-600">
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                  </AnimatePresence>
                </ul>
              ) : (
                <p className="text-muted-foreground text-center py-8">Nenhuma reserva para esta data.</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div className="mt-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center">
              Reservas da Próxima Semana
            </CardTitle>
            <CardDescription>Visão geral das reservas para os próximos 7 dias.</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingReservations.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sala</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horário</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Solicitante</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Finalidade</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <AnimatePresence>
                    {upcomingReservations.map(res => {
                      const room = getRoomById(res.roomId);
                      const timeSlotInfo = getTimeSlotById(res.timeSlotId);
                      return (
                        <motion.tr 
                            key={res.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            layout
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{format(parseISO(res.date), "dd/MM/yyyy", { locale: ptBR })}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{room?.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{timeSlotInfo?.start} - {timeSlotInfo?.end}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{res.requester.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{res.purpose}</td>
                        </motion.tr>
                      );
                    })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">Nenhuma reserva para a próxima semana.</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Reserva</DialogTitle>
            <DialogDescription>Modifique os detalhes da reserva selecionada.</DialogDescription>
          </DialogHeader>
          {currentReservationForModal && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="edit-room">Sala</Label>
                  <Select
                    value={editFormData.roomId}
                    onValueChange={(value) => handleEditFormSelectChange('roomId', value)}
                  >
                    <SelectTrigger id="edit-room">
                      <SelectValue placeholder="Selecione a sala" />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-timeslot">Horário</Label>
                  <Select
                    value={editFormData.timeSlotId}
                    onValueChange={(value) => handleEditFormSelectChange('timeSlotId', value)}
                  >
                    <SelectTrigger id="edit-timeslot">
                      <SelectValue placeholder="Selecione o horário" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map(ts => <SelectItem key={ts.id} value={ts.id.toString()}>{ts.start} - {ts.end}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-purpose">Finalidade</Label>
                <Input id="edit-purpose" name="purpose" value={editFormData.purpose} onChange={handleEditFormChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-name">Nome do Solicitante</Label>
                <Input id="edit-name" name="name" value={editFormData.name} onChange={handleEditFormChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-email">Email do Solicitante</Label>
                <Input id="edit-email" name="email" type="email" value={editFormData.email} onChange={handleEditFormChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-department">Departamento</Label>
                <Input id="edit-department" name="department" value={editFormData.department} onChange={handleEditFormChange} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdateAction}>Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Cancelamento</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja cancelar esta reserva? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          {currentReservationForModal && (
            <div className="py-4">
              <p><strong>Sala:</strong> {getRoomById(currentReservationForModal.roomId)?.name}</p>
              <p><strong>Data:</strong> {format(parseISO(currentReservationForModal.date), "dd/MM/yyyy", { locale: ptBR })}</p>
              <p><strong>Horário:</strong> {getTimeSlotById(currentReservationForModal.timeSlotId)?.start} - {getTimeSlotById(currentReservationForModal.timeSlotId)?.end}</p>
              <p><strong>Solicitante:</strong> {currentReservationForModal.requester.name}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Não</Button>
            <Button variant="destructive" onClick={handleDeleteAction}>Sim, Cancelar Reserva</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {isCreateModalOpen && (
        <ReservationForm
            room={selectedRoomForCreationModal}
            isOpen={isCreateModalOpen}
            onClose={handleCreateReservationClose}
            currentUser={currentUser}
        />
      )}
    </>
  );
};

export default ReservationManagementTab;