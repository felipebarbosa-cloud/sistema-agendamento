// Dados iniciais para o sistema de reserva de salas
// Em uma aplicação real, estes dados viriam de um backend

// Tipos de salas disponíveis
export const roomTypes = [
  { id: "classroom", name: "Sala de Aula" },
  { id: "auditorium", name: "Auditório/Anfiteatro" },
  { id: "meeting", name: "Sala de Reunião" },
  { id: "audiovisual", name: "Sala Audiovisual" }
];

// Lista de salas disponíveis
export const rooms = [
  {
    id: 1,
    name: "Sala 201",
    type: "classroom",
    capacity: 40,
    features: ["Projetor", "Ar-condicionado", "Quadro branco"],
    location: "Prédio Principal, 2º andar",
    image: "sala-aula-moderna"
  },
  {
    id: 2,
    name: "Sala 202",
    type: "classroom",
    capacity: 40,
    features: ["Projetor", "Ar-condicionado", "Quadro branco"],
    location: "Prédio Principal, 2º andar",
    image: "sala-aula-equipada"
  },
  {
    id: 3,
    name: "Anfiteatro",
    type: "auditorium",
    capacity: 123,
    features: ["Sistema de som", "Microfone", "Projetor", "Ar-condicionado", "Computador"],
    location: "Bloco Central",
    image: "anfiteatro-grande"
  },
  {
    id: 4,
    name: "Auditório 3º andar",
    type: "auditorium",
    capacity: 45,
    features: ["Sistema de som", "Projetor", "Ar-condicionado"],
    location: "3º andar",
    image: "auditorio-medio"
  },
  {
    id: 5,
    name: "Sala de Reunião 1",
    type: "meeting",
    capacity: 12,
    features: ["TV", "Ar-condicionado", "Mesa oval"],
    location: "Bloco Administrativo, 2º andar",
    image: "sala-reuniao-corporativa"
  },
  {
    id: 6,
    name: "Sala de Reunião 2",
    type: "meeting",
    capacity: 8,
    features: ["TV", "Ar-condicionado", "Mesa redonda"],
    location: "Bloco Administrativo, 2º andar",
    image: "sala-reuniao-pequena"
  },
  {
    id: 7,
    name: "Sala Audiovisual",
    type: "audiovisual",
    capacity: 15,
    features: ["Ar-condicionado", "Projetor"],
    location: "3º andar, em frente à Administração",
    image: "sala-audiovisual-compacta"
  }
];

// Horários disponíveis para reserva
export const timeSlots = [
  { id: 1, start: "08:00", end: "09:40" },
  { id: 2, start: "10:00", end: "11:40" },
  { id: 3, start: "13:30", end: "15:10" },
  { id: 4, start: "15:30", end: "17:10" },
  { id: 5, start: "19:00", end: "20:40" },
  { id: 6, start: "21:00", end: "22:40" }
];

// Função para salvar reservas no localStorage
export const saveReservation = (reservation) => {
  const reservations = getReservations();
  
  let newId = 1;
  if (reservations.length > 0) {
    newId = Math.max(...reservations.map(r => r.id)) + 1;
  }
  
  const newReservation = {
    ...reservation,
    id: newId,
    createdAt: new Date().toISOString()
  };
  
  reservations.push(newReservation);
  localStorage.setItem('reservations', JSON.stringify(reservations));
  
  return newReservation;
};

// Função para obter todas as reservas do localStorage
export const getReservations = () => {
  const reservationsJson = localStorage.getItem('reservations');
  try {
    return reservationsJson ? JSON.parse(reservationsJson) : [];
  } catch (error) {
    console.error("Erro ao parsear reservas do localStorage:", error);
    localStorage.removeItem('reservations'); // Limpa dados corrompidos
    return [];
  }
};

// Função para verificar se uma sala está disponível em uma data e horário específicos
export const checkRoomAvailability = (roomId, date, timeSlotId) => {
  const reservations = getReservations();
  const dateStr = new Date(date).toDateString();
  
  return !reservations.some(
    reservation => 
      reservation.roomId === roomId && 
      new Date(reservation.date).toDateString() === dateStr && 
      reservation.timeSlotId === timeSlotId
  );
};


// Função para obter reservas de uma sala específica
export const getRoomReservations = (roomId) => {
  const reservations = getReservations();
  return reservations.filter(reservation => reservation.roomId === roomId);
};

// Função para obter reservas de um usuário específico
export const getUserReservations = (userId, userRole) => {
  const reservations = getReservations();
  if (userRole === 'admin') {
      return reservations;
  }
  return reservations.filter(reservation => reservation.requester?.userId === userId);
};

// Função para cancelar uma reserva
export const cancelReservation = (reservationId) => {
  let reservations = getReservations();
  const initialLength = reservations.length;
  reservations = reservations.filter(
    reservation => reservation.id !== reservationId
  );
  
  if (reservations.length < initialLength) {
    localStorage.setItem('reservations', JSON.stringify(reservations));
    return true;
  }
  return false;
};

// Função para obter uma reserva específica pelo ID
export const getReservationById = (reservationId) => {
  const reservations = getReservations();
  return reservations.find(reservation => reservation.id === reservationId);
};

// Função para atualizar uma reserva existente
export const updateReservation = (reservationId, updatedData) => {
  const reservations = getReservations();
  const index = reservations.findIndex(r => r.id === reservationId);
  
  if (index !== -1) {
    reservations[index] = {
      ...reservations[index],
      ...updatedData,
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('reservations', JSON.stringify(reservations));
    return reservations[index];
  }
  
  return null;
};

// Função para obter uma sala pelo ID
export const getRoomById = (roomId) => {
  return rooms.find(room => room.id === roomId);
};

// Função para obter um horário pelo ID
export const getTimeSlotById = (timeSlotId) => {
  return timeSlots.find(slot => slot.id === timeSlotId);
};

// Função para obter todas as reservas para uma data específica
export const getReservationsByDate = (date) => {
  const reservations = getReservations();
  const targetDateStr = new Date(date).toDateString();
  return reservations.filter(r => new Date(r.date).toDateString() === targetDateStr);
};

// Função para verificar se um dia tem alguma reserva (para o calendário)
export const hasReservationsOnDate = (date) => {
    const reservations = getReservations();
    const targetDateStr = new Date(date).toDateString();
    return reservations.some(r => new Date(r.date).toDateString() === targetDateStr);
};

// Função para obter reservas para a próxima semana
export const getUpcomingReservations = (days = 7) => {
  const reservations = getReservations();
  const today = new Date();
  today.setHours(0,0,0,0);
  const upcomingLimit = new Date(today);
  upcomingLimit.setDate(today.getDate() + days);

  return reservations.filter(r => {
    const reservationDate = new Date(r.date);
    return reservationDate >= today && reservationDate < upcomingLimit;
  }).sort((a,b) => new Date(a.date) - new Date(b.date));
};