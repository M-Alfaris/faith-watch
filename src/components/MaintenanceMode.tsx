// Maintenance mode component
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Wrench, Clock, Mail } from 'lucide-react';
import { useMaintenanceConfig, useContactInfo } from '@/hooks/useSiteConfig';

interface MaintenanceModeProps {
  userIP?: string;
}

export function MaintenanceMode({ userIP }: MaintenanceModeProps) {
  const { maintenanceConfig, loading: maintenanceLoading } = useMaintenanceConfig();
  const { contactInfo, loading: contactLoading } = useContactInfo();

  if (maintenanceLoading || contactLoading) {
    return null;
  }

  if (!maintenanceConfig?.enabled) {
    return null;
  }

  // Check if user IP is allowed during maintenance
  const isAllowed = userIP && maintenanceConfig.allowed_ips.includes(userIP);

  if (isAllowed) {
    return null; // Don't show maintenance mode for allowed IPs
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
            <Wrench className="h-8 w-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            Site Under Maintenance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              {maintenanceConfig.message}
            </AlertDescription>
          </Alert>
          
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              We're currently performing scheduled maintenance to improve your experience.
              Please check back soon.
            </p>
            
            <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
              <Mail className="h-4 w-4" />
              <span>
                Need immediate assistance? Contact us at{' '}
                <a 
                  href={`mailto:${contactInfo?.support_email}`}
                  className="text-primary hover:underline"
                >
                  {contactInfo?.support_email}
                </a>
              </span>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Expected completion time: We'll be back online shortly
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Hook to check if maintenance mode is active
export function useMaintenanceMode() {
  const { maintenanceConfig, loading } = useMaintenanceConfig();
  
  return {
    isMaintenanceMode: maintenanceConfig?.enabled || false,
    maintenanceMessage: maintenanceConfig?.message || '',
    allowedIPs: maintenanceConfig?.allowed_ips || [],
    loading
  };
}

// Higher-order component to wrap pages with maintenance mode check
export function withMaintenanceMode<P extends object>(
  Component: React.ComponentType<P>
) {
  return function MaintenanceModeWrapper(props: P) {
    const { isMaintenanceMode, loading } = useMaintenanceMode();
    
    if (loading) {
      return null; // Or a loading spinner
    }
    
    if (isMaintenanceMode) {
      return <MaintenanceMode />;
    }
    
    return <Component {...props} />;
  };
}
