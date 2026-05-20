import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCheck, UserX, Users } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const UserManagementTab = ({ pendingUsers, approvedUsers, onApproveUser, onRejectUser }) => {
  const { toast } = useToast();

  const handleApprove = (userId) => {
    onApproveUser(userId);
    toast({ title: "Usuário Aprovado", description: "O usuário agora pode acessar o sistema." });
  };

  const handleReject = (userId) => {
    onRejectUser(userId);
    toast({ title: "Usuário Rejeitado", description: "O cadastro do usuário foi rejeitado." });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserCheck className="mr-2 h-6 w-6 text-green-500" />
            Usuários Pendentes ({pendingUsers.length})
          </CardTitle>
          <CardDescription>Aprove ou rejeite novos cadastros.</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingUsers.length > 0 ? (
            <ul className="space-y-3">
              {pendingUsers.map(user => (
                <li key={user.id} className="p-3 border rounded-md flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{user.nome}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-sm text-muted-foreground"> Cargo: {user.cargo || 'N/A'}</p>
                  <p className="text-sm text-muted-foreground"> Departamento: {user.departamento || 'N/A'}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50" onClick={() => handleApprove(user.id)}>
                      <UserCheck className="mr-1 h-4 w-4" /> Aprovar
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-600 hover:bg-red-50" onClick={() => handleReject(user.id)}>
                      <UserX className="mr-1 h-4 w-4" /> Rejeitar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-center py-4">Nenhum usuário pendente.</p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="mr-2 h-6 w-6 text-blue-500" />
            Usuários Aprovados ({approvedUsers.length})
          </CardTitle>
          <CardDescription>Lista de usuários com acesso ao sistema.</CardDescription>
        </CardHeader>
        <CardContent>
          {approvedUsers.length > 0 ? (
            <ul className="space-y-3 max-h-96 overflow-y-auto">
              {approvedUsers.map(user => (
                <li key={user.id} className="p-3 border rounded-md">
                  <p className="font-semibold">{user.nome}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-sm text-muted-foreground"> Cargo: {user.cargo || 'N/A'}</p>
                  <p className="text-sm text-muted-foreground"> Departamento: {user.departamento || 'N/A'}</p>

<p className="text-sm text-muted-foreground">
  Tipo: {user.tipo || 'N/A'}
</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-center py-4">Nenhum usuário aprovado (além do admin).</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserManagementTab;