import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit3,
  ArrowRight,
  ArrowLeft,
  Shield,
  Mail,
  Key,
  UserCheck,
  Settings,
  AlertTriangle
} from "lucide-react";
import { type InstitutionAdmin } from "@shared/schema";

interface AdminStepProps {
  data: InstitutionAdmin[];
  onChange: (data: InstitutionAdmin[]) => void;
  onNext: () => void;
  onPrevious: () => void;
  isLoading?: boolean;
}

const userRoles = [
  { 
    value: "admin", 
    label: "System Administrator", 
    description: "Full system access and management",
    permissions: ["Full system access", "User management", "Institutional settings", "Data management"]
  },
  { 
    value: "registrar", 
    label: "Registrar", 
    description: "Academic records and enrollment management",
    permissions: ["Student records", "Degree audit management", "Course management", "Reports"]
  },
  { 
    value: "advisor", 
    label: "Academic Advisor", 
    description: "Student advising and planning assistance",
    permissions: ["Student advising", "Degree planning", "Course recommendations", "Progress tracking"]
  },
  { 
    value: "faculty", 
    label: "Faculty", 
    description: "Course instruction and student interaction",
    permissions: ["Course management", "Student progress viewing", "Grade reporting"]
  }
];

const defaultAdmin: Partial<InstitutionAdmin> = {
  firstName: "",
  lastName: "",
  email: "",
  role: "registrar",
  department: "",
  phone: "",
  active: true,
  canManageUsers: false,
  canManagePrograms: false,
  canViewReports: true,
  canExportData: false
};

