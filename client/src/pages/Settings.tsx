import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState } from "react";

export default function Settings() {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [gradeAlerts, setGradeAlerts] = useState(true);
  const [progressUpdates, setProgressUpdates] = useState(false);

  const handleSaveSettings = () => {
    console.log('Save settings triggered');
  };

  const handleExportData = () => {
    console.log('Export data triggered');
  };

  return (
    <div className="p-6 space-y-6 slide-up">
      <div>
        <h1 className="text-2xl font-bold gradient-text" data-testid="heading-settings">Settings</h1>
        <p className="text-muted-foreground">Manage your account preferences and system settings</p>
      </div>

      {/* Profile Settings */}
      <Card data-testid="card-profile-settings" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first-name">First Name</Label>
              <Input 
                id="first-name" 
                defaultValue="Alex" 
                data-testid="input-first-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last-name">Last Name</Label>
              <Input 
                id="last-name" 
                defaultValue="Johnson" 
                data-testid="input-last-name"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input 
              id="email" 
              type="email" 
              defaultValue="alex.johnson@university.edu" 
              data-testid="input-email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expected-graduation">Expected Graduation</Label>
            <Select defaultValue="spring-2026">
              <SelectTrigger data-testid="select-graduation">
                <SelectValue placeholder="Select graduation semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fall-2025">Fall 2025</SelectItem>
                <SelectItem value="spring-2026">Spring 2026</SelectItem>
                <SelectItem value="summer-2026">Summer 2026</SelectItem>
                <SelectItem value="fall-2026">Fall 2026</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Academic Settings */}
      <Card data-testid="card-academic-settings" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle>Academic Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="default-semester">Default Semester View</Label>
            <Select defaultValue="current">
              <SelectTrigger data-testid="select-default-semester">
                <SelectValue placeholder="Select default semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Semester</SelectItem>
                <SelectItem value="next">Next Semester</SelectItem>
                <SelectItem value="all">All Semesters</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="gpa-scale">GPA Scale</Label>
            <Select defaultValue="4.0">
              <SelectTrigger data-testid="select-gpa-scale">
                <SelectValue placeholder="Select GPA scale" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4.0">4.0 Scale</SelectItem>
                <SelectItem value="100">100 Point Scale</SelectItem>
                <SelectItem value="letter">Letter Grades Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card data-testid="card-notification-settings" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive general notifications via email
              </p>
            </div>
            <Switch 
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
              data-testid="switch-email-notifications"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Grade Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when new grades are posted
              </p>
            </div>
            <Switch 
              checked={gradeAlerts}
              onCheckedChange={setGradeAlerts}
              data-testid="switch-grade-alerts"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Progress Updates</Label>
              <p className="text-sm text-muted-foreground">
                Weekly progress reports and degree completion updates
              </p>
            </div>
            <Switch 
              checked={progressUpdates}
              onCheckedChange={setProgressUpdates}
              data-testid="switch-progress-updates"
            />
          </div>
        </CardContent>
      </Card>

      {/* Appearance Settings */}
      <Card data-testid="card-appearance-settings" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Theme</Label>
              <p className="text-sm text-muted-foreground">
                Choose your interface appearance
              </p>
            </div>
            <ThemeToggle />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card data-testid="card-data-management" className="card-hover hover-elevate">
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Export Academic Data</Label>
              <p className="text-sm text-muted-foreground">
                Download your complete academic records and progress data
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleExportData}
              data-testid="button-export-data"
            >
              Export Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSaveSettings}
          data-testid="button-save-settings"
        >
          Save Settings
        </Button>
      </div>
    </div>
  );
}