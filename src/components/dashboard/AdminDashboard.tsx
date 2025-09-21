import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ExternalLink, Flag, Search, Filter, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface ReportedContent {
  id: string;
  url: string;
  platform: string;
  title?: string;
  description?: string;
  violation_category?: string;
  language?: string;
  country?: string;
  content_type?: string;
  review_status: string;
  content_status: string;
  report_count: number;
  created_at: string;
  screenshot_url?: string;
  last_scanned_at?: string;
  scan_count?: number;
  scan_error?: string;
  additional_context?: string;
  human_review_notes?: string;
  is_islamophobic?: boolean;
  llm_analysis?: any;
  llm_confidence?: number;
  reviewed_at?: string;
  reviewed_by?: string;
  submitter_ip?: string | null;
  updated_at?: string;
}

interface DashboardStats {
  total: number;
  pending: number;
  verified: number;
  removed: number;
  active: number;
  deleted: number;
  unknown: number;
  lastScanTime?: string;
}

const platformLabels: Record<string, string> = {
  facebook: 'Facebook',
  twitter: 'Twitter/X',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  reddit: 'Reddit',
  other: 'Other',
};

const statusColors: Record<string, string> = {
  pending: 'bg-warning text-warning-foreground',
  approved: 'bg-success text-success-foreground',
  rejected: 'bg-destructive text-destructive-foreground',
  removed: 'bg-success text-success-foreground',
  deleted: 'bg-success text-success-foreground',
};

const contentStatusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  deleted: 'bg-red-100 text-red-800',
  unknown: 'bg-gray-100 text-gray-800',
};

const contentStatusLabels: Record<string, string> = {
  active: 'Active',
  deleted: 'Removed',
  unknown: 'Unknown',
};

const violationLabels: Record<string, string> = {
  religious_hate_speech: 'Religious Hate Speech',
  islamophobic_stereotypes: 'Islamophobic Stereotypes',
  anti_muslim_discrimination: 'Anti-Muslim Discrimination',
  violent_threats: 'Violent Threats',
  misinformation_about_islam: 'Misinformation about Islam',
  cultural_appropriation_mockery: 'Cultural Appropriation/Mockery',
  other: 'Other',
};

export function AdminDashboard() {
  const [content, setContent] = useState<ReportedContent[]>([]);
  const [filteredContent, setFilteredContent] = useState<ReportedContent[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ 
    total: 0, 
    pending: 0, 
    verified: 0, 
    removed: 0, 
    active: 0, 
    deleted: 0, 
    unknown: 0 
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [contentStatusFilter, setContentStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchContent();
  }, []);

  useEffect(() => {
    filterContent();
  }, [content, searchTerm, platformFilter, statusFilter, contentStatusFilter]);

  const fetchContent = async () => {
    try {
      // Fetch content with pagination for better performance
      const { data, error } = await supabase
        .from('reported_content')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000); // Limit to prevent memory issues

      if (error) throw error;

      setContent(data || []);
      
      // Calculate stats efficiently
      const total = data?.length || 0;
      const pending = data?.filter(item => item.review_status === 'pending').length || 0;
      const verified = data?.filter(item => item.review_status === 'approved').length || 0;
      const removed = data?.filter(item => item.content_status === 'deleted').length || 0;
      const active = data?.filter(item => item.content_status === 'active').length || 0;
      const deleted = data?.filter(item => item.content_status === 'deleted').length || 0;
      const unknown = data?.filter(item => item.content_status === 'unknown').length || 0;
      
      setStats({ 
        total, 
        pending, 
        verified, 
        removed, 
        active, 
        deleted, 
        unknown,
        lastScanTime: data?.[0]?.last_scanned_at
      });
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterContent = () => {
    let filtered = content;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.url.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (platformFilter !== 'all') {
      filtered = filtered.filter(item => item.platform === platformFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => item.review_status === statusFilter);
    }

    if (contentStatusFilter !== 'all') {
      filtered = filtered.filter(item => item.content_status === contentStatusFilter);
    }

    setFilteredContent(filtered);
    setCurrentPage(1);
  };

  const handleReport = async (contentId: string) => {
    try {
      const { error } = await supabase
        .from('user_reports')
        .insert({
          content_id: contentId,
          reporter_ip: null, // Will be handled by backend
        });

      if (error) throw error;

      console.log('Report submitted successfully');

      // Refresh content to update report count
      fetchContent();
    } catch (error) {
      console.error('Error reporting content:', error);
    }
  };

  const paginatedContent = filteredContent.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredContent.length / itemsPerPage);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Content Dashboard</h1>
        <p className="text-muted-foreground">
          Community-reported Islamophobic content across social media platforms
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Total Reports</h3>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Pending Review</h3>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Verified Cases</h3>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{stats.verified}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Content Status</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-green-600">Active:</span>
                <span className="font-medium">{stats.active}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-red-600">Removed:</span>
                <span className="font-medium">{stats.deleted}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Unknown:</span>
                <span className="font-medium">{stats.unknown}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, description, or URL..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Platforms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                {Object.entries(platformLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Verified</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={contentStatusFilter} onValueChange={setContentStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Content Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Content</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="deleted">Removed</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content List */}
      <div className="space-y-4">
        {paginatedContent.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground mb-1">
                        {item.title || 'Untitled Content'}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 ml-4">
                      <Badge variant="outline">
                        {platformLabels[item.platform] || item.platform}
                      </Badge>
                      <Badge className={statusColors[item.review_status] || 'bg-muted'}>
                        {item.review_status}
                      </Badge>
                      <Badge className={contentStatusColors[item.content_status] || 'bg-gray-100 text-gray-800'}>
                        {contentStatusLabels[item.content_status] || item.content_status}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-3">
                    {item.violation_category && (
                      <span>• {violationLabels[item.violation_category] || item.violation_category}</span>
                    )}
                    {item.language && <span>• {item.language}</span>}
                    {item.content_type && <span>• {item.content_type}</span>}
                    <span>• {new Date(item.created_at).toLocaleDateString()}</span>
                    {item.last_scanned_at && (
                      <span>• Last scanned: {new Date(item.last_scanned_at).toLocaleDateString()}</span>
                    )}
                    {item.scan_count && item.scan_count > 0 && (
                      <span>• Scanned {item.scan_count} times</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(item.url, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View Content
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleReport(item.id)}
                      >
                        <Flag className="h-4 w-4 mr-1" />
                        Report This ({item.report_count})
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2 mt-8">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {filteredContent.length === 0 && !loading && (
        <Card className="mt-8">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">No content found matching your filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}