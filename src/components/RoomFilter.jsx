
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { roomTypes } from "@/lib/data";

const RoomFilter = ({ filters, setFilters, onReset }) => {
  const handleTypeChange = (value) => {
    setFilters({ ...filters, type: value });
  };

  const handleCapacityChange = (e) => {
    const value = e.target.value;
    setFilters({ ...filters, capacity: value === "" ? "" : parseInt(value) });
  };

  const handleSearchChange = (e) => {
    setFilters({ ...filters, search: e.target.value });
  };

  const handleReset = () => {
    onReset();
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="type">Tipo de Sala</Label>
          <Select value={filters.type} onValueChange={handleTypeChange}>
            <SelectTrigger id="type">
              <SelectValue placeholder="Todos os tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos os tipos</SelectItem>
              {roomTypes.map((type) => (
                <SelectItem key={type.id} value={type.id}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacidade Mínima</Label>
          <Input
            id="capacity"
            type="number"
            min="1"
            placeholder="Qualquer capacidade"
            value={filters.capacity}
            onChange={handleCapacityChange}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="search">Buscar</Label>
          <div className="relative">
            <Input
              id="search"
              placeholder="Nome ou localização"
              value={filters.search}
              onChange={handleSearchChange}
              className="pl-9"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>
      
      {(filters.type || filters.capacity || filters.search) && (
        <div className="mt-4 flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="flex items-center gap-1"
          >
            <X className="h-3 w-3" /> Limpar Filtros
          </Button>
        </div>
      )}
    </div>
  );
};

export default RoomFilter;
