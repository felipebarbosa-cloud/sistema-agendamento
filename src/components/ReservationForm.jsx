import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarPlus as CalendarIcon, Clock } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { timeSlots, checkRoomAvailability } from "@/lib/data";
import { supabase } from "@/lib/supabase";

const ReservationForm = ({ room, isOpen, onClose, currentUser }) => {
  const { toast } = useToast();
  const [date, setDate] = useState(null);
  const [timeSlot, setTimeSlot] = useState("");
  const [purpose, setPurpose] = useState("");
  
  const [name, setName] = useState(currentUser?.nome || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [department, setDepartment] = useState(currentUser?.departamento || "");

  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.nome);
      setEmail(currentUser.email);
      setDepartment(currentUser.departamento || "");
    }
  }, [currentUser]);

  useEffect(() => {
    if (date && room) {
      const available = timeSlots.filter(slot => 
        checkRoomAvailability(room.id, date, slot.id)
      );
      setAvailableTimeSlots(available);
      
      if (timeSlot && !available.some(slot => slot.id === parseInt(timeSlot))) {
        setTimeSlot("");
      }
    } else {
      setAvailableTimeSlots([]);
      setTimeSlot("");
    }
  }, [date, room, timeSlot]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!date || !timeSlot || !purpose || !name || !email) {
      toast({
        title: "Erro na reserva",
        description: "Por favor, preencha todos os campos obrigatórios (Data, Horário, Finalidade, Nome, Email).",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const slot = timeSlots.find(
  slot => slot.id === parseInt(timeSlot)
);

const { error } = await supabase
  .from("reservations")
  .insert({
    user_id: currentUser.id,
    room_id: room.id,
    data_reserva: format(date, "yyyy-MM-dd"),
    hora_inicio: slot.start,
    hora_fim: slot.end,
    status: "pendente",
    observacao: purpose
  });

if (error) {
  throw error;
}
      
      // saveReservation(reservation);
      
      toast({
  title: "Solicitação enviada!",
  description: "Sua solicitação de reserva foi enviada e aguarda aprovação do administrador."
});
      
      resetForm();
      onClose();
    } catch (error) {
      toast({
        title: "Erro ao fazer reserva",
        description: "Ocorreu um erro ao processar sua reserva. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setDate(null);
    setTimeSlot("");
    setPurpose("");
    if (!currentUser) {
      setName("");
      setEmail("");
      setDepartment("");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) resetForm();
      onClose();
    }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Reservar {room?.name}</DialogTitle>
          <DialogDescription>
            Preencha os detalhes abaixo para reservar esta sala.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="date">Data da Reserva</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "Selecione uma data"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  initialFocus
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="timeSlot">Horário</Label>
            <Select value={timeSlot} onValueChange={setTimeSlot} disabled={!date || availableTimeSlots.length === 0}>
              <SelectTrigger id="timeSlot" className="w-full">
                <SelectValue placeholder="Selecione um horário">
                  {timeSlot ? (
                    <div className="flex items-center">
                      <Clock className="mr-2 h-4 w-4" />
                      {timeSlots.find(slot => slot.id === parseInt(timeSlot))?.start} - 
                      {timeSlots.find(slot => slot.id === parseInt(timeSlot))?.end}
                    </div>
                  ) : (
                    "Selecione um horário"
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableTimeSlots.length > 0 ? (
                  availableTimeSlots.map((slot) => (
                    <SelectItem key={slot.id} value={slot.id.toString()}>
                      {slot.start} - {slot.end}
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-2 text-center text-sm text-muted-foreground">
                    {date ? "Não há horários disponíveis nesta data" : "Selecione uma data primeiro"}
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="purpose">Finalidade da Reserva</Label>
            <Input
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Ex: Aula de Matemática, Reunião de Departamento"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="name">Seu Nome</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo"
              required
              disabled={!!currentUser} 
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@exemplo.com"
              required
              disabled={!!currentUser}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="department">Departamento/Curso</Label>
            <Input
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Ex: Departamento de Matemática"
              disabled={!!currentUser && !!currentUser.department}
            />
          </div>
          
          <DialogFooter className="pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                resetForm();
                onClose();
              }}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || !date || !timeSlot}>
              {isSubmitting ? "Processando..." : "Confirmar Reserva"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReservationForm;