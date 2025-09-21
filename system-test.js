// Comprehensive System Test for FaithWatch
import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://cbbbkbapvfpdlbnmiwue.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNiYmJrYmFwdmZwZGxibm1pd3VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzY0OTQ4NzMsImV4cCI6MjA1MjA3MDg3M30.8Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q7Q';

const supabase = createClient(supabaseUrl, supabaseKey);

// Test results storage
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

function logTest(testName, status, message = '', details = {}) {
  testResults.total++;
  if (status === 'PASS') {
    testResults.passed++;
    console.log(`✅ ${testName}: ${message}`);
  } else {
    testResults.failed++;
    console.log(`❌ ${testName}: ${message}`);
  }
  
  testResults.details.push({
    name: testName,
    status,
    message,
    details,
    timestamp: new Date().toISOString()
  });
}

async function testConfigurationSystem() {
  console.log('\n🔧 Testing Configuration System...\n');
  
  try {
    // Test 1: Check if config file exists
    const configPath = path.join(process.cwd(), 'config', 'site.yaml');
    if (fs.existsSync(configPath)) {
      logTest('Config File Exists', 'PASS', 'site.yaml found');
      
      // Test 2: Check YAML syntax
      const yaml = await import('js-yaml');
      const configContent = fs.readFileSync(configPath, 'utf8');
      try {
        const config = yaml.load(configContent);
        logTest('YAML Syntax Valid', 'PASS', 'Configuration file is valid YAML');
        
        // Test 3: Check required sections
        const requiredSections = ['site', 'seo', 'indexing', 'content', 'security', 'analytics', 'payments', 'database', 'email', 'social_media', 'legal', 'development', 'maintenance'];
        const missingSections = requiredSections.filter(section => !config[section]);
        
        if (missingSections.length === 0) {
          logTest('Required Sections Present', 'PASS', 'All required configuration sections found');
        } else {
          logTest('Required Sections Present', 'FAIL', `Missing sections: ${missingSections.join(', ')}`);
        }
        
        // Test 4: Check site information
        if (config.site && config.site.name && config.site.title && config.site.description) {
          logTest('Site Information Complete', 'PASS', `Site: ${config.site.name}`);
        } else {
          logTest('Site Information Complete', 'FAIL', 'Missing required site information');
        }
        
        // Test 5: Check SEO configuration
        if (config.seo && config.seo.meta_title && config.seo.meta_description) {
          logTest('SEO Configuration Complete', 'PASS', 'SEO meta tags configured');
        } else {
          logTest('SEO Configuration Complete', 'FAIL', 'Missing SEO configuration');
        }
        
      } catch (yamlError) {
        logTest('YAML Syntax Valid', 'FAIL', `YAML parsing error: ${yamlError.message}`);
      }
    } else {
      logTest('Config File Exists', 'FAIL', 'site.yaml not found');
    }
    
    // Test 6: Check TypeScript configuration files
    const tsConfigFiles = [
      'src/config/siteConfig.ts',
      'src/hooks/useSiteConfig.ts',
      'src/components/SEOHead.tsx',
      'src/components/MaintenanceMode.tsx',
      'src/utils/configUtils.ts',
      'src/utils/robotsTxtGenerator.ts',
      'src/utils/sitemapGenerator.ts',
      'src/pages/ConfigManagement.tsx'
    ];
    
    let tsFilesExist = 0;
    for (const file of tsConfigFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        tsFilesExist++;
      }
    }
    
    if (tsFilesExist === tsConfigFiles.length) {
      logTest('TypeScript Config Files', 'PASS', `All ${tsConfigFiles.length} TypeScript files exist`);
    } else {
      logTest('TypeScript Config Files', 'FAIL', `Only ${tsFilesExist}/${tsConfigFiles.length} TypeScript files exist`);
    }
    
  } catch (error) {
    logTest('Configuration System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testDatabaseConnection() {
  console.log('\n🗄️ Testing Database Connection...\n');
  
  try {
    // Test 1: Basic connection
    const { data, error } = await supabase
      .from('reported_content')
      .select('count')
      .limit(1);
    
    if (error) {
      logTest('Database Connection', 'FAIL', `Connection error: ${error.message}`);
    } else {
      logTest('Database Connection', 'PASS', 'Successfully connected to database');
    }
    
    // Test 2: Check required tables
    const requiredTables = ['reported_content', 'activity_logs', 'error_reports'];
    let tablesExist = 0;
    
    for (const table of requiredTables) {
      try {
        const { error } = await supabase
          .from(table)
          .select('*')
          .limit(1);
        
        if (!error) {
          tablesExist++;
          logTest(`Table ${table}`, 'PASS', 'Table exists and accessible');
        } else {
          logTest(`Table ${table}`, 'FAIL', `Error: ${error.message}`);
        }
      } catch (tableError) {
        logTest(`Table ${table}`, 'FAIL', `Error: ${tableError.message}`);
      }
    }
    
    if (tablesExist === requiredTables.length) {
      logTest('Required Tables', 'PASS', `All ${requiredTables.length} required tables exist`);
    } else {
      logTest('Required Tables', 'FAIL', `Only ${tablesExist}/${requiredTables.length} tables exist`);
    }
    
    // Test 3: Check RLS policies
    try {
      const { data: policies, error: policiesError } = await supabase
        .rpc('get_rls_policies');
      
      if (policiesError) {
        logTest('RLS Policies', 'FAIL', `Error checking policies: ${policiesError.message}`);
      } else {
        logTest('RLS Policies', 'PASS', 'RLS policies configured');
      }
    } catch (rlsError) {
      logTest('RLS Policies', 'FAIL', `Error: ${rlsError.message}`);
    }
    
  } catch (error) {
    logTest('Database Connection', 'FAIL', `Error: ${error.message}`);
  }
}

async function testContentScanning() {
  console.log('\n🔍 Testing Content Scanning System...\n');
  
  try {
    // Test 1: Check if content scanner files exist
    const scannerFiles = [
      'src/lib/contentScanner.ts',
      'supabase/functions/content-scanner/index.ts',
      'src/components/admin/ContentScannerAdmin.tsx'
    ];
    
    let scannerFilesExist = 0;
    for (const file of scannerFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        scannerFilesExist++;
        logTest(`Scanner File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Scanner File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    // Test 2: Test Facebook content detection
    const testUrl = 'https://www.facebook.com/mediamosul/';
    try {
      const response = await fetch(testUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; FaithWatchBot/1.0; +https://faithwatch.org/bot)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Connection': 'keep-alive'
        },
        redirect: 'follow'
      });
      
      if (response.status === 200) {
        const content = await response.text();
        
        // Test for unavailable content patterns
        const unavailablePatterns = [
          /This content isn't available right now/i,
          /This content is no longer available/i,
          /Sorry, this page isn't available/i
        ];
        
        const hasUnavailablePattern = unavailablePatterns.some(pattern => pattern.test(content));
        
        if (hasUnavailablePattern) {
          logTest('Facebook Content Detection', 'PASS', 'Correctly detected unavailable content');
        } else {
          logTest('Facebook Content Detection', 'FAIL', 'Failed to detect unavailable content patterns');
        }
      } else {
        logTest('Facebook Content Detection', 'FAIL', `HTTP ${response.status} - Expected 200`);
      }
    } catch (fetchError) {
      logTest('Facebook Content Detection', 'FAIL', `Error: ${fetchError.message}`);
    }
    
    // Test 3: Test Edge Function
    try {
      const { data, error } = await supabase.functions.invoke('content-scanner', {
        body: { action: 'get_stats' }
      });
      
      if (error) {
        logTest('Content Scanner Edge Function', 'FAIL', `Error: ${error.message}`);
      } else {
        logTest('Content Scanner Edge Function', 'PASS', 'Edge function responding');
      }
    } catch (edgeError) {
      logTest('Content Scanner Edge Function', 'FAIL', `Error: ${edgeError.message}`);
    }
    
  } catch (error) {
    logTest('Content Scanning System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testFrontendBuild() {
  console.log('\n🏗️ Testing Frontend Build...\n');
  
  try {
    // Test 1: Check if build files exist
    const buildFiles = [
      'dist/index.html'
    ];
    
    // Check for any JS and CSS files in dist/assets
    const distAssetsPath = path.join(process.cwd(), 'dist', 'assets');
    if (fs.existsSync(distAssetsPath)) {
      const assetsFiles = fs.readdirSync(distAssetsPath);
      const jsFiles = assetsFiles.filter(file => file.endsWith('.js'));
      const cssFiles = assetsFiles.filter(file => file.endsWith('.css'));
      
      if (jsFiles.length > 0) {
        buildFiles.push(`dist/assets/${jsFiles[0]}`);
      }
      if (cssFiles.length > 0) {
        buildFiles.push(`dist/assets/${cssFiles[0]}`);
      }
    }
    
    let buildFilesExist = 0;
    for (const file of buildFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        buildFilesExist++;
        logTest(`Build File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Build File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (buildFilesExist === buildFiles.length) {
      logTest('Frontend Build Complete', 'PASS', 'All build files generated');
    } else {
      logTest('Frontend Build Complete', 'FAIL', `Only ${buildFilesExist}/${buildFiles.length} build files exist`);
    }
    
    // Test 2: Check package.json dependencies
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const requiredDeps = ['react', 'react-dom', 'react-router-dom', 'js-yaml', 'react-helmet-async'];
      
      let depsInstalled = 0;
      for (const dep of requiredDeps) {
        if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
          depsInstalled++;
          logTest(`Dependency ${dep}`, 'PASS', 'Installed');
        } else {
          logTest(`Dependency ${dep}`, 'FAIL', 'Not installed');
        }
      }
      
      if (depsInstalled === requiredDeps.length) {
        logTest('Dependencies', 'PASS', 'All required dependencies installed');
      } else {
        logTest('Dependencies', 'FAIL', `Only ${depsInstalled}/${requiredDeps.length} dependencies installed`);
      }
    }
    
  } catch (error) {
    logTest('Frontend Build', 'FAIL', `Error: ${error.message}`);
  }
}

async function testSEOFiles() {
  console.log('\n🔍 Testing SEO Files...\n');
  
  try {
    // Test 1: Check robots.txt
    const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
    if (fs.existsSync(robotsPath)) {
      const robotsContent = fs.readFileSync(robotsPath, 'utf8');
      if (robotsContent.includes('User-agent:') && robotsContent.includes('Disallow:')) {
        logTest('Robots.txt', 'PASS', 'Valid robots.txt file');
      } else {
        logTest('Robots.txt', 'FAIL', 'Invalid robots.txt format');
      }
    } else {
      logTest('Robots.txt', 'FAIL', 'robots.txt not found');
    }
    
    // Test 2: Check sitemap.xml
    const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
      if (sitemapContent.includes('<?xml') && sitemapContent.includes('<urlset')) {
        logTest('Sitemap.xml', 'PASS', 'Valid sitemap.xml file');
      } else {
        logTest('Sitemap.xml', 'FAIL', 'Invalid sitemap.xml format');
      }
    } else {
      logTest('Sitemap.xml', 'FAIL', 'sitemap.xml not found');
    }
    
  } catch (error) {
    logTest('SEO Files', 'FAIL', `Error: ${error.message}`);
  }
}

