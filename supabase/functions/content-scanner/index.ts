// Supabase Edge Function for content scanning
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ContentScanResult {
  id: string;
  url: string;
  platform: string;
  isActive: boolean;
  statusCode?: number;
  error?: string;
  scannedAt: string;
}

interface ScanStats {
  totalScanned: number;
  activeCount: number;
  removedCount: number;
  errorCount: number;
  lastScanTime: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { action } = await req.json()

    switch (action) {
      case 'scan_all':
        return await scanAllContent(supabaseClient)
      
      case 'scan_single':
        const { contentId } = await req.json()
        return await scanSingleContent(supabaseClient, contentId)
      
      case 'get_stats':
        return await getScanStats(supabaseClient)
      
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
    }

  } catch (error) {
    console.error('Content scanner error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

async function scanAllContent(supabaseClient: any): Promise<Response> {
  try {
    console.log('Starting content scan...')
    
    // Get all active content that needs scanning
    const { data: activeContent, error } = await supabaseClient
      .from('reported_content')
      .select('id, url, platform, content_status, last_scanned_at')
      .eq('content_status', 'active')
      .order('last_scanned_at', { ascending: true, nullsFirst: true })
      .limit(50) // Limit to prevent overwhelming the system

    if (error) {
      throw new Error(`Failed to fetch active content: ${error.message}`)
    }

    if (!activeContent || activeContent.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          stats: {
            totalScanned: 0,
            activeCount: 0,
            removedCount: 0,
            errorCount: 0,
            lastScanTime: new Date().toISOString()
          }
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Scanning ${activeContent.length} active content items...`)

    const results: ContentScanResult[] = []
    const stats: ScanStats = {
      totalScanned: activeContent.length,
      activeCount: 0,
      removedCount: 0,
      errorCount: 0,
      lastScanTime: new Date().toISOString()
    }

    // Process content in batches
    for (const content of activeContent) {
      try {
        const result = await checkContentStatus(content.url, content.platform)
        result.id = content.id
        
        if (result.error) {
          stats.errorCount++
        } else if (result.isActive) {
          stats.activeCount++
        } else {
          stats.removedCount++
        }

        results.push(result)

        // Update database
        const newStatus = result.isActive ? 'active' : 'deleted'
        await supabaseClient
          .from('reported_content')
          .update({
            content_status: newStatus,
            last_scanned_at: result.scannedAt,
            scan_error: result.error || null
          })
          .eq('id', content.id)

        // Add delay between requests to be respectful
        await new Promise(resolve => setTimeout(resolve, 1000))

      } catch (error) {
        console.error(`Error scanning content ${content.id}:`, error)
        stats.errorCount++
      }
    }

    // Log scan activity
    await supabaseClient
      .from('activity_logs')
      .insert({
        action: 'content_scan',
        details: {
          stats,
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      })

    console.log('Content scan completed:', stats)

    return new Response(
      JSON.stringify({
        success: true,
        stats,
        results: results.slice(0, 10) // Return first 10 results for debugging
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error during content scan:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

async function scanSingleContent(supabaseClient: any, contentId: string): Promise<Response> {
  try {
    // Get content details
    const { data: content, error } = await supabaseClient
      .from('reported_content')
      .select('id, url, platform, content_status')
      .eq('id', contentId)
      .single()

    if (error || !content) {
      return new Response(
        JSON.stringify({ error: 'Content not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check content status
    const result = await checkContentStatus(content.url, content.platform)
    result.id = content.id

    // Update database
    const newStatus = result.isActive ? 'active' : 'deleted'
    await supabaseClient
      .from('reported_content')
      .update({
        content_status: newStatus,
        last_scanned_at: result.scannedAt,
        scan_error: result.error || null
      })
      .eq('id', contentId)

    return new Response(
      JSON.stringify({
        success: true,
        result
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error scanning single content:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

async function getScanStats(supabaseClient: any): Promise<Response> {
  try {
    // Get recent scan activity
    const { data: recentScans, error } = await supabaseClient
      .from('activity_logs')
      .select('details, timestamp')
      .eq('action', 'content_scan')
      .order('timestamp', { ascending: false })
      .limit(10)

    if (error) {
      throw new Error(`Failed to fetch scan stats: ${error.message}`)
    }

    // Get current content status counts
    const { data: statusCounts, error: countError } = await supabaseClient
      .from('reported_content')
      .select('content_status')
      .not('content_status', 'is', null)

    if (countError) {
      throw new Error(`Failed to fetch status counts: ${countError.message}`)
    }

    const currentStats = {
      active: statusCounts?.filter(c => c.content_status === 'active').length || 0,
      deleted: statusCounts?.filter(c => c.content_status === 'deleted').length || 0,
      unknown: statusCounts?.filter(c => c.content_status === 'unknown').length || 0
    }

    return new Response(
      JSON.stringify({
        success: true,
        recentScans: recentScans || [],
        currentStats
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error getting scan stats:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

async function checkContentStatus(url: string, platform: string): Promise<ContentScanResult> {
  try {
    // Validate URL
    if (!isValidUrl(url)) {
      return {
        id: '',
        url,
        platform,
        isActive: false,
        error: 'Invalid URL format',
        scannedAt: new Date().toISOString()
      }
    }

    // Make HTTP request
    const response = await fetch(url, {
      method: 'HEAD',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FaithWatchBot/1.0; +https://faithwatch.org/bot)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Connection': 'keep-alive'
      },
      redirect: 'follow'
    })

    const isActive = await determineContentStatus(response, platform, url)

    return {
      id: '',
      url,
      platform,
      isActive,
      statusCode: response.status,
      scannedAt: new Date().toISOString()
    }

  } catch (error) {
    return {
      id: '',
      url,
      platform,
      isActive: false,
      error: error.message,
      scannedAt: new Date().toISOString()
    }
  }
}

async function determineContentStatus(response: Response, platform: string, url: string): Promise<boolean> {
  // Content is considered active if status is 200 or redirect (301/302)
  const activeStatusCodes = [200, 301, 302]
  
  // If status code is not in active range, content is definitely unavailable
  if (!activeStatusCodes.includes(response.status)) {
    return false
  }

  // For 200 status codes, we need to analyze the content for platform-specific patterns
  if (response.status === 200) {
    return await analyzeContentAvailability(response, platform, url)
  }

  // For redirects, consider active (content moved but exists)
  return true
}

async function analyzeContentAvailability(response: Response, platform: string, url: string): Promise<boolean> {
  try {
    // Get the content text for analysis
    const content = await response.text()
    
    // Platform-specific content analysis
    switch (platform) {
      case 'facebook':
        return analyzeFacebookContent(content, url)
      
      case 'twitter':
      case 'x':
        return analyzeTwitterContent(content, url)
      
      case 'instagram':
        return analyzeInstagramContent(content, url)
      
      case 'youtube':
        return analyzeYouTubeContent(content, url)
      
      case 'tiktok':
        return analyzeTikTokContent(content, url)
      
      case 'linkedin':
        return analyzeLinkedInContent(content, url)
      
      case 'reddit':
        return analyzeRedditContent(content, url)
      
      default:
        // Default: consider active if status is 200 and no obvious error patterns
        return analyzeGenericContent(content)
    }
  } catch (error) {
    console.error('Error analyzing content:', error)
    // If we can't analyze content, assume it's active (conservative approach)
    return true
  }
}

function analyzeFacebookContent(content: string, url: string): boolean {
  // Check for Facebook-specific unavailable content patterns
  const unavailablePatterns = [
    /This content isn't available right now/i,
    /This content is no longer available/i,
    /Sorry, this page isn't available/i,
    /This page is no longer available/i,
    /This account has been suspended/i,
    /Account Suspended/i,
    /This account is no longer available/i,
    /This profile is private/i,
    /Private Account/i,
    /This content is private/i,
    /This content has been deleted/i,
    /Content Removed/i,
    /This page has been deleted/i,
    /Page Removed/i,
    /This account has been deleted/i,
    /Account Removed/i,
    /This profile has been deleted/i,
    /Profile Removed/i,
    /temporarily unavailable/i,
    /Temporarily Unavailable/i,
    /access restricted/i,
    /Access Restricted/i,
    /content blocked/i,
    /Content Blocked/i,
    /profile suspended/i,
    /Profile Suspended/i,
    /page suspended/i,
    /Page Suspended/i,
    /account restricted/i,
    /Account Restricted/i,
    /content removed/i,
    /Content Removed/i,
    /page removed/i,
    /Page Removed/i,
    /account removed/i,
    /Account Removed/i,
    /profile removed/i,
    /Profile Removed/i,
    /content deleted/i,
    /Content Deleted/i,
    /page deleted/i,
    /Page Deleted/i,
    /account deleted/i,
    /Account Deleted/i,
    /profile deleted/i,
    /Profile Deleted/i
  ]

  // Check for login required patterns (also indicates content might be unavailable)
  const loginRequiredPatterns = [
    /You must log in to continue/i,
    /Log Into Facebook/i,
    /Log in to Facebook/i
  ]

  // Check for specific error page indicators
  const errorPagePatterns = [
    /CometErrorRoot/i,
    /This content isn't available right now.*When this happens/i
  ]

  // If any unavailable pattern is found, content is not available
  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`Facebook content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  // Check for error page patterns (more specific than generic "Content Not Found")
  for (const pattern of errorPagePatterns) {
    if (pattern.test(content)) {
      console.log(`Facebook error page detected: ${pattern.source}`)
      return false
    }
  }

  // If login is required, we can't determine availability, so assume it's available
  // (conservative approach - don't mark as deleted just because login is required)
  for (const pattern of loginRequiredPatterns) {
    if (pattern.test(content)) {
      console.log(`Facebook login required detected: ${pattern.source}`)
      return true // Assume available but requires login
    }
  }

  // Check for positive indicators that content is available
  const availablePatterns = [
    /window\.__INITIAL_STATE__/i,
    /profile.*timeline/i,
    /posts.*timeline/i,
    /Facebook.*Welcome/i,
    /Sign up for Facebook/i
  ]

  // If we find positive indicators, content is likely available
  for (const pattern of availablePatterns) {
    if (pattern.test(content)) {
      console.log(`Facebook content available indicator: ${pattern.source}`)
      return true
    }
  }

  // If no patterns found, assume content is available (conservative approach)
  return true
}

function analyzeTwitterContent(content: string, url: string): boolean {
  const unavailablePatterns = [
    /This Tweet is unavailable/i,
    /Tweet unavailable/i,
    /This account has been suspended/i,
    /Account suspended/i,
    /This account no longer exists/i,
    /Account no longer exists/i,
    /This Tweet has been deleted/i,
    /Tweet deleted/i,
    /This Tweet is from a suspended account/i,
    /Tweet from suspended account/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`Twitter content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function analyzeInstagramContent(content: string, url: string): boolean {
  const unavailablePatterns = [
    /Sorry, this page isn't available/i,
    /Page not available/i,
    /This account is private/i,
    /Account is private/i,
    /This account has been suspended/i,
    /Account suspended/i,
    /This account no longer exists/i,
    /Account no longer exists/i,
    /This post has been deleted/i,
    /Post deleted/i,
    /This post is no longer available/i,
    /Post no longer available/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`Instagram content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function analyzeYouTubeContent(content: string, url: string): boolean {
  const unavailablePatterns = [
    /This video is unavailable/i,
    /Video unavailable/i,
    /This video has been removed/i,
    /Video removed/i,
    /This video is private/i,
    /Video is private/i,
    /This video is no longer available/i,
    /Video no longer available/i,
    /This channel has been terminated/i,
    /Channel terminated/i,
    /This channel has been suspended/i,
    /Channel suspended/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`YouTube content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function analyzeTikTokContent(content: string, url: string): boolean {
  const unavailablePatterns = [
    /This video is unavailable/i,
    /Video unavailable/i,
    /This video has been removed/i,
    /Video removed/i,
    /This video is private/i,
    /Video is private/i,
    /This video is no longer available/i,
    /Video no longer available/i,
    /This account has been suspended/i,
    /Account suspended/i,
    /This account no longer exists/i,
    /Account no longer exists/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`TikTok content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function analyzeLinkedInContent(content: string, url: string): boolean {
  const unavailablePatterns = [
    /This post is no longer available/i,
    /Post no longer available/i,
    /This post has been deleted/i,
    /Post deleted/i,
    /This post is private/i,
    /Post is private/i,
    /This account has been suspended/i,
    /Account suspended/i,
    /This account no longer exists/i,
    /Account no longer exists/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`LinkedIn content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function analyzeRedditContent(content: string, url: string): boolean {
  const unavailablePatterns = [
    /This post has been deleted/i,
    /Post deleted/i,
    /This post is no longer available/i,
    /Post no longer available/i,
    /This post has been removed/i,
    /Post removed/i,
    /This post is private/i,
    /Post is private/i,
    /This subreddit has been banned/i,
    /Subreddit banned/i,
    /This subreddit is private/i,
    /Subreddit is private/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`Reddit content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function analyzeGenericContent(content: string): boolean {
  const unavailablePatterns = [
    /not found/i,
    /not available/i,
    /no longer available/i,
    /has been deleted/i,
    /has been removed/i,
    /is private/i,
    /has been suspended/i,
    /no longer exists/i,
    /temporarily unavailable/i,
    /access restricted/i,
    /content blocked/i
  ]

  for (const pattern of unavailablePatterns) {
    if (pattern.test(content)) {
      console.log(`Generic content unavailable detected: ${pattern.source}`)
      return false
    }
  }

  return true
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}
