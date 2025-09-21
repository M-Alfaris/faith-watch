import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { ExternalLink, Flag, Search, Filter, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { contentRateLimiter, reportRateLimiter } from '@/utils/rateLimiter';
import { errorMonitor } from '@/utils/errorMonitor';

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
  active: 'bg-destructive text-destructive-foreground',
  deleted: 'bg-success text-success-foreground',
};

const categoryLabels: Record<string, string> = {
  religious_hate_speech: 'Religious Hate Speech',
  islamophobic_stereotypes: 'Islamophobic Stereotypes',
  discriminatory_imagery: 'Discriminatory Imagery',
  targeted_harassment: 'Targeted Harassment',
  misinformation: 'Misinformation',
  other: 'Other',
};

// Utility function to break long words
const breakLongWords = (text: string, maxLength: number = 30): string => {
  return text.replace(new RegExp(`\\S{${maxLength},}`, 'g'), (match) => {
    return match.replace(new RegExp(`(.{${maxLength}})`, 'g'), '$1 ');
  });
};

// Description component with see more/less functionality
const DescriptionContainer: React.FC<{ description: string }> = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxLength = 150; // Characters to show before "see more"
  
  if (!description) return null;
  
  const processedDescription = breakLongWords(description);
  const shouldTruncate = processedDescription.length > maxLength;
  const displayText = isExpanded || !shouldTruncate 
    ? processedDescription 
    : processedDescription.substring(0, maxLength) + '...';

  return (
    <div className="space-y-2 max-w-full">
      <div className="bg-gray-50 dark:bg-gray-800 rounded-md p-3 border">
        <p className="text-sm text-muted-foreground break-words hyphens-auto overflow-wrap-anywhere">
          {displayText}
        </p>
      </div>
      {shouldTruncate && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="h-auto p-0 text-xs text-blue-600 hover:text-blue-800 hover:bg-transparent"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="h-3 w-3 mr-1" />
              See less
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3 mr-1" />
              See more
            </>
          )}
        </Button>
      )}
    </div>
  );
};