async function testAuthentication() {
  console.log('\n🔐 Testing Authentication System...\n');
  
  try {
    // Test 1: Check auth files
    const authFiles = [
      'src/contexts/AuthContext.tsx',
      'src/components/ProtectedRoute.tsx',
      'src/components/UserMenu.tsx',
      'src/pages/Login.tsx',
      'src/pages/Signup.tsx',
      'src/pages/ForgotPassword.tsx',
      'src/pages/ResetPassword.tsx'
    ];
    
    let authFilesExist = 0;
    for (const file of authFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        authFilesExist++;
        logTest(`Auth File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Auth File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (authFilesExist === authFiles.length) {
      logTest('Authentication Files', 'PASS', 'All authentication files exist');
    } else {
      logTest('Authentication Files', 'FAIL', `Only ${authFilesExist}/${authFiles.length} auth files exist`);
    }
    
    // Test 2: Check Supabase auth configuration
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error && error.message.includes('Invalid JWT')) {
        logTest('Supabase Auth Config', 'PASS', 'Auth configured (no user session)');
      } else if (error) {
        logTest('Supabase Auth Config', 'FAIL', `Auth error: ${error.message}`);
      } else {
        logTest('Supabase Auth Config', 'PASS', 'Auth working correctly');
      }
    } catch (authError) {
      logTest('Supabase Auth Config', 'FAIL', `Error: ${authError.message}`);
    }
    
  } catch (error) {
    logTest('Authentication System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testRateLimiting() {
  console.log('\n⏱️ Testing Rate Limiting...\n');
  
  try {
    // Test 1: Check rate limiter files
    const rateLimitFiles = [
      'src/utils/rateLimiter.ts',
      'src/utils/errorMonitor.ts'
    ];
    
    let rateLimitFilesExist = 0;
    for (const file of rateLimitFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        rateLimitFilesExist++;
        logTest(`Rate Limit File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Rate Limit File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (rateLimitFilesExist === rateLimitFiles.length) {
      logTest('Rate Limiting Files', 'PASS', 'All rate limiting files exist');
    } else {
      logTest('Rate Limiting Files', 'FAIL', `Only ${rateLimitFilesExist}/${rateLimitFiles.length} files exist`);
    }
    
  } catch (error) {
    logTest('Rate Limiting', 'FAIL', `Error: ${error.message}`);
  }
}

async function testDonationSystem() {
  console.log('\n💳 Testing Donation System...\n');
  
  try {
    // Test 1: Check donation files
    const donationFiles = [
      'src/pages/DonationPage.tsx',
      'src/utils/stripe.ts'
    ];
    
    let donationFilesExist = 0;
    for (const file of donationFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        donationFilesExist++;
        logTest(`Donation File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Donation File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (donationFilesExist === donationFiles.length) {
      logTest('Donation System Files', 'PASS', 'All donation files exist');
    } else {
      logTest('Donation System Files', 'FAIL', `Only ${donationFilesExist}/${donationFiles.length} files exist`);
    }
    
  } catch (error) {
    logTest('Donation System', 'FAIL', `Error: ${error.message}`);
  }
}

async function runSystemTest() {
  console.log('🚀 Starting Comprehensive System Test for FaithWatch\n');
  console.log('=' .repeat(60));
  
  const startTime = Date.now();
  
  try {
    await testConfigurationSystem();
    await testDatabaseConnection();
    await testContentScanning();
    await testFrontendBuild();
    await testSEOFiles();
    await testAuthentication();
    await testRateLimiting();
    await testDonationSystem();
    
  } catch (error) {
    console.error('❌ System test failed:', error);
  }
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  // Generate summary
  console.log('\n' + '=' .repeat(60));
  console.log('📊 SYSTEM TEST SUMMARY');
  console.log('=' .repeat(60));
  console.log(`⏱️  Duration: ${duration.toFixed(2)} seconds`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📈 Total: ${testResults.total}`);
  console.log(`🎯 Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  // Show failed tests
  const failedTests = testResults.details.filter(test => test.status === 'FAIL');
  if (failedTests.length > 0) {
    console.log('\n❌ FAILED TESTS:');
    failedTests.forEach(test => {
      console.log(`   • ${test.name}: ${test.message}`);
    });
  }
  
  // Overall status
  if (testResults.failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! System is ready for production.');
  } else if (testResults.failed <= 3) {
    console.log('\n⚠️  Most tests passed. Review failed tests and fix issues.');
  } else {
    console.log('\n🚨 Multiple test failures detected. System needs attention.');
  }
  
  // Save detailed results
  const resultsPath = path.join(process.cwd(), 'test-results.json');
  fs.writeFileSync(resultsPath, JSON.stringify(testResults, null, 2));
  console.log(`\n📄 Detailed results saved to: ${resultsPath}`);
  
  return testResults;
}

// Run the test
runSystemTest().catch(console.error);
