import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, MapPin, CheckSquare } from "lucide-react";

const RoomCard = ({ room, onClick }) => {
  const getImageDescription = (type, name) => {
    switch(type) {
      case "classroom":
        return `Sala de aula moderna e bem equipada chamada ${name}`;
      case "auditorium":
        return `Auditório ou anfiteatro espaçoso chamado ${name}, com assentos para palestras`;
      case "meeting":
        return `Sala de reunião profissional chamada ${name}, ideal para discussões`;
      case "audiovisual":
        return `Sala audiovisual compacta chamada ${name}, com equipamentos de projeção`;
      default:
        return `Espaço educacional ou de eventos chamado ${name}`;
    }
  };

  const getRoomTypeLabel = (type) => {
    switch(type) {
      case "classroom": return "Sala de Aula";
      case "auditorium": return "Auditório/Anfiteatro";
      case "meeting": return "Sala de Reunião";
      case "audiovisual": return "Sala Audiovisual";
      default: return "Espaço";
    }
  };


  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="room-card"
    >
      <Card className="h-full flex flex-col">
        <div className="relative h-48 overflow-hidden rounded-t-lg">
          <img   
            className="w-full h-full object-cover" 
            alt={getImageDescription(room.type, room.name)}
            src="https://images.unsplash.com/photo-1675023112817-52b789fd2ef0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-3 left-3 text-white">
            <span className="px-2 py-1 text-xs font-medium bg-primary/80 rounded-full">
              {getRoomTypeLabel(room.type)}
            </span>
          </div>
        </div>
        
        <CardHeader className="pb-2">
          <CardTitle>{room.name}</CardTitle>
          <CardDescription className="flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {room.location}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pb-2 flex-grow">
          <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
            <Users className="h-4 w-4" /> 
            <span>Capacidade: {room.capacity} pessoas</span>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm font-medium">Recursos:</p>
            <ul className="text-sm text-muted-foreground">
              {room.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-1">
                  <CheckSquare className="h-3 w-3 text-primary" /> {feature}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
        
        <CardFooter>
          <Button 
            className="w-full" 
            onClick={() => onClick(room)}
          >
            Reservar
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default RoomCard;