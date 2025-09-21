import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock,
  Activity,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface ScanStats {
  totalScanned: number;
  activeCount: number;
  removedCount: number;
  errorCount: number;
  lastScanTime: string;
}

interface RecentScan {
  timestamp: string;
  action: string;
  details: any;
  display_action: string;
}

export function ContentScannerAdmin() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanStats, setScanStats] = useState<ScanStats | null>(null);
  const [recentScans, setRecentScans] = useState<RecentScan[]>([]);
  const [currentStats, setCurrentStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScanData();
  }, []);

  const fetchScanData = async () => {
    try {
      setLoading(true);
      
      // Get scanning statistics
      const { data: stats, error: statsError } = await (supabase as any)
        .rpc('get_scanning_stats');

      if (statsError) {
        console.error('Error fetching scan stats:', statsError);
      } else {
        setCurrentStats(stats?.[0] || null);
      }

      // Get recent scanning activity from activity_logs
      const { data: scans, error: scansError } = await supabase
        .from('activity_logs')
        .select('*')
        .in('action', ['content_scan', 'content_removed'])
        .order('timestamp', { ascending: false })
        .limit(10);

      if (scansError) {
        console.error('Error fetching recent scans:', scansError);
      } else {
        // Transform the data to match RecentScan interface
        const transformedScans = (scans || []).map(scan => ({
          timestamp: scan.timestamp,
          action: scan.action,
          details: scan.details,
          display_action: scan.action === 'content_scan' ? 'Content Scan' : 'Content Removed'
        }));
        setRecentScans(transformedScans);
      }

    } catch (error) {
      console.error('Error fetching scan data:', error);
    } finally {
      setLoading(false);
    }
  };

  const triggerContentScan = async () => {
    setIsScanning(true);
    try {
      // Call the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('content-scanner', {
        body: { action: 'scan_all' }
      });

      if (error) {
        throw error;
      }

      if (data?.success) {
        setScanStats(data.stats);
        await fetchScanData(); // Refresh the data
      } else {
        throw new Error(data?.error || 'Scan failed');
      }

    } catch (error) {
      console.error('Error triggering content scan:', error);
      alert('Failed to trigger content scan: ' + (error as Error).message);
    } finally {
      setIsScanning(false);
    }
  };

  const getScanStatusColor = (action: string) => {
    switch (action) {
      case 'content_scan':
        return 'bg-blue-100 text-blue-800';
      case 'content_removed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Content Scanner</h1>
        <p className="text-muted-foreground">
          Monitor and manage automated content scanning for reported posts
        </p>
      </div>

      {/* Action Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Scanner Control</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Manually trigger a content scan to check if reported posts are still active
              </p>
              <p className="text-xs text-muted-foreground">
                This will scan all active content and update their status
              </p>
            </div>
            <Button 
              onClick={triggerContentScan} 
              disabled={isScanning}
              className="flex items-center space-x-2"
            >
              <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning...' : 'Start Scan'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Statistics */}
      {currentStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Total Content</h3>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{currentStats.total_content}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Across all platforms
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Active Content</h3>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{currentStats.active_content}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Still accessible
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Removed Content</h3>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{currentStats.deleted_content}</div>
              <div className="text-xs text-muted-foreground mt-1">
                No longer accessible
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Last Scan Results */}
      {scanStats && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5" />
              <span>Last Scan Results</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{scanStats.totalScanned}</div>
                <div className="text-sm text-muted-foreground">Total Scanned</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{scanStats.activeCount}</div>
                <div className="text-sm text-muted-foreground">Still Active</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{scanStats.removedCount}</div>
                <div className="text-sm text-muted-foreground">Removed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{scanStats.errorCount}</div>
                <div className="text-sm text-muted-foreground">Errors</div>
              </div>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">
              Last scan: {formatTimestamp(scanStats.lastScanTime)}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Recent Scanning Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentScans.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No recent scanning activity
            </p>
          ) : (
            <div className="space-y-3">
              {recentScans.map((scan, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Badge className={getScanStatusColor(scan.action)}>
                      {scan.display_action}
                    </Badge>
                    <div>
                      <div className="text-sm font-medium">
                        {scan.action === 'content_scan' 
                          ? `Scanned ${scan.details?.stats?.totalScanned || 0} items`
                          : `Content removed: ${scan.details?.url || 'Unknown'}`
                        }
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatTimestamp(scan.timestamp)}
                      </div>
                    </div>
                  </div>
                  {scan.action === 'content_scan' && scan.details?.stats && (
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center space-x-1 text-green-600">
                        <TrendingUp className="h-4 w-4" />
                        <span>{scan.details.stats.activeCount}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-red-600">
                        <TrendingDown className="h-4 w-4" />
                        <span>{scan.details.stats.removedCount}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
