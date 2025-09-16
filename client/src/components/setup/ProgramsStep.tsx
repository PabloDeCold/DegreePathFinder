import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { 
  GraduationCap, 
  Plus, 
  Trash2, 
  Edit3,
  ArrowRight,
  ArrowLeft,
  Building,
  BookOpen,
  Award,
  Users
} from "lucide-react";
import { type InstitutionProgram } from "@shared/schema";

interface ProgramsStepProps {
  data: InstitutionProgram[];
  onChange: (data: InstitutionProgram[]) => void;
  onNext: () => void;
  onPrevious: () => void;
  isLoading?: boolean;
}

const degreeTypes = [
  { value: "certificate", label: "Certificate", description: "Short-term certificate programs" },
  { value: "associate", label: "Associate Degree", description: "2-year associate programs (AA, AS, AAS)" },
  { value: "bachelor", label: "Bachelor's Degree", description: "4-year undergraduate programs (BA, BS)" },
  { value: "master", label: "Master's Degree", description: "Graduate-level programs (MA, MS, MBA)" },
  { value: "doctoral", label: "Doctoral Degree", description: "PhD, EdD, and other doctoral programs" },
  { value: "professional", label: "Professional Degree", description: "JD, MD, PharmD, etc." }
];

const commonDepartments = [
  "Liberal Arts", "Business", "Engineering", "Computer Science", "Psychology",
  "Biology", "Chemistry", "Mathematics", "English", "History", "Education",
  "Nursing", "Criminal Justice", "Art", "Music", "Communications", "Sociology",
  "Political Science", "Economics", "Philosophy", "Physics", "Health Sciences"
];

const defaultProgram: Partial<InstitutionProgram> = {
  name: "",
  code: "",
  degreeType: "bachelor",
  department: "",
  description: "",
  creditRequirement: 120,
  active: true
};

