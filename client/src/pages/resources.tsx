import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Resources() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">Resources</h2>
              <p className="text-muted-foreground text-sm">Manage your API resource schemas and configurations</p>
            </div>
            <Button data-testid="button-create-resource">
              <i className="fas fa-plus mr-2"></i>
              Create Resource
            </Button>
          </div>
        </header>

        <div className="p-6">
          <div className="text-center py-12">
            <i className="fas fa-database text-6xl text-muted-foreground mb-4"></i>
            <h3 className="text-xl font-semibold text-foreground mb-2">Resources Management</h3>
            <p className="text-muted-foreground mb-6">This section is under development</p>
            <p className="text-sm text-muted-foreground">Resources are currently managed through the endpoint builder</p>
          </div>
        </div>
      </main>
    </div>
  );
}