export function PublicDashboard() {
  const [content, setContent] = useState<ReportedContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showingAllContent, setShowingAllContent] = useState(false);
  const [updatingReports, setUpdatingReports] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  // Fetch approved content from database
  useEffect(() => {
    const fetchContent = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check rate limit for content fetching
        const clientId = `content-fetch-${Date.now()}`;
        const rateLimitResult = contentRateLimiter.isAllowed(clientId);
        
        if (!rateLimitResult.allowed) {
          throw new Error(`Rate limit exceeded. Please try again in ${Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)} seconds.`);
        }
        
        // First try to get approved content
        let { data, error } = await supabase
          .from('reported_content')
          .select('*')
          .eq('review_status', 'approved')
          .order('created_at', { ascending: false });

        // If no approved content found, check what review_status values exist
        if (!error && (!data || data.length === 0)) {
          // No approved content found, checking all review_status values
          
          // Get all content to see what review_status values exist
          const { data: allContent, error: allError } = await supabase
            .from('reported_content')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);
          
          if (!allError && allContent && allContent.length > 0) {
              // Get unique review status values
              const uniqueStatuses = [...new Set(allContent.map(item => item.review_status))];
            
            // If there's content but no 'approved' status, show all content for now
            // This ensures the dashboard doesn't appear empty
            data = allContent;
            setShowingAllContent(true);
          }
        }

        if (error) throw error;

        // Debug info removed for production
        
        // Debug: Check what review_status values exist in the database
        const { data: allData, error: allError } = await supabase
          .from('reported_content')
          .select('id, review_status, title, content_status, created_at')
          .order('created_at', { ascending: false })
          .limit(20);
        
        if (!allError) {
          // Debug info removed for production
          const statusCounts = allData?.reduce((acc, item) => {
            acc[item.review_status] = (acc[item.review_status] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          
          // Check if there are any records with different review_status values
          const uniqueStatuses = [...new Set(allData?.map(item => item.review_status) || [])];
        } else {
          // Error handling moved to error monitor
        }
        
        setContent(data || []);
      } catch (err) {
        // Error logging handled by error monitor
        await errorMonitor.logDatabaseError(
          err instanceof Error ? err : new Error(String(err)),
          'SELECT',
          'reported_content',
          {
            severity: 'high',
            action: 'fetch_content',
            metadata: { error: String(err) }
          }
        );
        setError('Failed to load content. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  const handleReport = async (contentId: string, url: string) => {
    // Add to updating set to show loading state
    setUpdatingReports(prev => new Set(prev).add(contentId));

    try {
      // Check rate limit for report submissions
      const clientId = `report-${contentId}-${Date.now()}`;
      const rateLimitResult = reportRateLimiter.isAllowed(clientId);
      
      if (!rateLimitResult.allowed) {
        throw new Error(`Rate limit exceeded. Please try again in ${Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)} seconds.`);
      }
      // Increment the report count in the database
      const { data: newCount, error: countError } = await (supabase as any)
        .rpc('increment_report_count', { content_id: contentId });

      if (countError) {
        
        // Fallback: Try direct update if RPC fails
        const currentItem = content.find(item => item.id === contentId);
        if (currentItem) {
          const { data: updateData, error: updateError } = await supabase
            .from('reported_content')
            .update({ 
              report_count: currentItem.report_count + 1,
              updated_at: new Date().toISOString()
            })
            .eq('id', contentId)
            .select('report_count')
            .single();
          
          if (!updateError && updateData) {
            setContent(prevContent => 
              prevContent.map(item => 
                item.id === contentId 
                  ? { ...item, report_count: updateData.report_count }
                  : item
              )
            );
          }
        }
      } else {
        
        // If the function returned 0, increment locally as fallback
        const actualNewCount = (newCount && newCount > 0) ? newCount : 
          (content.find(item => item.id === contentId)?.report_count || 0) + 1;
        
        // Update the local state to reflect the new count
        setContent(prevContent => 
          prevContent.map(item => 
            item.id === contentId 
              ? { ...item, report_count: actualNewCount }
              : item
          )
        );
      }

      // Log the report click (optional, don't block on errors)
      try {
        const { error: logError } = await (supabase as any)
          .rpc('log_report_click', { 
            content_id: contentId,
            user_ip: null // We don't have access to user IP in the browser
          });

        if (logError) {
        }
      } catch (logErr) {
      }

    } catch (error) {
      await errorMonitor.logApiError(
        error instanceof Error ? error : new Error(String(error)),
        'handleReport',
        'POST',
        undefined,
        {
          severity: 'medium',
          action: 'report_content',
          metadata: { contentId, url }
        }
      );
    } finally {
      // Remove from updating set
      setUpdatingReports(prev => {
        const newSet = new Set(prev);
        newSet.delete(contentId);
        return newSet;
      });
    }

    // Open the content URL in a new tab so users can view and report on the original platform
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const filteredAndSortedContent = useMemo(() => {
    
    let filtered = content.filter(item => {
      const matchesSearch = searchTerm === '' || 
        (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesPlatform = platformFilter === 'all' || item.platform === platformFilter;
      
      // Handle status filtering - including review_status when showing all content
      let matchesStatus = true;
      if (statusFilter === 'all') {
        matchesStatus = true;
      } else if (statusFilter === 'approved') {
        matchesStatus = item.review_status === 'approved';
      } else {
        matchesStatus = item.content_status === statusFilter;
      }
      
      const matchesCategory = categoryFilter === 'all' || item.violation_category === categoryFilter;

      const passes = matchesSearch && matchesPlatform && matchesStatus && matchesCategory;
      
      if (!passes) {
        // Item filtered out
        return false;
      }

      return passes;
    });
    

    // Sort the filtered content
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'most-reported':
          return b.report_count - a.report_count;
        case 'least-reported':
          return a.report_count - b.report_count;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchTerm, platformFilter, statusFilter, categoryFilter, sortBy, content]);

  // Calculate stats for filtered content
  const filteredStats = useMemo(() => {
    const active = filteredAndSortedContent.filter(item => item.content_status === 'active').length;
    const deleted = filteredAndSortedContent.filter(item => item.content_status === 'deleted').length;
    return {
      total: filteredAndSortedContent.length,
      active,
      deleted
    };
  }, [filteredAndSortedContent]);

  // Show loading state
  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading content...</span>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Content Dashboard</h1>
          <p className="text-muted-foreground mb-4">
            Community-reported Islamophobic content across social media platforms
          </p>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-destructive">
                <p className="mb-4">{error}</p>
                <Button onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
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
        {showingAllContent && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Note:</strong> Showing all content as no approved content was found. 
              This may include content that hasn't been reviewed yet.
            </p>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Total Content</h3>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{filteredStats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Still Active</h3>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{filteredStats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Content Removed</h3>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{filteredStats.deleted}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters Section */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-4 w-4" />
            <span className="font-medium">Filters</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Platform Filter */}
            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                {Object.entries(platformLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Still Active</SelectItem>
                <SelectItem value="deleted">Removed</SelectItem>
                {showingAllContent && (
                  <SelectItem value="approved">Approved Only</SelectItem>
                )}
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.entries(categoryLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort Options */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="most-reported">Most Reported</SelectItem>
                <SelectItem value="least-reported">Least Reported</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content List */}
      <div className="space-y-4">
        {filteredAndSortedContent.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground">
                No content matches your current filters.
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedContent.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground mb-2 break-words hyphens-auto overflow-wrap-anywhere">
                      {breakLongWords(item.title || 'Untitled Content')}
                      </h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="outline" className="flex-shrink-0">
                        {platformLabels[item.platform] || item.platform}
                      </Badge>
                      <Badge className={`flex-shrink-0 ${statusColors[item.content_status] || 'bg-muted'}`}>
                        {item.content_status === 'active' ? 'Still Active' : 'Removed'}
                      </Badge>
                      {showingAllContent && (
                        <Badge 
                          variant="outline" 
                          className={`flex-shrink-0 ${
                            item.review_status === 'approved' 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : item.review_status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                              : 'bg-red-100 text-red-800 border-red-200'
                          }`}
                        >
                          {item.review_status === 'approved' ? 'Approved' : 
                           item.review_status === 'pending' ? 'Pending' : 
                           item.review_status === 'rejected' ? 'Rejected' : 
                           item.review_status || 'Unknown'}
                        </Badge>
                      )}
                    </div>
                    </div>
                  </div>
                
                <div className="w-full">
                  <DescriptionContainer description={item.description || 'No description available'} />
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-3">
                    <span>• {categoryLabels[item.violation_category] || item.violation_category}</span>
                    <span>• {new Date(item.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Button
                        variant="outline"
                        size="sm"
                      onClick={() => window.open(item.url, '_blank', 'noopener,noreferrer')}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View Content
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                      onClick={() => handleReport(item.id, item.url)}
                      disabled={updatingReports.has(item.id)}
                      title="Opens the content on its original platform where you can report it"
                    >
                      {updatingReports.has(item.id) ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                        <Flag className="h-4 w-4 mr-1" />
                          Report on Platform ({item.report_count})
                        </>
                      )}
                      </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
        )}
      </div>
    </div>
  );
}