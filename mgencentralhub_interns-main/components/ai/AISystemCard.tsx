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
  ExternalLink, 
  AlertTriangle, 
  CheckCircle, 
  Wrench 
} from 'lucide-react';

interface SystemCardProps {
  system: System;
  compact?: boolean;
}

export const SystemCard: React.FC<SystemCardProps> = ({ system, compact = false }) => {
  const getStatusIcon = () => {
    if (system.isUnderMaintenance) {
      return <Wrench className="h-4 w-4 text-amber-500" />;
    }
    if (system.isActive) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    return <AlertTriangle className="h-4 w-4 text-red-500" />;
  };

  const getStatusText = () => {
    if (system.isUnderMaintenance) {
      return 'Under Maintenance';
    }
    if (system.isActive) {
      return 'Active';
    }
    return 'Inactive';
  };

  const getStatusColor = () => {
    if (system.isUnderMaintenance) {
      return 'bg-amber-100 text-amber-800 border-amber-300';
    }
    if (system.isActive) {
      return 'bg-green-100 text-green-800 border-green-300';
    }
    return 'bg-red-100 text-red-800 border-red-300';
  };

  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div 
                className="w-8 h-8 rounded-md flex items-center justify-center"
                style={{ backgroundColor: system.color + '20' }}
              >
                <span 
                  className="text-sm font-semibold"
                  style={{ color: system.color }}
                >
                  {system.icon_name?.[0] || system.title[0]}
                </span>
              </div>
              <CardTitle className="text-sm">{system.title}</CardTitle>
            </div>
            <Badge className={`text-xs ${getStatusColor()}`}>
              {getStatusText()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <CardDescription className="text-xs line-clamp-2">
            {system.description}
          </CardDescription>
        </CardContent>
        <CardFooter className="pt-0">
          <Button 
            size="sm" 
            variant="outline" 
            className="w-full text-xs"
            onClick={() => window.open(system.url, '_blank')}
            disabled={system.isUnderMaintenance || !system.isActive}
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            {system.isUnderMaintenance ? 'Access Limited' : 'Open System'}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-all duration-200">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: system.color + '20' }}
            >
              <span 
                className="text-xl font-bold"
                style={{ color: system.color }}
              >
                {system.icon_name?.[0] || system.title[0]}
              </span>
            </div>
            <div>
              <CardTitle className="text-lg">{system.title}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                {/* <Badge variant="outline" className="text-xs">
                  {system.category_name}
                </Badge> */}
                <Badge className={`${getStatusColor()} flex items-center gap-1`}>
                  {getStatusIcon()}
                  {getStatusText()}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-sm mb-4">
          {system.description}
        </CardDescription>
        
        {(system.accessDepartments ?? []).length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-medium text-gray-500 mb-1">Departments:</p>
            <div className="flex flex-wrap gap-1">
              {(system.accessDepartments ?? []).slice(0, 3).map((dept) => (
                <span 
                  key={dept}
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                >
                  {dept}
                </span>
              ))}
              {(system.accessDepartments ?? []).length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  +{(system.accessDepartments ?? []).length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="text-xs text-gray-500">
          Availability: {system.availability}
        </div>
        <Button
          onClick={() => window.open(system.url, '_blank')}
          disabled={system.isUnderMaintenance || !system.isActive}
          variant={system.isUnderMaintenance ? "secondary" : "default"}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          {system.isUnderMaintenance ? 'Maintenance Mode' : 'Open System'}
        </Button>
      </CardFooter>
    </Card>
  );
};