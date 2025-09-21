// Scheduled content scanner - runs every hour
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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

    console.log('Starting scheduled content scan...')
    
    // Get all active content that needs scanning
    const { data: activeContent, error } = await supabaseClient
      .from('reported_content')
      .select('id, url, platform, content_status, last_scanned_at')
      .eq('content_status', 'active')
      .order('last_scanned_at', { ascending: true, nullsFirst: true })
      .limit(30) // Limit to prevent overwhelming the system

    if (error) {
      throw new Error(`Failed to fetch active content: ${error.message}`)
    }

    if (!activeContent || activeContent.length === 0) {
      console.log('No active content to scan')
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No active content to scan',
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

    const stats = {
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
        
        if (result.error) {
          stats.errorCount++
        } else if (result.isActive) {
          stats.activeCount++
        } else {
          stats.removedCount++
        }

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
        await new Promise(resolve => setTimeout(resolve, 2000))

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
          timestamp: new Date().toISOString(),
          scheduled: true
        },
        timestamp: new Date().toISOString()
      })

    console.log('Scheduled content scan completed:', stats)

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Scheduled scan completed',
        stats
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error during scheduled content scan:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

async function checkContentStatus(url: string, platform: string): Promise<any> {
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

    const isActive = determineContentStatus(response.status, platform)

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

function determineContentStatus(statusCode: number, platform: string): boolean {
  // Content is considered active if status is 200 or redirect (301/302)
  const activeStatusCodes = [200, 301, 302]
  return activeStatusCodes.includes(statusCode)
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}