export default function ProgramsStep({ 
  data, 
  onChange, 
  onNext, 
  onPrevious, 
  isLoading 
}: ProgramsStepProps) {
  const [programs, setPrograms] = useState<InstitutionProgram[]>(data.length > 0 ? data : []);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingProgram, setEditingProgram] = useState<Partial<InstitutionProgram>>(defaultProgram);
  const [departments, setDepartments] = useState<string[]>([]);

  useEffect(() => {
    onChange(programs);
    
    // Extract unique departments from programs
    const uniqueDepartments = Array.from(new Set([
      ...programs.map(p => p.department).filter(Boolean),
      ...commonDepartments
    ])).sort();
    setDepartments(uniqueDepartments);
  }, [programs, onChange]);

  const handleAddProgram = () => {
    setEditingProgram(defaultProgram);
    setEditingIndex(null);
  };

  const handleEditProgram = (index: number) => {
    setEditingProgram(programs[index]);
    setEditingIndex(index);
  };

  const handleSaveProgram = () => {
    if (!editingProgram.name || !editingProgram.code || !editingProgram.department) {
      return;
    }

    const newProgram: InstitutionProgram = {
      id: editingProgram.id || `program-${Date.now()}`,
      name: editingProgram.name,
      code: editingProgram.code.toUpperCase(),
      degreeType: editingProgram.degreeType || "bachelor",
      department: editingProgram.department,
      description: editingProgram.description || "",
      creditRequirement: editingProgram.creditRequirement || 120,
      active: editingProgram.active !== false
    };

    if (editingIndex !== null) {
      // Update existing program
      const updatedPrograms = [...programs];
      updatedPrograms[editingIndex] = newProgram;
      setPrograms(updatedPrograms);
    } else {
      // Add new program
      setPrograms([...programs, newProgram]);
    }

    setEditingProgram(defaultProgram);
    setEditingIndex(null);
  };

  const handleDeleteProgram = (index: number) => {
    const updatedPrograms = programs.filter((_, i) => i !== index);
    setPrograms(updatedPrograms);
  };

  const handleCancelEdit = () => {
    setEditingProgram(defaultProgram);
    setEditingIndex(null);
  };

  const getDegreeTypeInfo = (type: string) => {
    return degreeTypes.find(dt => dt.value === type) || degreeTypes[0];
  };

  const getTypicalCreditRequirement = (type: string): number => {
    switch (type) {
      case "certificate": return 30;
      case "associate": return 60;
      case "bachelor": return 120;
      case "master": return 36;
      case "doctoral": return 72;
      case "professional": return 144;
      default: return 120;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card data-testid="card-programs-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Academic Programs
          </CardTitle>
          <CardDescription>
            Set up the degree programs offered by your institution. You can add more programs later in the admin panel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-primary/5 rounded-lg">
              <Award className="h-8 w-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold">{programs.length}</div>
              <div className="text-sm text-muted-foreground">Programs</div>
            </div>
            <div className="p-4 bg-secondary/5 rounded-lg">
              <Building className="h-8 w-8 mx-auto text-secondary mb-2" />
              <div className="text-2xl font-bold">{departments.length}</div>
              <div className="text-sm text-muted-foreground">Departments</div>
            </div>
            <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <BookOpen className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <div className="text-2xl font-bold">
                {Array.from(new Set(programs.map(p => p.degreeType))).length}
              </div>
              <div className="text-sm text-muted-foreground">Degree Types</div>
            </div>
            <div className="p-4 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <Users className="h-8 w-8 mx-auto text-orange-600 mb-2" />
              <div className="text-2xl font-bold">
                {Math.round(programs.reduce((sum, p) => sum + (p.creditRequirement || 0), 0) / Math.max(programs.length, 1))}
              </div>
              <div className="text-sm text-muted-foreground">Avg Credits</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Program Form */}
      <Card data-testid="card-program-form">
        <CardHeader>
          <CardTitle>
            {editingIndex !== null ? "Edit Program" : "Add New Program"}
          </CardTitle>
          <CardDescription>
            {editingIndex !== null 
              ? "Update the program information below."
              : "Add a degree program offered by your institution."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="program-name">Program Name *</Label>
              <Input
                id="program-name"
                placeholder="Computer Science"
                value={editingProgram.name || ""}
                onChange={(e) => setEditingProgram({ ...editingProgram, name: e.target.value })}
                data-testid="input-program-name"
              />
            </div>

            <div>
              <Label htmlFor="program-code">Program Code *</Label>
              <Input
                id="program-code"
                placeholder="CS"
                value={editingProgram.code || ""}
                onChange={(e) => setEditingProgram({ ...editingProgram, code: e.target.value.toUpperCase() })}
                data-testid="input-program-code"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="degree-type">Degree Type *</Label>
              <Select 
                value={editingProgram.degreeType} 
                onValueChange={(value) => {
                  setEditingProgram({ 
                    ...editingProgram, 
                    degreeType: value,
                    creditRequirement: getTypicalCreditRequirement(value)
                  });
                }}
              >
                <SelectTrigger data-testid="select-degree-type">
                  <SelectValue placeholder="Select degree type" />
                </SelectTrigger>
                <SelectContent>
                  {degreeTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div>
                        <div className="font-medium">{type.label}</div>
                        <div className="text-sm text-muted-foreground">{type.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="department">Department *</Label>
              <Select
                value={editingProgram.department}
                onValueChange={(value) => setEditingProgram({ ...editingProgram, department: value })}
              >
                <SelectTrigger data-testid="select-department">
                  <SelectValue placeholder="Select or type department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="credit-requirement">Credit Requirement</Label>
            <Input
              id="credit-requirement"
              type="number"
              placeholder="120"
              value={editingProgram.creditRequirement || ""}
              onChange={(e) => setEditingProgram({ ...editingProgram, creditRequirement: parseInt(e.target.value) || 0 })}
              data-testid="input-credit-requirement"
            />
          </div>

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the program..."
              value={editingProgram.description || ""}
              onChange={(e) => setEditingProgram({ ...editingProgram, description: e.target.value })}
              data-testid="input-description"
            />
          </div>

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancelEdit}
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>

            <Button
              onClick={handleSaveProgram}
              disabled={!editingProgram.name || !editingProgram.code || !editingProgram.department}
              data-testid="button-save-program"
            >
              {editingIndex !== null ? "Update Program" : "Add Program"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Programs List */}
      {programs.length > 0 && (
        <Card data-testid="card-programs-list">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Configured Programs</CardTitle>
              <Button onClick={handleAddProgram} size="sm" data-testid="button-add-program">
                <Plus className="h-4 w-4 mr-2" />
                Add Program
              </Button>
            </div>
            <CardDescription>
              Review and manage your institution's degree programs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {programs.map((program, index) => (
                <div key={program.id} className="border rounded-lg p-4" data-testid={`program-${index}`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{program.name}</h3>
                        <Badge variant="outline">{program.code}</Badge>
                        <Badge variant="secondary">{getDegreeTypeInfo(program.degreeType).label}</Badge>
                      </div>
                      
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div>Department: {program.department}</div>
                        <div>Credits Required: {program.creditRequirement}</div>
                        {program.description && <div>Description: {program.description}</div>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditProgram(index)}
                        data-testid={`button-edit-program-${index}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteProgram(index)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-delete-program-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Start Templates */}
      {programs.length === 0 && (
        <Card data-testid="card-quick-start">
          <CardHeader>
            <CardTitle>Quick Start Templates</CardTitle>
            <CardDescription>
              Get started quickly with common program configurations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-auto p-4 flex-col items-start"
                onClick={() => {
                  const templates = [
                    { name: "Business Administration", code: "BA", degreeType: "bachelor", department: "Business", creditRequirement: 120 },
                    { name: "Computer Science", code: "CS", degreeType: "bachelor", department: "Computer Science", creditRequirement: 120 },
                    { name: "Psychology", code: "PSY", degreeType: "bachelor", department: "Psychology", creditRequirement: 120 },
                    { name: "Nursing", code: "NURS", degreeType: "bachelor", department: "Health Sciences", creditRequirement: 120 }
                  ];
                  
                  const newPrograms = templates.map((template, index) => ({
                    id: `template-${index}`,
                    ...template,
                    description: "",
                    active: true
                  }));
                  
                  setPrograms(newPrograms);
                }}
                data-testid="button-template-typical-university"
              >
                <div className="font-medium">Typical University</div>
                <div className="text-sm text-muted-foreground text-left">
                  Business, Computer Science, Psychology, Nursing
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 flex-col items-start"
                onClick={() => {
                  const templates = [
                    { name: "Associate of Arts", code: "AA", degreeType: "associate", department: "Liberal Arts", creditRequirement: 60 },
                    { name: "Associate of Science", code: "AS", degreeType: "associate", department: "Liberal Arts", creditRequirement: 60 },
                    { name: "Associate of Applied Science", code: "AAS", degreeType: "associate", department: "Liberal Arts", creditRequirement: 60 }
                  ];
                  
                  const newPrograms = templates.map((template, index) => ({
                    id: `template-cc-${index}`,
                    ...template,
                    description: "",
                    active: true
                  }));
                  
                  setPrograms(newPrograms);
                }}
                data-testid="button-template-community-college"
              >
                <div className="font-medium">Community College</div>
                <div className="text-sm text-muted-foreground text-left">
                  Associate degrees and certificates
                </div>
              </Button>
            </div>

            <div className="mt-4 text-center">
              <Button onClick={handleAddProgram} data-testid="button-start-from-scratch">
                <Plus className="h-4 w-4 mr-2" />
                Start from Scratch
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onPrevious}
          data-testid="button-previous"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <Button 
          onClick={onNext}
          disabled={isLoading || programs.length === 0}
          data-testid="button-next"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
              Saving...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              Continue
              <ArrowRight className="h-4 w-4" />
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}