import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertEndpointSchema, type InsertEndpoint } from "@shared/schema";
import { z } from "zod";
import ResourceFields from "./resource-fields";
import LivePreview from "./live-preview";

const endpointFormSchema = insertEndpointSchema.extend({
  resourceName: z.string().min(1, "Resource name is required"),
});

type EndpointFormData = z.infer<typeof endpointFormSchema>;

const httpMethods = [
  { value: "GET", label: "GET", color: "text-secondary bg-secondary/10" },
  { value: "POST", label: "POST", color: "text-accent bg-accent/10" },
  { value: "PUT", label: "PUT", color: "text-primary bg-primary/10" },
  { value: "DELETE", label: "DELETE", color: "text-destructive bg-destructive/10" },
];

export default function EndpointBuilder() {
  const [fields, setFields] = useState<Array<{ id: string; name: string; type: string; required: boolean }>>([
    { id: "1", name: "name", type: "string", required: true },
    { id: "2", name: "email", type: "string", required: true },
  ]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EndpointFormData>({
    resolver: zodResolver(endpointFormSchema),
    defaultValues: {
      name: "",
      basePath: "",
      description: "",
      methods: ["GET", "POST"],
      status: "draft",
      resourceName: "",
    },
  });

  const createEndpointMutation = useMutation({
    mutationFn: async (data: InsertEndpoint) => {
      const response = await apiRequest("POST", "/api/endpoints", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/endpoints"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Endpoint created successfully",
      });
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create endpoint",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EndpointFormData) => {
    const { resourceName, ...endpointData } = data;
    createEndpointMutation.mutate(endpointData);
  };

  const handleMethodChange = (method: string, checked: boolean) => {
    const currentMethods = form.getValues("methods");
    if (checked) {
      form.setValue("methods", [...currentMethods, method]);
    } else {
      form.setValue("methods", currentMethods.filter(m => m !== method) as string[]);
    }
  };

  return (
    <Card className="shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <div className="flex space-x-6">
          <button className="pb-2 border-b-2 border-primary text-primary font-medium text-sm">
            Endpoint Builder
          </button>
          <button className="pb-2 border-b-2 border-transparent text-muted-foreground hover:text-foreground font-medium text-sm">
            Resource Manager
          </button>
          <button className="pb-2 border-b-2 border-transparent text-muted-foreground hover:text-foreground font-medium text-sm">
            Live Documentation
          </button>
          <button className="pb-2 border-b-2 border-transparent text-muted-foreground hover:text-foreground font-medium text-sm">
            API Testing
          </button>
        </div>
      </div>
      
      <CardContent className="p-6">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Endpoint Configuration Form */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">Create New Endpoint</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="resourceName" className="text-sm font-medium text-foreground">
                      Resource Name
                    </Label>
                    <Input
                      id="resourceName"
                      placeholder="e.g., Users, Products, Orders"
                      {...form.register("resourceName")}
                      data-testid="input-resource-name"
                    />
                    {form.formState.errors.resourceName && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.resourceName.message}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="basePath" className="text-sm font-medium text-foreground">
                      Base Path
                    </Label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 py-2 border border-r-0 border-border bg-muted text-muted-foreground text-sm rounded-l-md">
                        /api/v1/
                      </span>
                      <Input
                        id="basePath"
                        placeholder="users"
                        className="rounded-l-none"
                        {...form.register("basePath")}
                        data-testid="input-base-path"
                      />
                    </div>
                    {form.formState.errors.basePath && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.basePath.message}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium text-foreground mb-2 block">
                      HTTP Methods
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      {httpMethods.map((method) => (
                        <div key={method.value} className="flex items-center space-x-2">
                          <Checkbox
                            id={method.value}
                            checked={form.watch("methods").includes(method.value)}
                            onCheckedChange={(checked) => handleMethodChange(method.value, !!checked)}
                            data-testid={`checkbox-method-${method.value.toLowerCase()}`}
                          />
                          <Label
                            htmlFor={method.value}
                            className={`text-sm font-medium ${method.color.split(' ')[0]}`}
                          >
                            {method.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <ResourceFields fields={fields} setFields={setFields} />
            </div>
            
            <LivePreview 
              resourceName={form.watch("resourceName")}
              basePath={form.watch("basePath")}
              methods={form.watch("methods") as string[]}
              fields={fields}
            />
          </div>
          
          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => form.setValue("status", "draft")}
              data-testid="button-save-draft"
            >
              Save as Draft
            </Button>
            <Button
              type="submit"
              disabled={createEndpointMutation.isPending}
              data-testid="button-create-endpoint"
            >
              <i className="fas fa-rocket mr-2"></i>
              {createEndpointMutation.isPending ? "Creating..." : "Create Endpoint"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
