import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card";
  import { clients } from "@/lib/data";
  import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
  
  export default function ClientsPage() {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Clients</CardTitle>
          <CardDescription>
            A list of all your clients.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {clients.map((client) => (
              <Card key={client.id}>
                <CardHeader className="flex flex-row items-center gap-4">
                   <Avatar className="h-12 w-12">
                     <AvatarImage src={client.avatarUrl} alt={client.name} />
                     <AvatarFallback>{client.name.charAt(0)}</AvatarFallback>
                   </Avatar>
                   <div>
                     <CardTitle className="text-lg font-semibold">{client.name}</CardTitle>
                     <CardDescription>{client.email}</CardDescription>
                   </div>
                </CardHeader>
                <CardContent>
                   <p className="text-sm text-muted-foreground">{client.address}</p>
                   <p className="text-sm font-medium mt-2">Terms: {client.paymentTerms}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  