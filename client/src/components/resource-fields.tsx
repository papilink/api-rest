import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface Field {
  id: string;
  name: string;
  type: string;
  required: boolean;
}

interface ResourceFieldsProps {
  fields: Field[];
  setFields: (fields: Field[]) => void;
}

const fieldTypes = [
  { value: "string", label: "String" },
  { value: "number", label: "Number" },
  { value: "boolean", label: "Boolean" },
  { value: "date", label: "Date" },
  { value: "array", label: "Array" },
  { value: "object", label: "Object" },
];

export default function ResourceFields({ fields, setFields }: ResourceFieldsProps) {
  const addField = () => {
    const newField: Field = {
      id: Date.now().toString(),
      name: "",
      type: "string",
      required: false,
    };
    setFields([...fields, newField]);
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    setFields(fields.map(field => 
      field.id === id ? { ...field, ...updates } : field
    ));
  };

  const removeField = (id: string) => {
    setFields(fields.filter(field => field.id !== id));
  };

  return (
    <div>
      <h4 className="text-md font-semibold text-foreground mb-3">Resource Fields</h4>
      <div className="space-y-3">
        {fields.map((field) => (
          <div key={field.id} className="flex items-center space-x-3 p-3 border border-border rounded-md bg-muted">
            <Input
              placeholder="Field name"
              value={field.name}
              onChange={(e) => updateField(field.id, { name: e.target.value })}
              className="flex-1 bg-background"
              data-testid={`input-field-name-${field.id}`}
            />
            <Select
              value={field.type}
              onValueChange={(value) => updateField(field.id, { type: value })}
            >
              <SelectTrigger className="w-32 bg-background" data-testid={`select-field-type-${field.id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fieldTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center space-x-1">
              <Checkbox
                id={`required-${field.id}`}
                checked={field.required}
                onCheckedChange={(checked) => updateField(field.id, { required: !!checked })}
                data-testid={`checkbox-field-required-${field.id}`}
              />
              <Label htmlFor={`required-${field.id}`} className="text-xs text-muted-foreground">
                Required
              </Label>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeField(field.id)}
              className="text-destructive hover:bg-destructive hover:text-destructive-foreground p-1"
              data-testid={`button-remove-field-${field.id}`}
            >
              <i className="fas fa-trash text-xs"></i>
            </Button>
          </div>
        ))}
        
        <Button
          type="button"
          variant="outline"
          onClick={addField}
          className="w-full border-2 border-dashed hover:border-primary hover:text-primary"
          data-testid="button-add-field"
        >
          <i className="fas fa-plus mr-2"></i>
          Add Field
        </Button>
      </div>
    </div>
  );
}
