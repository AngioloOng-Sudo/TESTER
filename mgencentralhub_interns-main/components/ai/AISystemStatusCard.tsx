import React from 'react';
import { System } from '@/src/types/system';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Wrench,
  ExternalLink,
  Clock,
  Users
} from 'lucide-react';

interface SystemStatusCardProps {
  system: System;
}

export const SystemStatusCard: React.FC<SystemStatusCardProps> = ({ system }) => {
  const getStatusConfig = () => {
    if (system.isUnderMaintenance) {
      return {
        icon: <Wrench className="h-6 w-6 text-amber-500" />,
        title: 'Under Maintenance',
        description: 'This system is currently undergoing scheduled maintenance.',
        color: 'border-amber-300 bg-amber-50',
        textColor: 'text-amber-800'
      };
    }
    
    if (!system.isActive) {
      return {
        icon: <XCircle className="h-6 w-6 text-red-500" />,
        title: 'Inactive',
        description: 'This system is currently inactive.',
        color: 'border-red-300 bg-red-50',
        textColor: 'text-red-800'
      };
    }
    
    if (system.availability === 'scheduled') {
      return {
        icon: <Clock className="h-6 w-6 text-blue-500" />,
        title: 'Scheduled Maintenance',
        description: 'This system has scheduled maintenance coming up.',
        color: 'border-blue-300 bg-blue-50',
        textColor: 'text-blue-800'
      };
    }
    
    return {
      icon: <CheckCircle className="h-6 w-6 text-green-500" />,
      title: 'Operational',
      description: 'This system is running normally.',
      color: 'border-green-300 bg-green-50',
      textColor: 'text-green-800'
    };
  };

  const statusConfig = getStatusConfig();

  return (
    <Card className={`border-2 ${statusConfig.color}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div 
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: system.color + '20' }}
            >
              <span 
                className="text-2xl font-bold"
                style={{ color: system.color }}
              >
                {system.icon_name?.[0] || system.title[0]}
              </span>
            </div>
            <div>
              <CardTitle className="text-2xl">{system.title}</CardTitle>
              <CardDescription className="text-base">
                {system.category_name}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={`text-sm px-3 py-1 ${statusConfig.textColor} ${statusConfig.color.replace('border-', 'bg-').replace('300', '200')}`}>
              <div className="flex items-center gap-2">
                {statusConfig.icon}
                {statusConfig.title}
              </div>
            </Badge>
            <div className="text-sm text-gray-500">
              Availability: {system.availability}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Status Message */}
        <div className={`p-4 rounded-lg ${statusConfig.color}`}>
          <div className="flex items-start gap-3">
            {statusConfig.icon}
            <div>
              <h4 className="font-semibold mb-1">{statusConfig.title}</h4>
              <p className="text-sm">{statusConfig.description}</p>
              {system.isUnderMaintenance && (
                <p className="text-sm mt-2">
                  <strong>Note:</strong> Access may be limited during maintenance.
                </p>
              )}
            </div>
          </div>
        </div>
        
        {/* System Description */}
        <div>
          <h4 className="font-semibold mb-2 text-gray-700">Description</h4>
          <p className="text-gray-600">{system.description}</p>
        </div>
        
        {/* Access Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Department Access
            </h4>
            {system.accessDepartments.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {system.accessDepartments.map((dept) => (
                  <Badge key={dept} variant="outline" className="text-sm">
                    {dept}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">All departments</p>
            )}
          </div>
          
          <div>
            <h4 className="font-semibold mb-2 text-gray-700">Access Roles</h4>
            {system.accessRoles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {system.accessRoles.map((role) => (
                  <Badge key={role} variant="secondary" className="text-sm">
                    {role}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">All roles</p>
            )}
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between border-t pt-6">
        <div className="text-sm text-gray-500">
          System ID: {system.id}
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => navigator.clipboard.writeText(system.url)}
          >
            Copy Link
          </Button>
          <Button
            onClick={() => window.open(system.url, '_blank')}
            disabled={system.isUnderMaintenance || !system.isActive}
            className="min-w-[140px]"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            {system.isUnderMaintenance ? 'Access Limited' : 'Open System'}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};