export default function AdminStep({ 
  data, 
  onChange, 
  onNext, 
  onPrevious, 
  isLoading 
}: AdminStepProps) {
  const [admins, setAdmins] = useState<InstitutionAdmin[]>(data.length > 0 ? data : []);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingAdmin, setEditingAdmin] = useState<Partial<InstitutionAdmin>>(defaultAdmin);

  useEffect(() => {
    onChange(admins);
  }, [admins, onChange]);

  const handleAddAdmin = () => {
    setEditingAdmin(defaultAdmin);
    setEditingIndex(null);
  };

  const handleEditAdmin = (index: number) => {
    setEditingAdmin(admins[index]);
    setEditingIndex(index);
  };

  const handleSaveAdmin = () => {
    if (!editingAdmin.firstName || !editingAdmin.lastName || !editingAdmin.email || !editingAdmin.role) {
      return;
    }

    const newAdmin: InstitutionAdmin = {
      id: editingAdmin.id || `admin-${Date.now()}`,
      firstName: editingAdmin.firstName,
      lastName: editingAdmin.lastName,
      email: editingAdmin.email.toLowerCase(),
      role: editingAdmin.role,
      department: editingAdmin.department || "",
      phone: editingAdmin.phone || "",
      active: editingAdmin.active !== false,
      canManageUsers: editingAdmin.canManageUsers || false,
      canManagePrograms: editingAdmin.canManagePrograms || false,
      canViewReports: editingAdmin.canViewReports !== false,
      canExportData: editingAdmin.canExportData || false,
      temporaryPassword: `TempPass${Math.random().toString(36).substring(2, 8)}`,
      mustChangePassword: true
    };

    if (editingIndex !== null) {
      // Update existing admin
      const updatedAdmins = [...admins];
      updatedAdmins[editingIndex] = newAdmin;
      setAdmins(updatedAdmins);
    } else {
      // Add new admin
      setAdmins([...admins, newAdmin]);
    }

    setEditingAdmin(defaultAdmin);
    setEditingIndex(null);
  };

  const handleDeleteAdmin = (index: number) => {
    const updatedAdmins = admins.filter((_, i) => i !== index);
    setAdmins(updatedAdmins);
  };

  const handleCancelEdit = () => {
    setEditingAdmin(defaultAdmin);
    setEditingIndex(null);
  };

  const getRoleInfo = (role: string) => {
    return userRoles.find(r => r.value === role) || userRoles[1];
  };

  const updateRolePermissions = (role: string) => {
    const basePermissions = {
      canManageUsers: false,
      canManagePrograms: false,
      canViewReports: true,
      canExportData: false
    };

    switch (role) {
      case "admin":
        return {
          ...basePermissions,
          canManageUsers: true,
          canManagePrograms: true,
          canViewReports: true,
          canExportData: true
        };
      case "registrar":
        return {
          ...basePermissions,
          canManagePrograms: true,
          canViewReports: true,
          canExportData: true
        };
      case "advisor":
        return {
          ...basePermissions,
          canViewReports: true,
          canExportData: false
        };
      case "faculty":
        return {
          ...basePermissions,
          canViewReports: false,
          canExportData: false
        };
      default:
        return basePermissions;
    }
  };

  const handleRoleChange = (role: string) => {
    const permissions = updateRolePermissions(role);
    setEditingAdmin({
      ...editingAdmin,
      role,
      ...permissions
    });
  };

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card data-testid="card-admin-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Administrative Users
          </CardTitle>
          <CardDescription>
            Set up the initial administrative users who will manage your degree audit system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-primary/5 rounded-lg">
              <Users className="h-8 w-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold">{admins.length}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
            <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <Shield className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <div className="text-2xl font-bold">
                {admins.filter(a => a.role === 'admin').length}
              </div>
              <div className="text-sm text-muted-foreground">Administrators</div>
            </div>
            <div className="p-4 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <UserCheck className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <div className="text-2xl font-bold">
                {admins.filter(a => a.role === 'registrar').length}
              </div>
              <div className="text-sm text-muted-foreground">Registrars</div>
            </div>
            <div className="p-4 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Settings className="h-8 w-8 mx-auto text-purple-600 mb-2" />
              <div className="text-2xl font-bold">
                {admins.filter(a => ['advisor', 'faculty'].includes(a.role)).length}
              </div>
              <div className="text-sm text-muted-foreground">Support Staff</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20" data-testid="card-security-notice">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">Security Notice</h3>
              <p className="text-sm text-amber-800 dark:text-amber-200">
                Temporary passwords will be generated for all users and sent via email. 
                Users will be required to change their password on first login for security.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Admin Form */}
      <Card data-testid="card-admin-form">
        <CardHeader>
          <CardTitle>
            {editingIndex !== null ? "Edit Administrator" : "Add Administrator"}
          </CardTitle>
          <CardDescription>
            {editingIndex !== null 
              ? "Update the administrator information and permissions."
              : "Add a new administrative user to manage the system."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="first-name">First Name *</Label>
              <Input
                id="first-name"
                placeholder="John"
                value={editingAdmin.firstName || ""}
                onChange={(e) => setEditingAdmin({ ...editingAdmin, firstName: e.target.value })}
                data-testid="input-first-name"
              />
            </div>

            <div>
              <Label htmlFor="last-name">Last Name *</Label>
              <Input
                id="last-name"
                placeholder="Doe"
                value={editingAdmin.lastName || ""}
                onChange={(e) => setEditingAdmin({ ...editingAdmin, lastName: e.target.value })}
                data-testid="input-last-name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="john.doe@university.edu"
                value={editingAdmin.email || ""}
                onChange={(e) => setEditingAdmin({ ...editingAdmin, email: e.target.value })}
                data-testid="input-email"
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                placeholder="+1 (555) 123-4567"
                value={editingAdmin.phone || ""}
                onChange={(e) => setEditingAdmin({ ...editingAdmin, phone: e.target.value })}
                data-testid="input-phone"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="role">Role *</Label>
              <Select 
                value={editingAdmin.role} 
                onValueChange={handleRoleChange}
              >
                <SelectTrigger data-testid="select-role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {userRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      <div>
                        <div className="font-medium">{role.label}</div>
                        <div className="text-sm text-muted-foreground">{role.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                placeholder="Registrar's Office"
                value={editingAdmin.department || ""}
                onChange={(e) => setEditingAdmin({ ...editingAdmin, department: e.target.value })}
                data-testid="input-department"
              />
            </div>
          </div>

          {/* Role Information */}
          {editingAdmin.role && (
            <Card className="bg-muted/50">
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Role Permissions</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {getRoleInfo(editingAdmin.role).permissions.map((permission, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        {permission}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Custom Permissions */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Custom Permissions</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Manage Users</Label>
                  <p className="text-xs text-muted-foreground">Create and edit user accounts</p>
                </div>
                <Switch
                  checked={editingAdmin.canManageUsers || false}
                  onCheckedChange={(checked) => setEditingAdmin({ ...editingAdmin, canManageUsers: checked })}
                  data-testid="switch-manage-users"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Manage Programs</Label>
                  <p className="text-xs text-muted-foreground">Edit degree programs and requirements</p>
                </div>
                <Switch
                  checked={editingAdmin.canManagePrograms || false}
                  onCheckedChange={(checked) => setEditingAdmin({ ...editingAdmin, canManagePrograms: checked })}
                  data-testid="switch-manage-programs"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">View Reports</Label>
                  <p className="text-xs text-muted-foreground">Access institutional reports</p>
                </div>
                <Switch
                  checked={editingAdmin.canViewReports !== false}
                  onCheckedChange={(checked) => setEditingAdmin({ ...editingAdmin, canViewReports: checked })}
                  data-testid="switch-view-reports"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm">Export Data</Label>
                  <p className="text-xs text-muted-foreground">Export student and institutional data</p>
                </div>
                <Switch
                  checked={editingAdmin.canExportData || false}
                  onCheckedChange={(checked) => setEditingAdmin({ ...editingAdmin, canExportData: checked })}
                  data-testid="switch-export-data"
                />
              </div>
            </div>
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
              onClick={handleSaveAdmin}
              disabled={!editingAdmin.firstName || !editingAdmin.lastName || !editingAdmin.email || !editingAdmin.role}
              data-testid="button-save-admin"
            >
              {editingIndex !== null ? "Update Administrator" : "Add Administrator"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Admins List */}
      {admins.length > 0 && (
        <Card data-testid="card-admins-list">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Configured Administrators</CardTitle>
              <Button onClick={handleAddAdmin} size="sm" data-testid="button-add-admin">
                <Plus className="h-4 w-4 mr-2" />
                Add Administrator
              </Button>
            </div>
            <CardDescription>
              Review and manage administrative users for your institution.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {admins.map((admin, index) => (
                <div key={admin.id} className="border rounded-lg p-4" data-testid={`admin-${index}`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold">{admin.firstName} {admin.lastName}</h3>
                        <Badge variant="outline">{getRoleInfo(admin.role).label}</Badge>
                        {admin.active && <Badge variant="secondary" className="text-green-700 bg-green-100">Active</Badge>}
                      </div>
                      
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          {admin.email}
                        </div>
                        {admin.phone && (
                          <div>Phone: {admin.phone}</div>
                        )}
                        {admin.department && (
                          <div>Department: {admin.department}</div>
                        )}
                        {admin.temporaryPassword && (
                          <div className="flex items-center gap-2 text-amber-600">
                            <Key className="h-3 w-3" />
                            Temp Password: {admin.temporaryPassword}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {admin.canManageUsers && <Badge variant="outline" className="text-xs">Manage Users</Badge>}
                        {admin.canManagePrograms && <Badge variant="outline" className="text-xs">Manage Programs</Badge>}
                        {admin.canViewReports && <Badge variant="outline" className="text-xs">View Reports</Badge>}
                        {admin.canExportData && <Badge variant="outline" className="text-xs">Export Data</Badge>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditAdmin(index)}
                        data-testid={`button-edit-admin-${index}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteAdmin(index)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-delete-admin-${index}`}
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

      {/* Quick Start Template */}
      {admins.length === 0 && (
        <Card data-testid="card-quick-start">
          <CardHeader>
            <CardTitle>Quick Start Template</CardTitle>
            <CardDescription>
              Get started quickly with a basic administrative structure.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full p-6 h-auto flex-col"
              onClick={() => {
                const template: InstitutionAdmin = {
                  id: 'template-registrar',
                  firstName: 'Jane',
                  lastName: 'Smith',
                  email: 'registrar@university.edu',
                  role: 'registrar',
                  department: "Registrar's Office",
                  phone: '+1 (555) 123-4567',
                  active: true,
                  canManageUsers: false,
                  canManagePrograms: true,
                  canViewReports: true,
                  canExportData: true,
                  temporaryPassword: 'TempPass123',
                  mustChangePassword: true
                };
                setAdmins([template]);
              }}
              data-testid="button-template-basic"
            >
              <div className="font-medium mb-2">Basic Setup</div>
              <div className="text-sm text-muted-foreground text-center">
                Create a registrar account to get started quickly.<br />
                You can add more administrators later.
              </div>
            </Button>

            <div className="mt-4 text-center">
              <Button onClick={handleAddAdmin} data-testid="button-add-first-admin">
                <Plus className="h-4 w-4 mr-2" />
                Add First Administrator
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
          disabled={isLoading || admins.length === 0}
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